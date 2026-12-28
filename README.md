# dsh-rmb-cost · 人民币费用估算

> DeepSeek Harness（DSH）的轻量成本插件。作者：**游小熊** · MIT License

在对话输入框下方显示本会话估算人民币费用；每轮回答的操作栏末尾显示本轮费用；点击底部估算会打开「分轮统计」弹窗，查看每轮摘要、模型与推理等级、金额与 token 明细，并可点击跳到对话中的该轮。

> 估算值用于参考，**不是** DeepSeek 平台的真实账单。数据完全在本机由会话日志推导，插件不联网。

## 功能亮点

- **不打扰**：每轮金额直接排在原有的点赞/点踩、用量、时间之后，不新增一行、不弹窗
- **点开能看分轮**：点底部「估算 ¥x.xx ▾」→「分轮统计」，最新一轮在前
- **每轮有摘要**：显示该轮用户提问的简短文本（超过 120 字符截断）；自动触发的轮次没有摘要时显示占位
- **模型与推理等级**：每轮操作栏和弹窗每行都按底部模型按钮的格式显示 `badge + 友好模型名 + 推理等级名`，如 `1214 DeepSeek-V4.1-Flash High`（用当前模型目录映射；目录缺失时回退原始 `deepseek-flash · high`）
- **点轮次能跳**：点击后关闭弹窗，滚动到对话中的该轮并短暂描边高亮
- **峰谷分时**：按每次请求开始时刻判定；北京时间工作日 9:00–12:00、14:00–18:00 为高峰，其余时段、周末、节假日为空闲
- **两位小数**：所有金额保留 2 位小数（四舍五入）
- **本地计算**：不联网、不读取文件、不执行子进程、不改模型请求

## 安装

要求 DSH `0.4.x`（`engines.dsh: ^0.4.0-rc.1`；在 Windows DSH Desktop `0.4.0-rc.1` 上升级适配并验证；0.5.1 仅做兼容性适配）。

### 方式一：自定义插件索引（推荐）

1. 打开 DSH → **插件** → **实验性插件** → 打开 **Custom plugin indexes**
2. 前往 **Discover** → **Add index source**，填入：

   ```
   https://cdn.jsdelivr.net/gh/Lvxiongyi/dsh-rmb-cost@42cc6d23eb54e4c5db0f73f19f45924c428839b3/index.json
   ```

3. 找到「**人民币费用估算**」→ 安装
4. **完全退出并重新打开 DSH**（Electron 桌面版首次加载新客户端模块需要重启）

### 方式二：DSH CLI（GitHub 源码安装）

在终端执行（把 `web` 换成你实际使用的 profile；DSH Desktop 用 `desktop`）：

```powershell
npx @deepseek-ai/dsh plugin --profile web add "git+https://github.com/Lvxiongyi/dsh-rmb-cost.git#1a22016d359272550e6c9da8700f6be58e89420b&path:/dsh-rmb-cost"
```

上面把 commit 固定到了 v0.5.1，后续更新不会悄悄改变实际运行的代码；升级时再换成新版本对应的 commit。安装后同样需要**完全退出并重新打开 DSH**。

### 方式三：手动安装

1. 下载本仓库 ZIP（Code → Download ZIP，或 <https://codeload.github.com/Lvxiongyi/dsh-rmb-cost/zip/refs/heads/main>）并解压
2. DSH → **插件** → **添加插件** → 选择内层 `dsh-rmb-cost` 文件夹（包含 `package.json` 的那个）
3. **完全退出并重新打开 DSH**

## 使用

