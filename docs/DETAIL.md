# 网页版外链图标

在侧栏每个同类型 AI 网页版入口的行尾增加一个常驻 ↗ 图标。

## 交互

- 点 **↗**：用本机默认浏览器打开该入口对应的网页版（如 Chrome 已登录，可直接沿用 Chrome 登录态）。
- 点 **入口名称 / 行其余区域**：照常打开 DSH 内嵌 webview 面板。
- 悬停该行时，DSH 原生「取消固定」图钉出现在 ↗ 右边；↗ 不消失、仍可点。
- 侧栏折叠窄栏时隐藏 ↗，避免挤占图标。

## 自动发现规则

宿主半区扫描当前 profile 的 `node_modules/*/package.json`、`client.js` 与 `cordis.patch.yml`：
1. `dsh.client.platform === 'web'` 且 `inject` 含 `@deepseek-ai/dsh-client-ui-sidebar` 与 `@deepseek-ai/dsh-client-ui-sidebar-browser`；
2. `client.js` 含 `dshDesktop.browser` 与 `sidebar.panellist`，并有 `const CHAT_URL = 'https://...'`；
3. 从 `cordis.patch.yml` 的 insert `id` 得到行 id，与 Client 侧 `sidebar.panellist` 的 `aria-label` 关联。

也支持在目标插件 `package.json` 写 `dsh.webLinkUrl` 显式指定地址。新装同类插件后 2 秒内自动出现 ↗，无需改本插件。

## 注意

- 依赖侧栏 DOM 类名与 `aria-label`；DSH 升级改结构时需回归。
- 不改动内嵌面板登录态，也不修改任何其它插件。
