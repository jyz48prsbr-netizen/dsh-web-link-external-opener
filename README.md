# dsh-web-link-external-opener / 网页版外链图标

为 DeepSeek Harness 侧栏中所有同类型 AI 网页版入口自动追加一个常驻外链图标（↗）。点图标用本机默认浏览器（Chrome）打开同一网址；点入口名称仍打开 DSH 内嵌面板。

## 功能

- **自动发现**：扫描当前 profile 的 `node_modules`，凡注册 `sidebar.panellist`、使用 `dshDesktop.browser` 内嵌桥并声明 `CHAT_URL` 的网页版插件，自动纳入；以后安装同类新插件无需改本插件。
- **并排常驻**：↗ 固定放在行尾图钉左边（`right:32px`），展开侧栏时一直可见可点；悬停时 DSH 原生的「取消固定」图钉出现在 ↗ 右边，互不遮挡。
- **点击分离**：点 ↗ → `window.open` → DSH 主窗口 `shell.openExternal` → 本机默认浏览器；点名称 → 原内嵌面板选择，行为不变。
- **兜底**：Remote 不可用时仍对现有四个网页版入口生效。

## 安装

```sh
dsh plugin add dsh-web-link-external-opener@1.0.0
```

> 仅 Desktop 有意义；`dsh web` 下 ↗ 会打开新标签页而非系统浏览器。

## 分发

- GitHub：`https://github.com/jyz48prsbr-netizen/dsh-web-link-external-opener`
- npm：`dsh-web-link-external-opener`

## 许可

MIT
