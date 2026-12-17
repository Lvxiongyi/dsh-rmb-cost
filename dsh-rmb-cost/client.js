window.__ModuleLoader__.load({
  id: '@local/dsh-rmb-cost',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'rmb-cost'

    const zh = {
      chip: '估算 ¥{amount}',
      chipPartial: '估算 ¥{amount}（部分未定价）',
      unpriced: '费用未定价（{model}）',
      turnChip: '本轮估算 ¥{amount}',
      turnChipPartial: '本轮估算 ¥{amount}（部分未定价）',
      turnUnpriced: '本轮未定价',
      'title.header': '估算费用 — 按 DeepSeek 官方刊例价，不是真实账单',
      'title.model': '最近请求模型：{model}（金额为全会话合计，可能跨模型）',
      'title.uncached': '未缓存输入：{tokens} tok',
      'title.read': '缓存命中输入：{tokens} tok',
      'title.write': '缓存写入输入：{tokens} tok',
      'title.output': '输出：{tokens} tok',
      'title.peak': '高峰时段部分：¥{amount}',
      'title.off': '空闲时段部分：¥{amount}',
      'title.unpriced': '{tokens} tok 属于未定价模型，未计入金额',
      'title.note1': '峰谷按每次请求的开始时间判断：北京时间工作日 9:00–12:00、14:00–18:00 为高峰；其余时段、周末和法定节假日为空闲。',
      'title.note2': '按 DeepSeek 官方刊例价（2026-12-17 查询）估算，价格和节假日安排可能变化；不计入标题生成、联网搜索内部调用等未记录用量的费用，以平台账单为准。',
    }
    const en = {
      chip: 'est. ¥{amount}',
      chipPartial: 'est. ¥{amount} (partly unpriced)',
      unpriced: 'unpriced model ({model})',
      turnChip: 'This turn est. ¥{amount}',
      turnChipPartial: 'This turn est. ¥{amount} (partly unpriced)',
      turnUnpriced: 'This turn is unpriced',
      'title.header': 'Estimated cost — DeepSeek list prices, not a bill',
      'title.model': 'Latest requested model: {model} (session total may span models)',
      'title.uncached': 'Uncached input: {tokens} tok',
      'title.read': 'Cache-hit input: {tokens} tok',
      'title.write': 'Cache-write input: {tokens} tok',
      'title.output': 'Output: {tokens} tok',
      'title.peak': 'Peak portion: ¥{amount}',
      'title.off': 'Off-peak portion: ¥{amount}',
      'title.unpriced': '{tokens} tok belong to an unpriced model and are excluded from the amount',
      'title.note1': 'Peak is judged from each request start time: Beijing-time weekdays 09:00–12:00 and 14:00–18:00; all other hours, weekends and statutory holidays are off-peak.',
      'title.note2': 'Estimated from DeepSeek list prices (checked 2026-12-17); prices and holiday schedules may change. Title generation, internal web-search calls and other usage without recorded token counts are excluded. The platform bill prevails.',
    }

    function formatRmb(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '0.00'
      return value.toFixed(2)
    }

    function formatTokens(value) {
      return Math.round(typeof value === 'number' ? value : 0).toLocaleString('en-US')
    }

    function buildTitle(view, t) {
      const lines = [t('title.header')]
      if (view.model) lines.push(t('title.model', { model: view.model }))
      if (view.uncachedInputTokens > 0) lines.push(t('title.uncached', { tokens: formatTokens(view.uncachedInputTokens) }))
      if (view.cacheReadTokens > 0) lines.push(t('title.read', { tokens: formatTokens(view.cacheReadTokens) }))
      if (view.cacheWriteTokens > 0) lines.push(t('title.write', { tokens: formatTokens(view.cacheWriteTokens) }))
      if (view.outputTokens > 0) lines.push(t('title.output', { tokens: formatTokens(view.outputTokens) }))
      if (view.peakRmb > 0) lines.push(t('title.peak', { amount: formatRmb(view.peakRmb) }))
      if (view.offPeakRmb > 0) lines.push(t('title.off', { amount: formatRmb(view.offPeakRmb) }))
      if (view.unpricedTokens > 0) lines.push(t('title.unpriced', { tokens: formatTokens(view.unpricedTokens) }))
      lines.push(t('title.note1'))
      lines.push(t('title.note2'))
      return lines.join('\n')
    }

    function createCostDock(t) {
      return function RmbCostDock(props) {
        if (typeof props.useProjection !== 'function') return null
        const view = props.useProjection('rmbCost')
        if (view === null || view === undefined || view.hasUsage !== true) return null

        const title = buildTitle(view, t)
        const hasPrice = view.pricedTokens > 0 || view.rmb > 0
        const label = !hasPrice
          ? t('unpriced', { model: view.model || '?' })
          : view.unpricedTokens > 0
            ? t('chipPartial', { amount: formatRmb(view.rmb) })
            : t('chip', { amount: formatRmb(view.rmb) })

        return h('span', {
          title,
          'aria-label': title,
          'data-rmb-cost': '1',
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            whiteSpace: 'nowrap',
            fontSize: '12px',
            lineHeight: '20px',
            color: 'var(--dsw-alias-label-secondary)',
            fontVariantNumeric: 'tabular-nums',
            cursor: 'default',
            userSelect: 'none',
          },
        }, label)
      }
    }

    function createTurnCostAction(t) {
      return function RmbTurnCostAction(props) {
        if (typeof props.useProjection !== 'function') return null
        if (typeof props.messageId !== 'string' || props.messageId.length === 0) return null
        const view = props.useProjection('rmbCost')
        if (view === null || view === undefined) return null
        if (view.turnCosts === null || view.turnCosts === undefined) return null
        if (view.messageTurns === null || view.messageTurns === undefined) return null
        const turn = view.messageTurns[props.messageId]
        if (typeof turn !== 'number') return null
        const entry = view.turnCosts[String(turn)]
        if (entry === null || entry === undefined) return null

        const hasPrice = (entry.pricedTokens || 0) > 0 || entry.rmb > 0
        const hasUnpriced = (entry.unpricedTokens || 0) > 0
        if (!hasPrice && !hasUnpriced) return null
        const label = !hasPrice
          ? t('turnUnpriced')
          : hasUnpriced
            ? t('turnChipPartial', { amount: formatRmb(entry.rmb) })
            : t('turnChip', { amount: formatRmb(entry.rmb) })
        const title = [t('title.header'), t('title.note1'), t('title.note2')].join('\n')

        return h('span', {
          title,
          'aria-label': label,
          'data-rmb-cost-turn': String(turn),
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            whiteSpace: 'nowrap',
            order: 1,
            fontSize: 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)',
            lineHeight: 'calc(24px + var(--dsh-content-font-delta, 0px))',
            color: 'var(--dsw-alias-label-tertiary)',
            fontVariantNumeric: 'tabular-nums',
            cursor: 'default',
            userSelect: 'none',
          },
        }, label)
      }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'rmb-cost: dictionaries')
        const t = ctx.locale.bind(NS)
        const CostDock = createCostDock(t)
        const TurnCost = createTurnCostAction(t)
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'rmb-cost',
          order: 2,
        }, CostDock))
        ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register({
          name: 'conversation.chat.assistant-actions',
          id: 'rmb-cost-turn',
          order: 40,
        }, TurnCost))
      },
    }
  },
})
