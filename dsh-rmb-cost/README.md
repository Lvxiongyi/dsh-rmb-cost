# 人民币费用估算插件（@local/dsh-rmb-cost）

在 DSH 对话输入框下方显示本会话的估算人民币费用（按 DeepSeek 官方刊例价、区分峰谷时段）；**点击金额打开「分轮统计」弹窗**查看每一轮摘要与明细，**点击任意轮次可跳到对话中的该轮**。每轮对话完成后，还会在该轮操作栏末尾（用量/时间之后）显示本轮估算值。金额保留两位小数。

- Host：`index.js` 注册 `rmbCost` 会话投影，纯本地折叠会话事件。
- Client：`client.js` 在 `conversation.composer.dock` 槽显示会话总计「估算 ¥x.xx ▾」（点击后用 document portal 打开分轮统计弹窗；每轮含用户提问摘要，点击条目按 `[data-chat-turn="N"]` 跳转），在 `conversation.chat.assistant-actions` 槽（排在用量/时间之后）显示「本轮估算 ¥x.xx」，悬停总计可查看 token 明细。
- 详细口径、价格表与限制见 [docs/DETAIL.md](docs/DETAIL.md)。

仅为本机估算，不联网、不写入会话日志、不改动模型请求。
