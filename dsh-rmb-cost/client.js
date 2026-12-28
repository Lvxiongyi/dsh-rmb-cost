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
      'dock.hint': '点击查看分轮统计',
      'dialog.title': '分轮统计',
      'dialog.subtitle': '本会话估算 ¥{amount}',
      'dialog.meta': '{turns} 轮有计费记录 · 累计 {tokens} tok',
      'dialog.turn': '第 {turn} 轮',
      'dialog.tokens': '未缓存输入 {uncached} tok · 缓存命中输入 {read} tok · 缓存写入输入 {write} tok · 输出 {output} tok',
      'dialog.tokensNoWrite': '未缓存输入 {uncached} tok · 缓存命中输入 {read} tok · 输出 {output} tok',
      'dialog.peak': '高峰 ¥{amount}',
      'dialog.offPeak': '空闲 ¥{amount}',
      'dialog.unpriced': '{tokens} tok 未定价',
      'dialog.unpricedNote': '{tokens} tok 未定价，未计入金额',
      'dialog.partial': '部分未定价',
      'dialog.note': '点击任意轮次可跳到对话中的该轮。各轮与总额分别四舍五入，逐轮相加可能与总额差 0.01。压缩摘要的 token 与费用只计入会话总额，不计入某一轮。按 DeepSeek 官方刊例价估算，不是平台账单。',
      'dialog.jumpHint': '点击跳到该轮对话',
      'dialog.noSummary': '（未找到用户提问摘要）',
      'dialog.model': '模型：{models}',
      'dialog.close': '关闭',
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
      'dock.hint': 'Click for per-turn breakdown',
      'dialog.title': 'Per-turn breakdown',
      'dialog.subtitle': 'Session estimate ¥{amount}',
      'dialog.meta': '{turns} turns with usage · {tokens} tok total',
      'dialog.turn': 'Turn {turn}',
      'dialog.tokens': 'Uncached input {uncached} tok · Cache-hit input {read} tok · Cache-write input {write} tok · Output {output} tok',
      'dialog.tokensNoWrite': 'Uncached input {uncached} tok · Cache-hit input {read} tok · Output {output} tok',
      'dialog.peak': 'Peak ¥{amount}',
      'dialog.offPeak': 'Off-peak ¥{amount}',
      'dialog.unpriced': '{tokens} tok unpriced',
      'dialog.unpricedNote': '{tokens} tok unpriced, excluded from the amount',
      'dialog.partial': 'partly unpriced',
      'dialog.note': 'Click any turn to jump to it in the conversation. Each turn and the session total are rounded separately, so summed rows may differ from the total by 0.01. Compaction-summary tokens and cost count only in the session total, not in any turn. Estimated from DeepSeek list prices, not a platform bill.',
      'dialog.jumpHint': 'Click to jump to this turn',
      'dialog.noSummary': '(no user prompt summary)',
      'dialog.model': 'Model: {models}',
      'dialog.close': 'Close',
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

    const EMPTY_MODEL_DIRECTORY_STATE = { groups: [] }

    function useModelDirectoryState(modelDirectories, sessionId) {
      let directory = null
      try {
        if (modelDirectories !== null && modelDirectories !== undefined
          && typeof modelDirectories.directoryFor === 'function'
          && typeof sessionId === 'string' && sessionId.length > 0) {
          directory = modelDirectories.directoryFor(sessionId)
        }
      } catch (error) {
        directory = null
      }
      const subscribe = React.useCallback((listener) => (
        directory === null ? () => {} : directory.store.subscribe(listener)
      ), [directory])
      const getSnapshot = React.useCallback(() => (
        directory === null ? EMPTY_MODEL_DIRECTORY_STATE : directory.store.getSnapshot()
      ), [directory])
      const snapshot = React.useSyncExternalStore(subscribe, getSnapshot)
      React.useEffect(() => {
        if (directory !== null && typeof directory.load === 'function') {
          directory.load().catch(() => {})
        }
      }, [directory])
      return snapshot
    }

    function modelCombosOf(entry) {
      const source = entry && entry.models !== null && typeof entry.models === 'object' ? entry.models : {}
      return Object.keys(source).map((key) => {
        let parts = null
        if (key.charAt(0) === '[') {
          try {
            const parsed = JSON.parse(key)
            if (Array.isArray(parsed) && parsed.length === 3) parts = parsed
          } catch (error) {
            parts = null
          }
        }
        if (parts === null) {
          const index = key.indexOf('|')
          parts = index >= 0
            ? ['', key.slice(0, index), key.slice(index + 1)]
            : ['', key, '']
        }
        return {
          provider: parts[0] || null,
          model: parts[1] || '?',
          effort: parts[2] || null,
          tokens: source[key] || 0,
        }
      }).sort((a, b) => b.tokens - a.tokens)
    }

    function catalogModelFor(groups, provider, modelId) {
      if (!Array.isArray(groups)) return null
      for (const group of groups) {
        if (group === null || typeof group !== 'object' || !Array.isArray(group.models)) continue
        if (provider && group.id !== provider) continue
        for (const model of group.models) {
          if (model !== null && typeof model === 'object' && model.id === modelId) return model
        }
      }
      return null
    }

    function badgeTextOf(value, resolveText) {
      if (typeof value === 'string') return value
      if (value === null || typeof value !== 'object') return ''
      try {
        const resolved = typeof resolveText === 'function' ? resolveText(value) : null
        if (typeof resolved === 'string' && resolved !== '') return resolved
      } catch (error) {
        // Fall through to the English variant below.
      }
      if (typeof value.en === 'string' && value.en !== '') return value.en
      for (const key of Object.keys(value)) {
        if (typeof value[key] === 'string' && value[key] !== '') return value[key]
      }
      return ''
    }

    function modelLabelOf(combo, directoryState, resolveText) {
      const groups = directoryState && Array.isArray(directoryState.groups) ? directoryState.groups : []
      const model = catalogModelFor(groups, combo.provider, combo.model)
      if (model === null) return [combo.model, combo.effort].filter(Boolean).join(' · ')
      const parts = []
      if (model.badge !== null && model.badge !== undefined) {
        const badge = badgeTextOf(model.badge.text, resolveText)
        if (badge !== '') parts.push(badge)
      }
      parts.push(typeof model.name === 'string' && model.name !== '' ? model.name : combo.model)
      if (combo.effort) {
        let effortName = combo.effort
        const levels = model.reasoning && Array.isArray(model.reasoning.efforts) ? model.reasoning.efforts : []
        for (const level of levels) {
          if (level !== null && typeof level === 'object' && level.id === combo.effort
            && typeof level.name === 'string' && level.name !== '') {
            effortName = level.name
            break
          }
        }
        parts.push(effortName)
      }
      return parts.join(' ')
    }

    function turnModelLabels(entry, directoryState, resolveText) {
      return modelCombosOf(entry).map(combo => modelLabelOf(combo, directoryState, resolveText))
    }

    function createCostDock(t, modelDirectories, resolveText) {
      return function RmbCostDock(props) {
        const [open, setOpen] = React.useState(false)
        const buttonRef = React.useRef(null)
        const closeButtonRef = React.useRef(null)
        const dialogRef = React.useRef(null)
        const Portal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null
        const directoryState = useModelDirectoryState(modelDirectories, props.sessionId)

        React.useEffect(() => {
          if (!open) return undefined
          const timer = window.setTimeout(() => {
            if (closeButtonRef.current !== null) closeButtonRef.current.focus()
          }, 0)
          return () => window.clearTimeout(timer)
        }, [open])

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

        const close = () => {
          setOpen(false)
          if (buttonRef.current !== null) buttonRef.current.focus()
        }

        const jumpToTurn = (turn) => {
          setOpen(false)
          window.setTimeout(() => {
            const target = document.querySelector('[data-chat-turn="' + turn + '"]')
              || document.querySelector('[data-turn-tail="' + turn + '"]')
            if (target !== null && typeof target.scrollIntoView === 'function') {
              // DSH 0.4's Chat folds and reflows rows while scrolling. Jump to the
              // measured anchor immediately so a smooth-scroll animation cannot drift.
              target.scrollIntoView({ behavior: 'instant', block: 'start' })
              if (typeof target.animate === 'function') {
                try {
                  target.animate([
                    { outline: '2px solid var(--dsw-alias-brand-primary)', outlineOffset: '4px' },
                    { outline: '2px solid transparent', outlineOffset: '4px' },
                  ], { duration: 1400, easing: 'ease-out' })
                } catch (error) {
                  // The outline flash is a nicety; scrolling still works without it.
                }
              }
              return
            }
            if (buttonRef.current !== null) buttonRef.current.focus()
          }, 80)
        }

        const dialogKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            close()
            return
          }
          if (event.key !== 'Tab' || dialogRef.current === null) return
          const focusable = dialogRef.current.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          )
          if (focusable.length === 0) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey) {
            if (document.activeElement === first || document.activeElement === dialogRef.current) {
              event.preventDefault()
              last.focus()
            }
          } else if (document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }

        const button = h('button', {
          ref: buttonRef,
          type: 'button',
          title: title + '\n' + t('dock.hint'),
          'aria-label': label + ' · ' + t('dock.hint'),
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'data-rmb-cost': '1',
          onClick: () => setOpen(value => !value),
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            whiteSpace: 'nowrap',
            fontSize: '12px',
            lineHeight: '20px',
            color: 'var(--dsw-alias-label-secondary)',
            fontVariantNumeric: 'tabular-nums',
            fontFamily: 'inherit',
            background: 'transparent',
            border: 'none',
            padding: '2px 4px',
            margin: '-2px -4px',
            borderRadius: '4px',
            cursor: 'pointer',
            userSelect: 'none',
          },
        }, label, h('span', { 'aria-hidden': true, style: { opacity: 0.65, fontSize: '10px' } }, '▾'))

        if (!open || Portal === null) return button

        const turnKeys = view.turnCosts === null || view.turnCosts === undefined
          ? []
          : Object.keys(view.turnCosts).map(Number).filter(Number.isFinite).sort((a, b) => b - a)
        const totalTokens = (view.uncachedInputTokens || 0) + (view.cacheReadTokens || 0)
          + (view.cacheWriteTokens || 0) + (view.outputTokens || 0)

        const rows = turnKeys.map(turn => {
          const item = view.turnCosts[String(turn)] || {}
          const rowHasPrice = (item.pricedTokens || 0) > 0 || (item.rmb || 0) > 0
          const rowUnpriced = (item.unpricedTokens || 0) > 0
          const write = item.cacheWriteTokens || 0
          const tokenLine = write > 0
            ? t('dialog.tokens', {
              uncached: formatTokens(item.uncachedInputTokens || 0),
              read: formatTokens(item.cacheReadTokens || 0),
              write: formatTokens(write),
              output: formatTokens(item.outputTokens || 0),
            })
            : t('dialog.tokensNoWrite', {
              uncached: formatTokens(item.uncachedInputTokens || 0),
              read: formatTokens(item.cacheReadTokens || 0),
              output: formatTokens(item.outputTokens || 0),
            })
          const amountParts = []
          if ((item.peakRmb || 0) > 0 && (item.offPeakRmb || 0) > 0) {
            amountParts.push(t('dialog.peak', { amount: formatRmb(item.peakRmb) }))
            amountParts.push(t('dialog.offPeak', { amount: formatRmb(item.offPeakRmb) }))
          }
          if (rowUnpriced) amountParts.push(t('dialog.unpriced', { tokens: formatTokens(item.unpricedTokens) }))
          if (rowHasPrice && rowUnpriced) amountParts.push(t('dialog.partial'))
          const summary = (view.turnSummaries && view.turnSummaries[String(turn)]) || t('dialog.noSummary')
          const modelLabels = turnModelLabels(item, directoryState, resolveText)

          return h('li', {
            key: 'turn-' + turn,
            style: { borderBottom: '1px solid var(--dsw-alias-border-l1)' },
          },
          h('button', {
            type: 'button',
            'data-rmb-cost-jump': String(turn),
            title: t('dialog.jumpHint'),
            onClick: () => jumpToTurn(turn),
            style: {
              display: 'block', width: '100%', padding: '10px 0',
              textAlign: 'left', color: 'inherit', background: 'transparent',
              border: 'none', fontFamily: 'inherit', cursor: 'pointer',
            },
          },
          h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' } },
            h('span', { style: { fontSize: '13px', fontWeight: 600 } }, t('dialog.turn', { turn })),
            h('span', { style: { fontSize: '13px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' } },
              rowHasPrice ? '¥' + formatRmb(item.rmb) : t('turnUnpriced')),
          ),
          h('div', {
            style: {
              marginTop: '3px', fontSize: '13px', lineHeight: '19px',
              color: 'var(--dsw-alias-label-primary)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            },
          }, summary),
          modelLabels.length > 0
            ? h('div', {
              style: {
                marginTop: '2px', fontSize: '12px', lineHeight: '18px',
                color: 'var(--dsw-alias-label-secondary)',
              },
            }, t('dialog.model', { models: modelLabels.join(' / ') }))
            : null,
          h('div', {
            style: {
              marginTop: '3px', fontSize: '12px', lineHeight: '18px',
              color: 'var(--dsw-alias-label-secondary)', fontVariantNumeric: 'tabular-nums',
            },
          }, tokenLine),
          amountParts.length > 0
            ? h('div', {
              style: {
                marginTop: '2px', fontSize: '12px', lineHeight: '18px',
                color: 'var(--dsw-alias-label-secondary)', fontVariantNumeric: 'tabular-nums',
              },
            }, amountParts.join(' · '))
            : null)
          )
        })

        const dialog = h('div', {
          role: 'presentation',
          onClick: event => { if (event.target === event.currentTarget) close() },
          style: {
            position: 'fixed', inset: 0, zIndex: 10000, display: 'flex',
            alignItems: 'center', justifyContent: 'center', padding: '24px',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
          },
        }, h('div', {
          ref: dialogRef,
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'rmb-cost-dialog-title',
          tabIndex: -1,
          'data-rmb-cost-dialog': '1',
          style: {
            display: 'flex', flexDirection: 'column', width: 'min(560px, 100%)',
            maxHeight: 'min(78vh, 720px)', overflow: 'hidden',
            background: 'var(--dsw-alias-bg-overlay)', color: 'var(--dsw-alias-label-primary)',
            border: '1px solid var(--dsw-alias-border-l1)', borderRadius: '12px',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.24)', outline: 'none',
          },
        },
        h('div', {
          style: {
            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            gap: '12px', padding: '16px 18px 12px',
            borderBottom: '1px solid var(--dsw-alias-border-l1)',
          },
        },
        h('div', { style: { minWidth: 0 } },
          h('h2', {
            id: 'rmb-cost-dialog-title',
            style: { margin: 0, fontSize: '16px', fontWeight: 600, lineHeight: '24px' },
          }, t('dialog.title')),
          h('div', {
            style: { marginTop: '6px', fontSize: '20px', fontWeight: 600, lineHeight: '28px', fontVariantNumeric: 'tabular-nums' },
          }, hasPrice
            ? t('dialog.subtitle', { amount: formatRmb(view.rmb) })
            : t('unpriced', { model: view.model || '?' })),
          h('div', {
            style: { marginTop: '2px', fontSize: '12px', color: 'var(--dsw-alias-label-secondary)' },
          }, t('dialog.meta', { turns: turnKeys.length, tokens: formatTokens(totalTokens) })),
          view.unpricedTokens > 0
            ? h('div', {
              style: { marginTop: '2px', fontSize: '12px', color: 'var(--dsw-alias-label-secondary)' },
            }, t('dialog.unpricedNote', { tokens: formatTokens(view.unpricedTokens) }))
            : null
        ),
        h('button', {
          ref: closeButtonRef,
          type: 'button',
          onClick: close,
          'aria-label': t('dialog.close'),
          title: t('dialog.close'),
          style: {
            flex: 'none', width: '28px', height: '28px', border: 'none', borderRadius: '6px',
            background: 'transparent', color: 'var(--dsw-alias-label-secondary)',
            cursor: 'pointer', fontSize: '20px', lineHeight: '24px', padding: 0,
          },
        }, '×')),
        h('ul', {
          style: { listStyle: 'none', margin: 0, padding: '0 18px', overflowY: 'auto', flex: '1 1 auto', minHeight: '80px' },
        }, rows),
        h('div', {
          style: {
            padding: '10px 18px 12px', borderTop: '1px solid var(--dsw-alias-border-l1)',
            fontSize: '12px', lineHeight: '18px', color: 'var(--dsw-alias-label-secondary)',
          },
        }, t('dialog.note'))))

        return h(React.Fragment, null, button, h(Portal, { onKeyDown: dialogKeyDown }, dialog))
      }
    }

    function createTurnCostAction(t, modelDirectories, resolveText) {
      return function RmbTurnCostAction(props) {
        const directoryState = useModelDirectoryState(modelDirectories, props.sessionId)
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
        const modelLabels = turnModelLabels(entry, directoryState, resolveText)
        const shownModel = modelLabels.length === 0
          ? ''
          : modelLabels[0] + (modelLabels.length > 1 ? ' +' + (modelLabels.length - 1) : '')
        const fullLabel = shownModel === '' ? label : label + ' · ' + shownModel
        const title = [
          t('title.header'),
          ...modelLabels.length > 0 ? [t('dialog.model', { models: modelLabels.join(' / ') })] : [],
          t('title.note1'),
          t('title.note2'),
        ].join('\n')

        return h('span', {
          title,
          'aria-label': fullLabel,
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
        }, label, shownModel === '' ? null : ' · ' + shownModel)
      }
    }

    return {
      inject: ['slots', 'locale', 'modelDirectories'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'rmb-cost: dictionaries')
        const t = ctx.locale.bind(NS)
        const resolveText = text => ctx.locale.resolveText(text)
        const CostDock = createCostDock(t, ctx.modelDirectories, resolveText)
        const TurnCost = createTurnCostAction(t, ctx.modelDirectories, resolveText)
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
