/**
 * @local/dsh-rmb-cost — Host half.
 *
 * Registers the `rmbCost` session projection: a pure fold over durable session
 * events that estimates the CNY cost of a conversation from provider-reported
 * token usage. This is an estimate based on published list prices, not a bill.
 */

export const name = 'rmb-cost'
export const inject = ['sessionProjections']

/**
 * DeepSeek list prices in CNY per 1,000,000 tokens.
 * Source: https://api-docs.deepseek.com/zh-cn/quick_start/pricing (fetched 2026-12-17)
 */
export const PRICES = {
  flash: {
    peak: { hit: 0.04, miss: 2, out: 8 },
    off: { hit: 0.02, miss: 1, out: 4 },
  },
  pro: {
    peak: { hit: 0.3, miss: 9, out: 27 },
    off: { hit: 0.15, miss: 4.5, out: 13.5 },
  },
}

/** Statutory holiday date ranges (Beijing time) from the State Council notices. */
const HOLIDAY_RANGES = [
  // 国办发明电〔2025〕7号 — 2026 年
  ['2026-01-01', '2026-01-03'],
  ['2026-02-15', '2026-02-23'],
  ['2026-04-04', '2026-04-06'],
  ['2026-05-01', '2026-05-05'],
  ['2026-06-19', '2026-06-21'],
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
  // 国办发明电〔2026〕10号 — 2027 年
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
]

const DAY_MS = 24 * 60 * 60 * 1000

/** Expand inclusive YYYY-MM-DD ranges into a Set of Beijing calendar dates. */
function expandHolidays() {
  const set = new Set()
  for (const [start, end] of HOLIDAY_RANGES) {
    const startMs = Date.parse(start + 'T00:00:00Z')
    const endMs = Date.parse(end + 'T00:00:00Z')
    for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
      set.add(new Date(ms).toISOString().slice(0, 10))
    }
  }
  return set
}

/** Statutory holidays that count as off-peak, even on a weekday. */
export const HOLIDAYS = expandHolidays()

/**
 * Whether a request made at `timeMs` falls in a DeepSeek peak window.
 * Peak: Beijing time, Monday to Friday, 09:00–12:00 and 14:00–18:00,
 * excluding Chinese statutory holidays. Everything else is off-peak.
 */
export function isPeakTime(timeMs) {
  if (typeof timeMs !== 'number' || !Number.isFinite(timeMs)) return false
  const bj = new Date(timeMs + 8 * 60 * 60 * 1000)
  const day = bj.getUTCDay()
  if (day === 0 || day === 6) return false
  const date = bj.toISOString().slice(0, 10)
  if (HOLIDAYS.has(date)) return false
  const minutes = bj.getUTCHours() * 60 + bj.getUTCMinutes()
  return (minutes >= 9 * 60 && minutes < 12 * 60) || (minutes >= 14 * 60 && minutes < 18 * 60)
}

/** Choose the price table for a model string, or null when it is not priced. */
export function priceTableFor(model) {
  if (typeof model !== 'string') return null
  const m = model.toLowerCase()
  if (!m.includes('deepseek')) return null
  if (m.includes('pro')) return PRICES.pro
  if (m.includes('flash')) return PRICES.flash
  return null
}

function tokenNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

/** Normalize a provider TokenUsage object into the four disjoint buckets. */
function readUsage(usage) {
  if (usage === null || typeof usage !== 'object') return null
  const sample = {
    uncached: tokenNumber(usage.inputTokens),
    out: tokenNumber(usage.outputTokens),
    read: tokenNumber(usage.cacheReadTokens),
    write: tokenNumber(usage.cacheWriteTokens),
  }
  if (sample.uncached + sample.out + sample.read + sample.write === 0) return null
  return sample
}

function sameBuckets(a, b) {
  return a.uncached === b.uncached && a.out === b.out && a.read === b.read && a.write === b.write
}

