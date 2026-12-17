# dsh-rmb-cost

DeepSeek Harness (DSH) 插件：在对话输入框下方显示**本会话的估算人民币费用**，按 DeepSeek 官方刊例价区分高峰/空闲时段。

> 仅为估算，不是 DeepSeek 平台的真实账单。数据完全在本地根据会话日志计算，插件不联网、不修改模型请求。

## 功能

- 输入框下方状态行显示 `估算 ¥x.xx ▾`；**点击打开「分轮统计」弹窗**，按最新在前查看每轮摘要、金额、token 四桶与峰/闲金额；点击任意轮次跳到对话中的该轮
- 每轮操作栏末尾（用量/时间之后）显示 `本轮估算 ¥x.xx`
- 悬停查看 token 明细：未缓存输入、缓存命中输入、缓存写入、输出
- 分别给出高峰时段与空闲时段的估算金额
- 支持 `deepseek-flash` 与 `deepseek-v4-pro` 两档官方价格（2026-12-17 查询）
- 峰谷规则：北京时间周一至周五 9:00–12:00、14:00–18:00 为高峰（不含法定节假日）；其余时间、周末、节假日为空闲。按每条请求开始时间判定。
- 已录入 2026、2027 年中国法定节假日；之后年份需更新
- 计入 `assistant/message` 与 `compaction/summary` 的用量；不含标题生成、联网搜索内部调用等未记录 usage 的费用

## 安装

要求 DSH `^0.3.0-rc.3`（0.3.x）。

### 方式一：通过自定义插件索引（Discover）

1. DSH → **插件** → 实验性插件 → 打开 **Custom plugin indexes**
2. 打开 **Discover** → **Add index source**，填入：

   ```
   https://cdn.jsdelivr.net/gh/Lvxiongyi/dsh-rmb-cost@e22e2ea846881c63ec1f825312af901d162d062e/index.json
   ```

3. 找到「人民币费用估算」→ 安装
4. **完全退出并重新打开 DSH**（Electron 桌面版首次加载新客户端模块需要重启）

### 方式二：手动安装

1. 下载本仓库（Code → Download ZIP）并解压
2. DSH → **插件** → **添加插件** → 选择解压出的 `dsh-rmb-cost` 文件夹
3. **完全退出并重新打开 DSH**

## 说明与限制

- 金额统一显示 2 位小数；分项四舍五入后相加可能与总额差 0.01 级
- 未识别模型只统计 token、不计金额；混合会话入口会标注「部分未定价」
- 平台价格、节假日安排可能变化，届时更新插件里的 `PRICES` / `HOLIDAY_RANGES` 并发布新版本
- 以 DeepSeek 平台的用量与账单为准

详细口径见 [dsh-rmb-cost/docs/DETAIL.md](dsh-rmb-cost/docs/DETAIL.md)（英文：[DETAIL.en.md](dsh-rmb-cost/docs/DETAIL.en.md)）。

## 目录

- `dsh-rmb-cost/` — 插件包（Host `index.js` + Client `client.js` + 元数据、图标、文档）
- `index.json` — DSH 自定义插件索引（Git 来源，指向本仓库的固定 commit）
- `icon.svg` — 索引图标

## License

MIT
