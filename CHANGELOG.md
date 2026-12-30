# 更新记录 / Changelog

本文件记录 `dsh-web-link-external-opener` 的版本变更。

## 1.0.0 (2026-12-31)

**首个双渠道发布版本**

- 为侧栏所有同类型 AI 网页版入口自动追加常驻 ↗ 外链图标；点图标通过 DSH 主窗口 `shell.openExternal` 打开本机默认浏览器，点名称仍打开内嵌面板。
- ↗ 与原生「取消固定」图钉在行尾并排常驻、互不遮挡；折叠窄栏隐藏 ↗。
- 宿主半区自动扫描当前 profile 的已装网页版插件（`CHAT_URL` + `dshDesktop.browser` + `sidebar.panellist`），经 Typert Remote 提供给 Client；以后新增同类插件自动生效。
- 针对现有四个入口（DeepSeek / MiMo / ChatGLM / Doubao）内置兜底映射，Remote 不可用时仍可点击。

**分发方式**

- GitHub：`https://github.com/jyz48prsbr-netizen/dsh-web-link-external-opener`
- npm：`dsh-web-link-external-opener@1.0.0`