1. 输入框下方状态行出现 `估算 ¥x.xx ▾`。
2. 每轮回答完成后，该轮操作栏末尾（点赞/点踩、用量、时间之后）出现 `本轮估算 ¥x.xx · 1214 DeepSeek-V4.1-Flash High`。
3. 悬停底部估算，可看本会话四桶 token、最近请求模型与峰/闲金额说明。
4. 点击底部估算打开「分轮统计」：
   - 顶部：本会话估算、有计费记录的轮数、累计 token
   - 每行：第 N 轮、摘要、模型与推理等级、金额、未缓存输入 / 缓存命中输入 / 输出 token；同时有高峰和空闲消费时另列峰/闲金额
   - 点击任意一行：关闭弹窗并跳到该轮开头
   - 弹窗支持滚轮滚动、Esc / 点遮罩 / × 关闭；关闭后焦点回到估算按钮

## 计价口径（摘要）

按 [DeepSeek 官方价格页](https://api-docs.deepseek.com/zh-cn/quick_start/pricing)（2026-12-17 查询），单位：元 / 百万 tokens。

| 模型 | 时段 | 缓存命中输入 | 缓存未命中输入 | 输出 |
|---|---|---:|---:|---:|
| deepseek-flash | 空闲 | 0.02 | 1 | 4 |
| deepseek-flash | 高峰 | 0.04 | 2 | 8 |
| deepseek-v4-pro | 空闲 | 0.15 | 4.5 | 13.5 |
| deepseek-v4-pro | 高峰 | 0.30 | 9 | 27 |

- 模型按名称识别：含 `deepseek` 且含 `flash` 归 Flash 档（含 `deepseek-v4-flash` 等旧别名）；含 `deepseek` 且含 `pro` 归 Pro 档。
- 每条请求按**开始时刻**（`step/start`）判定峰/闲，不按结束时间。
- 已内置 2026、2027 年中国法定节假日；2028 年起需等通知后更新。
- 未识别模型只记 token、不计金额；混合会话入口标「部分未定价」。
- 计入：`assistant/message`（按步替换，重试重置替换槽，与 DSH `tokenUsage` 投影同口径）与 `compaction/summary`（压缩摘要仅计入会话总额，不计入任何一轮）。
- **未计入**：标题生成、联网搜索内部调用、语音/OCR/文件解析等没有记录在这些事件里的费用。
- 各轮与总额分别四舍五入，逐轮相加可能与总额差 ¥0.01；显示的是整个持久会话的累计值，新会话从零开始。

完整中文说明见 [dsh-rmb-cost/docs/DETAIL.md](dsh-rmb-cost/docs/DETAIL.md)，英文见 [dsh-rmb-cost/docs/DETAIL.en.md](dsh-rmb-cost/docs/DETAIL.en.md)。

## 隐私与权限

- 只读取 DSH 的会话日志投影；不发起网络请求、不写文件、不执行子进程
- 不采集遥测、不上传会话内容；所有计算在本地
- 不使用额外账号或密钥；不向模型注入提示词或工具

## 已知限制

- 这是按公开刊例价计算的**估算**，不是账单；实际扣费以 DeepSeek 开放平台的用量与账单为准
- 适用于 DeepSeek `deepseek-flash` / `deepseek-v4-pro` 两个价目档；其他模型/供应商不计金额
- 价格与节假日安排可能调整，需更新插件里的 `PRICES` / `HOLIDAY_RANGES`
- 每轮摘要取该轮第一条用户提问文本；没有用户提问的自动轮次显示占位
- 点击跳转依赖聊天区已渲染的 `[data-chat-turn="N"]` 锚点
- 模型标签用当前模型目录映射历史轮次；日志只保存原始模型 id，官方改 badge 后历史标签会随当前目录变化

## 目录

- `dsh-rmb-cost/` — 插件包（Host `index.js`、Client `client.js`、补丁、locale、图标、文档）
- `index.json` — DSH 自定义插件索引（Git 来源，指向本仓库固定 commit）
- `icon.svg` — 索引图标

## 作者与许可

作者：**游小熊** · MIT License

本插件是第三方社区插件，与 DeepSeek 官方无隶属关系。欢迎在仓库 Issues 反馈问题或建议。