/** Estimated money for one sample; cache writes (if any) are billed as uncached input. */
function contributionOf(sample, model, timeMs, effort = null, provider = null) {
  const table = priceTableFor(model)
  const totalTokens = sample.uncached + sample.out + sample.read + sample.write
  if (table === null) {
    return {
      ...sample, rmb: 0, peakRmb: 0, offPeakRmb: 0, pricedTokens: 0, unpricedTokens: totalTokens,
      model, effort, provider,
    }
  }
  const peak = isPeakTime(timeMs)
  const rate = peak ? table.peak : table.off
  const rmb = (
    (sample.uncached + sample.write) * rate.miss
    + sample.read * rate.hit
    + sample.out * rate.out
  ) / 1e6
  return {
    ...sample,
    rmb,
    peakRmb: peak ? rmb : 0,
    offPeakRmb: peak ? 0 : rmb,
    pricedTokens: totalTokens,
    unpricedTokens: 0,
    model,
    effort,
    provider,
  }
}

function emptyView() {
  return {
    hasUsage: false,
    rmb: 0,
    peakRmb: 0,
    offPeakRmb: 0,
    uncachedInputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    outputTokens: 0,
    pricedTokens: 0,
    unpricedTokens: 0,
    model: null,
    turnCosts: {},
    messageTurns: {},
    turnSummaries: {},
  }
}

function emptyState() {
  return { provider: null, model: null, effort: null, currentTurn: null, open: null, last: null, view: emptyView() }
}

/** Make a compact one-line summary from the user's first real prompt in a turn. */
function turnSummaryOf(content) {
  if (!Array.isArray(content)) return ''
  let text = ''
  for (const block of content) {
    if (block !== null && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string') {
      text += ' ' + block.text
    }
  }
  text = text.replace(/\s+/g, ' ').trim()
  if (text === '') return ''
  return text.length > 120 ? text.slice(0, 120).trimEnd() + '…' : text
}

/** Add (sign = 1) or subtract (sign = -1) one contribution from the wire view. */
function adjustView(view, c, sign) {
  return {
    ...view,
    hasUsage: true,
    rmb: view.rmb + sign * c.rmb,
    peakRmb: view.peakRmb + sign * c.peakRmb,
    offPeakRmb: view.offPeakRmb + sign * c.offPeakRmb,
    uncachedInputTokens: view.uncachedInputTokens + sign * c.uncached,
    cacheReadTokens: view.cacheReadTokens + sign * c.read,
    cacheWriteTokens: view.cacheWriteTokens + sign * c.write,
    outputTokens: view.outputTokens + sign * c.out,
    pricedTokens: view.pricedTokens + sign * c.pricedTokens,
    unpricedTokens: view.unpricedTokens + sign * c.unpricedTokens,
  }
}

/** Add or subtract one contribution from the per-turn cost map as well. */
function adjustTurnCost(view, turn, c, sign) {
  const key = String(turn)
  const current = view.turnCosts[key] || {}
  const models = { ...(current.models || {}) }
  if (c.model) {
    const modelKey = JSON.stringify([c.provider || '', c.model, c.effort || ''])
    const count = (models[modelKey] || 0) + sign * (c.uncached + c.out + c.read + c.write)
    if (count > 0) models[modelKey] = count
    else delete models[modelKey]
  }
  const next = {
    rmb: (current.rmb ?? 0) + sign * c.rmb,
    peakRmb: (current.peakRmb ?? 0) + sign * c.peakRmb,
    offPeakRmb: (current.offPeakRmb ?? 0) + sign * c.offPeakRmb,
    pricedTokens: (current.pricedTokens ?? 0) + sign * c.pricedTokens,
    unpricedTokens: (current.unpricedTokens ?? 0) + sign * c.unpricedTokens,
    uncachedInputTokens: (current.uncachedInputTokens ?? 0) + sign * c.uncached,
    cacheReadTokens: (current.cacheReadTokens ?? 0) + sign * c.read,
    cacheWriteTokens: (current.cacheWriteTokens ?? 0) + sign * c.write,
    outputTokens: (current.outputTokens ?? 0) + sign * c.out,
    models,
  }
  const turnCosts = { ...view.turnCosts }
  if (next.pricedTokens === 0 && next.unpricedTokens === 0 && Math.abs(next.rmb) < 1e-12) {
    delete turnCosts[key]
  } else {
    turnCosts[key] = next
  }
  return { ...view, turnCosts }
}

