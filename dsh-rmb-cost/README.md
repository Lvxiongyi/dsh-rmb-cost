# 人民币费用估算（dsh-rmb-cost）

> 作者：**游小熊** · MIT License

DeepSeek Harness（DSH）的轻量成本插件。**估算值只用于参考，不是 DeepSeek 平台的真实账单。**

它在对话输入框下方显示本会话估算人民币费用；每轮回答的操作栏末尾显示本轮费用；点击底部估算会打开「分轮统计」弹窗，查看每轮摘要、明细，并可点击跳到对话中的该轮。

## 亮点

- **不打扰**：每轮金额直接排在原有的点赞/点踩、用量、时间之后，不新增一行、不弹窗
- **点开能看分轮**：点击底部「估算 ¥x.xx ▾」→「分轮统计」，最新一轮在前
- **每轮有摘要**：显示该轮用户提问的简短文本；自动触发的轮次没有摘要时显示占位
- **模型与推理等级**：每轮操作栏和弹窗每行都按底部模型按钮的格式显示 `badge + 友好模型名 + 推理等级名`，如 `1214 DeepSeek-V4.1-Flash High`。数据来自 `request/header` 的 `provider` / `model` / `reasoningEffort`，用当前模型目录映射；目录缺失时回退原始 `deepseek-flash · high`
- **点轮次能跳**：点击后关闭弹窗，滚动到对话中的该轮并短暂描边高亮
- **峰谷分时**：北京时间工作日 9:00–12:00、14:00–18:00 为高峰；其余时段、周末、节假日为空闲（按请求开始时间计）
- **两位小数**：所有金额保留 2 位小数（四舍五入）
- **本地计算**：不联网、不读取文件、不执行子进程、不修改模型请求

## 安装

通过 DSH CLI 从 GitHub 源码安装（把 `web` 换成你实际使用的 profile；DSH Desktop 用 `desktop`）：

```powershell
npx @deepseek-ai/dsh plugin --profile web add "git+https://github.com/Lvxiongyi/dsh-rmb-cost.git#1a22016d359272550e6c9da8700f6be58e89420b&path:/dsh-rmb-cost"
```

也可以使用自定义插件索引或手动安装，见仓库 README。

## 使用

1. 输入框下出现 `估算 ¥x.xx ▾`，底部状态行的最后。
2. 每轮完成后，该轮操作栏末尾出现 `本轮估算 ¥x.xx · 1214 DeepSeek-V4.1-Flash High`（在「用量」「时间」之后；悬停操作栏可显示完整说明）。
3. 鼠标悬停底部估算，可看本会话的四桶 token、最近请求模型、峰/闲金额说明。
4. 点击底部估算 → 打开「分轮统计」：
   - 标题下方是本会话总额、有计费记录的轮数和累计 token
   - 每一行：第 N 轮、摘要、模型与推理等级、金额、未缓存输入 / 缓存命中 / 输出 token、峰/闲金额（混合时）
   - 点击任意一行：关闭弹窗并跳到该轮开头
   - 支持滚轮滚动、Esc 关闭、点遮罩关闭、Tab 焦点循环

## 计价口径（摘要）

按 DeepSeek 官方《模型 & 价格》页面（2026-12-17 查询），单位：元 / 百万 tokens。

| 模型 | 时段 | 缓存命中输入 | 缓存未命中输入 | 输出 |
|---|---|---:|---:|---:|
| deepseek-flash | 空闲 | 0.02 | 1 | 4 |
| deepseek-flash | 高峰 | 0.04 | 2 | 8 |
| deepseek-v4-pro | 空闲 | 0.15 | 4.5 | 13.5 |
| deepseek-v4-pro | 高峰 | 0.30 | 9 | 27 |

- 按模型名称识别：含 `deepseek`+`flash` 走 Flash 档，含 `deepseek`+`pro` 走 Pro 档。
- 每条请求按**开始时刻**（`step/start`）判定峰/闲，不按结束时间。
- 已内置 2026、2027 年中国法定节假日；2028 年起需更新。
- 未识别模型只记 token、不入金额；混合时标注「部分未定价」。
- 计入：`assistant/message`（含重试替换规则）与 `compaction/summary`（压缩摘要，仅计入总额、不入任何一轮）。
- 未计入：标题生成、联网搜索内部调用、语音/OCR/文件解析等未记录 usage 的费用。

完整说明见 [docs/DETAIL.md](docs/DETAIL.md)（English: [docs/DETAIL.en.md](docs/DETAIL.en.md)）。

## 文件结构

- `index.js` — Host 插件；注册 `rmbCost` 会话投影（`stateVersion: 7`）
- `client.js` — Client 插件；注册 `conversation.composer.dock`、`conversation.chat.assistant-actions` 两个槽位
- `cordis.patch.yml` — Bundle 的 Loader 补丁
- `locale/zh.json`、`locale/en.json` — 插件管理器的中英文标题、描述与详情路径
- `docs/DETAIL.md`、`docs/DETAIL.en.md` — 中文 / 英文详细说明
- `icon.svg` — 原创图标

## 适用版本与验证

- `engines.dsh: ^0.4.0-rc.1`；在 Windows DSH Desktop `0.4.0-rc.1` 上升级适配并验证（0.5.1 仅做兼容性适配：更新引擎范围，并将分轮跳转改为即时定位以适配新版 Chat 的折叠/重排滚动；不改变计价和交互功能）。
- 首次安装新客户端模块后需**完全退出并重新打开 DSH**；之后的修改可通过插件管理者热重载。
- 本插件是第三方社区插件，与 DeepSeek 官方无隶属关系。
