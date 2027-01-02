# 更新记录 / Changelog

本文件记录 `dsh-web-link-external-opener` 的版本变更。

## 1.0.4 (2027-01-02)

**UI 同步美化**

- 设置页统一美化：按 DSH 主题 token 重做为头卡、交互双卡与已自动发现入口清单，深浅主题自适应；不改侧栏外链按钮逻辑。

## 1.0.3 (2026-12-31)

**修复**

- 兜底标签映射补齐新发布的 `ChatGPT 网页版/Web` 与 `Grok 网页版/Web`，解决 Host→Client Remote 在当前运行态未送达新插件标签导致这两行无 ↗ 的问题。
- 保留 Host 自动扫描与 Remote 通道；后续新增同类网页版插件时，如 Remote 仍未送达，可将对应标签加入本兜底表或单独修复 Remote 通道。

## 1.0.2 (2026-12-31)

**修复**

- 修复 1.0.1 侧栏 ↗ 仍不显示：按钮图标原用 `React.createElement` 生成 React 元素后直接 `appendChild`，真实浏览器抛出 `TypeError` 导致按钮未插入 DOM。
- 改用 `document.createElementNS` 生成真实 SVG DOM 节点；严格 DOM 桩测试（对非 Node 参数抛错）确认 4 个网页版行均成功注入 ↗ 且点击打开正确 URL。

## 1.0.1 (2026-12-31)

**修复**

- 修复侧栏 ↗ 图标不显示的问题：原实现依赖 `ctx.slots.entriesOfSlot` 与 Remote 建立「标签→网址」映射，在部分运行态映射为空导致注入 0 个按钮。
- Host 扫描时同步提取每个网页版插件的中英文侧栏标签（`labels`），Client 改为用 `aria-label` 直接匹配标签→网址，不再依赖 `entriesOfSlot`；兜底映射也补齐中英文标签。
- 未来新增同类网页版插件仍自动生效；手动模式与内嵌面板行为不变。

## 1.0.0 (2026-12-31)

**首个双渠道发布版本**

- 为侧栏所有同类型 AI 网页版入口自动追加常驻 ↗ 外链图标；点图标通过 DSH 主窗口 `shell.openExternal` 打开本机默认浏览器，点名称仍打开内嵌面板。
- ↗ 与原生「取消固定」图钉在行尾并排常驻、互不遮挡；折叠窄栏隐藏 ↗。
- 宿主半区自动扫描当前 profile 的已装网页版插件（`CHAT_URL` + `dshDesktop.browser` + `sidebar.panellist`），经 Typert Remote 提供给 Client；以后新增同类插件自动生效。
- 针对现有四个入口（DeepSeek / MiMo / ChatGLM / Doubao）内置兜底映射，Remote 不可用时仍可点击。

**分发方式**

- GitHub：`https://github.com/jyz48prsbr-netizen/dsh-web-link-external-opener`
- npm：`dsh-web-link-external-opener@1.0.0`