/** Minimal schema surface used by the projection registry at runtime. */
const passthroughSchema = {
  parse: value => value,
  safeParse: value => ({ success: true, data: value }),
}

/** The `rmbCost` projection unit (exported for tests). */
export const rmbCostProjection = {
  key: 'rmbCost',
  stateVersion: 7,
  stateSchema: passthroughSchema,
  init: emptyState,
  apply(state, event) {
    switch (event.type) {
      case 'turn/start':
        return { ...state, currentTurn: event.data.turn }
      case 'user/message': {
        const turn = state.currentTurn
        const source = event.data && event.data.source
        if (turn === null || source === null || typeof source !== 'object' || source.kind !== 'user') return state
        const key = String(turn)
        if (state.view.turnSummaries[key] !== undefined) return state
        const summary = turnSummaryOf(event.data.content)
        if (summary === '') return state
        return {
          ...state,
          view: { ...state.view, turnSummaries: { ...state.view.turnSummaries, [key]: summary } },
        }
      }
      case 'step/start':
        return {
          ...state,
          open: { turn: event.data.turn, step: event.data.step, time: event.time },
        }
      case 'request/header': {
        const cfg = event.data && event.data.header && event.data.header.config
        const provider = cfg && typeof cfg.provider === 'string' && cfg.provider.length > 0
          ? cfg.provider
          : state.provider
        const model = cfg && typeof cfg.model === 'string' ? cfg.model : state.model
        const effort = cfg && typeof cfg.reasoningEffort === 'string' && cfg.reasoningEffort.length > 0
          ? cfg.reasoningEffort
          : null
        if (provider === state.provider && model === state.model && effort === state.effort) return state
        return {
          ...state,
          provider,
          model,
          effort,
          view: model === state.model ? state.view : { ...state.view, model },
        }
      }
      case 'llm/retry-started': {
        if (state.last === null) return state
        return state.last.turn === event.data.turn && state.last.step === event.data.step
          ? { ...state, last: null }
          : state
      }
      case 'assistant/message': {
        const sample = readUsage(event.data && event.data.usage)
        if (sample === null) return state
        const { turn, step } = event.data
        const message = event.data.message
        const messageId = message !== null && typeof message === 'object'
          && typeof message.id === 'string' && message.id.length > 0
          ? message.id
          : null
        const previous = state.last !== null && state.last.turn === turn && state.last.step === step
          ? state.last
          : null
        if (previous !== null && sameBuckets(previous.buckets, sample)) {
          if (messageId === null || state.view.messageTurns[messageId] === turn) return state
          return { ...state, view: { ...state.view, messageTurns: { ...state.view.messageTurns, [messageId]: turn } } }
        }
        const open = state.open
        const time = open !== null && open.turn === turn && open.step === step ? open.time : event.time
        const contribution = contributionOf(sample, state.model, time, state.effort, state.provider)
        let view = state.view
        if (previous !== null) {
          view = adjustView(view, previous.contribution, -1)
          view = adjustTurnCost(view, turn, previous.contribution, -1)
        }
        view = adjustView(view, contribution, 1)
        view = adjustTurnCost(view, turn, contribution, 1)
        if (messageId !== null && view.messageTurns[messageId] !== turn) {
          view = { ...view, messageTurns: { ...view.messageTurns, [messageId]: turn } }
        }
        return { ...state, view, last: { turn, step, buckets: sample, contribution } }
      }
      case 'compaction/summary': {
        // Compaction summary calls are separately billed provider usage.
        const sample = readUsage(event.data && event.data.usage)
        if (sample === null) return state
        const model = typeof event.data.model === 'string' ? event.data.model : state.model
        const contribution = contributionOf(sample, model, event.time)
        return { ...state, view: adjustView(state.view, contribution, 1) }
      }
      default:
        return state
    }
  },
  wire: {
    viewSchema: passthroughSchema,
    view: state => state.view,
    summary: false,
  },
}

/** Register the projection on the host. */
export async function apply(ctx) {
  await ctx.sessionProjections.register(rmbCostProjection)
}
