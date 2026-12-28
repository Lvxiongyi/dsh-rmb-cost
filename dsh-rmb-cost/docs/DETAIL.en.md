# RMB cost estimate

Author: **游小熊** · MIT License · for DSH 0.4.x (verified on DSH 0.4.0-rc.1)

Shows **“est. ¥x.xx”** in the ambient line below the composer. **Click it** to open the **“Per-turn breakdown”** dialog (newest turn first), listing each turn's summary (the user prompt text for that turn, truncated when long), model and reasoning level, amount, four token buckets and peak/off-peak amounts. Clicking a turn closes the dialog and jumps to that turn in the conversation. After each turn completes, that turn's action row shows **“This turn est. ¥x.xx”** followed by the model label in the same `badge + friendly model name + reasoning level name` format as the bottom model selector (e.g. `1214 DeepSeek-V4.1-Flash High`). Hovering the session total also shows the session's token breakdown (uncached input, cache-hit input, cache-write input, output), separate estimated amounts for peak and off-peak periods, and the model used by the latest request.

This is an **estimate**, not the DeepSeek platform bill. All figures are derived locally from the session log; the plugin makes no network requests.

## How to use

1. The ambient line below the composer shows `est. ¥x.xx ▾`.
2. After a turn completes, its action row shows `This turn est. ¥x.xx` after reactions, usage and time.
3. Click the session estimate to open **Per-turn breakdown**: the session total at the top, then one row per turn with its summary, model and reasoning level (e.g. `1214 DeepSeek-V4.1-Flash High`), amount and token buckets; peak/off-peak amounts appear when both occur. Each turn's action row also shows the same label after “This turn est. ¥x.xx”.
4. Click any turn in the dialog to close it and jump to that turn in the conversation; the turn is briefly outlined. Mouse-wheel scrolling, Escape, backdrop click and the close button also work.
5. Hover the session estimate for the session's token buckets, latest requested model and pricing notes.

## Pricing

DeepSeek list prices (queried 2026-12-17), CNY per 1,000,000 tokens:

| Model family | Period | Cache-hit input | Cache-miss input | Output |
| --- | --- | ---: | ---: | ---: |
| deepseek-flash | Off-peak | 0.02 | 1 | 4 |
| deepseek-flash | Peak | 0.04 | 2 | 8 |
| deepseek-v4-pro | Off-peak | 0.15 | 4.5 | 13.5 |
| deepseek-v4-pro | Peak | 0.30 | 9 | 27 |

- Model recognition: a DeepSeek model name containing `flash` uses the Flash table (including old aliases `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp`); `deepseek` with `pro` uses the Pro table.
- The four token buckets are disjoint: `inputTokens` is billed as cache-miss input, `cacheReadTokens` as cache-hit input, `cacheWriteTokens` (if any) as cache-miss input, and `outputTokens` as output.
- Unrecognized models record tokens but add no amount; the tooltip reports the unpriced tokens. A mixed session marks the entry “partly unpriced”.
- Amounts are rounded to 2 decimal places (for example `¥17.11`, `¥0.57`); very small turns may show `¥0.00`. Rounded components may sum to a 0.01-level difference from the rounded total.
- The “latest requested model” in the tooltip is only the most recent request's model; the session total may span models, each priced by its own recorded model.
- Source: <https://api-docs.deepseek.com/zh-cn/quick_start/pricing>. If prices change, update `PRICES` in the plugin.

## Peak and off-peak

DeepSeek's rule: **Monday–Friday, Beijing time, 09:00–12:00 and 14:00–18:00, excluding Chinese statutory holidays**, is peak; all other times (including weekends and holidays all day) are off-peak. Off-peak rates are half the peak rates.

- Each request is classified using its **start time** (the DSH `step/start` event time), not its completion time, so a long request crossing a boundary keeps the rate of when it began.
- `HOLIDAYS` contains the 2026 and 2027 Chinese statutory holiday ranges from the State Council notices. Notices for 2028 onward are not yet published; update `HOLIDAY_RANGES` once available.
- Weekend make-up workdays do not change the rule: only Monday–Friday count as weekdays for DeepSeek pricing, so a working weekend remains off-peak.

## Coverage

- Sources: `assistant/message` provider usage (same accounting as DSH's `tokenUsage` projection: repeated samples for the same turn and step replace the earlier one, and a retry resets the replacement slot) plus `compaction/summary` usage (compaction summaries are billed too).
- Per-turn amount: sums the `assistant/message` usage of the steps in that Turn, using the same peak/off-peak and replacement rules as the session total. `compaction/summary` is included only in the session total, not in any turn. The amount is registered in the `conversation.chat.assistant-actions` slot of that turn's action row and ordered after usage/time with flex `order` (far right of the same line).
- **Per-turn breakdown dialog**: click the bottom **“est. ¥x.xx”** to open it. It lists turns newest first with each turn's summary, model and reasoning level, amount, uncached / cache-hit / cache-write / output tokens, and peak / off-peak amounts. The summary is the first `source.kind = "user"` prompt of the turn (whitespace collapsed and truncated to 120 chars); auto-triggered turns without one show a placeholder. Model and reasoning level come from the `request/header` config of that turn's priced calls (`provider` / `model` / `reasoningEffort`) and are mapped through the current model catalog to the bottom selector's `badge + friendly model name + reasoning level name` (e.g. `1214 DeepSeek-V4.1-Flash High`); if the catalog has not loaded or has no match, it falls back to the raw `deepseek-flash · high`. The session log stores only ids, so the badge is a live catalog label: if the provider later changes it, past turns show the new label too. If a turn used several combinations they are all listed, heaviest token usage first; the per-turn action row shows only the heaviest combination (plus `+N` when there are others), with the full list in the dialog. Click any turn, press Escape, or click the backdrop to close. Clicking a turn scrolls to it via the `[data-chat-turn="N"]` anchor and briefly outlines it. DSH 0.4's Chat folds and reflows history rows while scrolling, so the jump positions the target immediately to avoid drift during a smooth-scroll animation. The list scrolls with the mouse wheel; closing returns focus to the estimate button. It adds no height to the composer or conversation.
- **Not included**: title generation, internal web-search model calls, speech, OCR, document parsing, or other charges without usage recorded in those events. Models outside the two price tables are excluded from the amount.
- The figure is the whole durable session total (paging and compaction do not drop history). A new session starts at zero.
- The DeepSeek platform usage and billing pages are authoritative. This estimate helps gauge “roughly what did this conversation cost” and peak vs off-peak differences; it is not an accounting record.
