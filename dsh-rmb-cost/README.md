# 人民币费用估算插件（@local/dsh-rmb-cost）

在 DSH 对话输入框下方显示本会话的估算人民币费用（按 DeepSeek 官方刊例价、区分峰谷时段）。

- Host：`index.js` 注册 `rmbCost` 会话投影，纯本地折叠会话事件。
- Client：`client.js` 在 `conversation.composer.dock` 槽显示「估算 ¥x.xxxx」，悬停查看 token 明细。
- 详细口径、价格表与限制见 [docs/DETAIL.md](docs/DETAIL.md)。

仅为本机估算，不联网、不写入会话日志、不改动模型请求。
