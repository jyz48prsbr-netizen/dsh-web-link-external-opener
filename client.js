window.__ModuleLoader__.load({
  id: 'dsh-web-link-external-opener',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useState } = React

    const NS = 'web-link-external-opener'
    const PKG = 'dsh-web-link-external-opener'
    const SERVICE = 'webLinkExternalOpener'
    const STYLE_ID = 'dsh-web-link-external-opener-style'
    const BTN_CLASS = 'dsh-wle-open-chrome'
    const FALLBACK = {
      'deepseek-web-link': 'https://chat.deepseek.com/',
      'mimo-studio-link': 'https://aistudio.xiaomimimo.com/',
      'chatglm-link': 'https://chatglm.cn/',
      'doubao-link': 'https://www.doubao.com/chat/',
    }
    const FALLBACK_LABELS = {
      'DeepSeek 网页版': 'https://chat.deepseek.com/',
      'DeepSeek Web': 'https://chat.deepseek.com/',
      'MiMo 网页版': 'https://aistudio.xiaomimimo.com/',
      'MiMo Web': 'https://aistudio.xiaomimimo.com/',
      'ChatGLM 网页版': 'https://chatglm.cn/',
      'ChatGLM Web': 'https://chatglm.cn/',
      'Doubao 网页版': 'https://www.doubao.com/chat/',
      'Doubao Web': 'https://www.doubao.com/chat/',
      'ChatGPT 网页版': 'https://chatgpt.com/',
      'ChatGPT Web': 'https://chatgpt.com/',
      'Grok 网页版': 'https://grok.com/',
      'Grok Web': 'https://grok.com/',
    }

    const DICT = {
      zh: { openChrome: '在 Chrome 打开', title: '网页版外链图标', desc: '为侧栏中所有同类型 AI 网页版入口自动追加常驻外链图标。点图标用本机默认浏览器打开；点入口名称仍打开 DSH 内嵌面板。',
        openExternal: '点 ↗ 图标', openExternalDesc: '用本机默认浏览器打开网页版，沿用浏览器已登录的账号。',
        openEmbedded: '点入口名称', openEmbeddedDesc: '照常打开 DSH 内嵌面板，不切换当前浏览方式。',
        discovered: '已自动发现入口', empty: '暂未发现同类型 AI 网页入口' },
      en: { openChrome: 'Open in Chrome', title: 'Web link external opener', desc: 'Automatically adds a persistent external-link icon to sidebar AI web-link entries. Click the icon for your default browser; click the name for the embedded panel.',
        openExternal: 'Click the ↗ icon', openExternalDesc: 'Open the web app in your default browser and reuse its signed-in session.',
        openEmbedded: 'Click the entry name', openEmbeddedDesc: 'Open the embedded DSH panel as usual.',
        discovered: 'Detected entries', empty: 'No matching AI web-link entries yet' },
    }

    function strictCodec(typeSymbol, schema) {
      return { mode: 'strict', typeSymbol, create: () => schema, schema }
    }
    const linksSchema = {
      parse(value) {
        if (!value || typeof value !== 'object' || !Array.isArray(value.links)) throw new TypeError('invalid web link list')
        return value
      },
    }
    const DESCRIPTOR = {
      package: PKG,
      descriptors: [{
        id: PKG + "#" + SERVICE + "/listWebLinks",
        service: SERVICE,
        namespace: SERVICE,
        method: 'listWebLinks',
        invocation: { kind: 'direct' },
        parameters: [],
        result: strictCodec(PKG + "/types#WebLinkList", linksSchema),
        sourceLocation: { file: PKG + "/client.js", line: 1, column: 1 },
      }],
    }

    function resolveLabel(label, id) {
      if (typeof label === 'string') return label || id
      if (typeof label === 'function') {
        try {
          const v = label()
          if (typeof v === 'string' && v) return v
        } catch (_) {}
      }
      return id
    }

    function injectStyle() {
      let el = document.getElementById(STYLE_ID)
      if (el) return
      el = document.createElement('style')
      el.id = STYLE_ID
      const sel = "nav[class*=\"panelList\"] [class*=\"panelEntry\"]"
      el.textContent = [
        sel + " > ." + BTN_CLASS + " {",
        "  position: absolute; right: 32px; top: 2px; width: 28px; height: 28px;",
        "  display: inline-flex; align-items: center; justify-content: center;",
        "  border: 0; border-radius: var(--dsw-radius-sm, 6px); background: transparent;",
        "  color: var(--dsw-alias-label-tertiary, #888); cursor: pointer; z-index: 2;",
        "  opacity: 0.85; padding: 0; transition: opacity .15s, color .15s;",
        "}",
        sel + " > ." + BTN_CLASS + ":hover {",
        "  opacity: 1; color: var(--dsw-alias-label-primary, inherit);",
        "}",
        sel + ":has(> ." + BTN_CLASS + ") > *:first-child {",
        "  padding-right: 64px !important;",
        "}",
        "[class*=\"collapsed\"] ." + BTN_CLASS + " { display: none !important; }",
      ].join("\n")
      document.head.appendChild(el)
    }

    function arrowIcon() {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('width', '14')
      svg.setAttribute('height', '14')
      svg.setAttribute('viewBox', '0 0 16 16')
      svg.setAttribute('fill', 'none')
      svg.setAttribute('stroke', 'currentColor')
      svg.setAttribute('stroke-width', '1.6')
      svg.setAttribute('stroke-linecap', 'round')
      svg.setAttribute('stroke-linejoin', 'round')
      svg.setAttribute('aria-hidden', 'true')
      svg.style.display = 'block'
      for (const d of ['M6 3.5h6.5V10', 'M12.5 3.5 3.5 12.5']) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        p.setAttribute('d', d)
        svg.appendChild(p)
      }
      return svg
    }

    const UI_BRAND = 'var(--dsw-alias-brand-primary, #3370ff)'
    const UI_LINE = 'var(--dsw-alias-border-l1, rgba(128,128,128,.18))'
    const UI_CARD = {
      borderRadius: 12,
      border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,.28))',
      background: 'var(--dsw-alias-bg-layer-1, transparent)',
    }

    function ExternalArrow({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
        stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round',
        'stroke-linejoin': 'round', 'aria-hidden': true },
        h('path', { d: 'M6 3.5h6.5V10' }),
        h('path', { d: 'M12.5 3.5 3.5 12.5' }))
    }

    function PanelIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
        stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-linecap': 'round',
        'stroke-linejoin': 'round', 'aria-hidden': true },
        h('rect', { x: 2, y: 2.5, width: 12, height: 11, rx: 2 }),
        h('path', { d: 'M2 5.5h12' }))
    }

    function SettingsCard({ t, getLinks }) {
      const [, setTick] = useState(0)
      useEffect(function () {
        const id = setInterval(function () { setTick(x => x + 1) }, 3000)
        return function () { clearInterval(id) }
      }, [])
      const links = []
      try {
        const res = getLinks && getLinks()
        const seen = new Set()
        for (const [label, url] of Object.entries((res && res.byLabel) || {})) {
          if (!url || seen.has(url)) continue
          seen.add(url)
          let host = url
          try { host = new URL(url).host.replace(/^www\./, '') } catch (_) {}
          links.push({ label: String(label), host })
        }
      } catch (_) {}
      const muted = { color: 'var(--dsw-alias-label-secondary, inherit)' }
      return h('div', { style: { padding: '10px 4px', color: 'var(--dsw-alias-label-primary, inherit)' } },
        h('div', { style: Object.assign({}, UI_CARD, { padding: '16px 18px', marginBottom: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }) },
          h('div', { style: { width: 38, height: 38, borderRadius: 11, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,.08))', border: '1px solid ' + UI_LINE, color: UI_BRAND } },
            h(ExternalArrow, { size: 18 })),
          h('div', { style: { flex: 1, minWidth: 0 } },
            h('div', { style: { fontSize: 14, fontWeight: 600, lineHeight: '20px' } }, t('title')),
            h('p', { style: Object.assign({}, muted, { margin: '6px 0 0', fontSize: 12, lineHeight: 1.6 }) }, t('desc')))),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12, marginBottom: 14 } },
          [
            ['openExternal', 'openExternalDesc', ExternalArrow],
            ['openEmbedded', 'openEmbeddedDesc', PanelIcon],
          ].map(function (row) {
          const Icon = row[2]
          return h('div', { key: row[0], style: Object.assign({}, UI_CARD, { padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }) },
            h('div', { style: { width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--dsw-alias-bg-layer-2, rgba(128,128,128,.08))', color: UI_BRAND } }, h(Icon, { size: 15 })),
            h('div', { style: { flex: 1, minWidth: 0 } },
              h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 4 } }, t(row[0])),
              h('div', { style: Object.assign({}, muted, { fontSize: 12, lineHeight: 1.55 }) }, t(row[1]))))
          })
        ),
        h('div', { style: UI_CARD },
          h('div', { style: { padding: '12px 16px', borderBottom: '1px solid ' + UI_LINE, fontSize: 13, fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h('span', null, t('discovered')),
            h('span', { style: Object.assign({}, muted, { fontSize: 12, fontWeight: 500 }) }, String(links.length))),
          links.length ? links.map(function (item, i) {
            return h('div', { key: item.host + '-' + i, style: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
              borderTop: i ? '1px solid ' + UI_LINE : 'none', fontSize: 12 } },
              h('span', { style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, item.label),
              h('span', { style: Object.assign({}, muted, { flex: 'none', fontVariantNumeric: 'tabular-nums' }) }, item.host),
              h('span', { style: { flex: 'none', display: 'inline-flex', color: UI_BRAND } }, h(ExternalArrow, { size: 13 })))
          }) : h('div', { style: Object.assign({}, muted, { padding: '14px 16px', fontSize: 12 }) }, t('empty')))
      )
    }

    return {
      inject: ['slots', 'locale', 'remote'],
      async apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICT), NS + ': dictionaries')
        const t = ctx.locale.bind(NS)
        injectStyle()

        let disposeRemote = null
        let mounted = false
        const mountRemote = function () {
          if (mounted) return
          const remote = ctx.get('remote')
          if (!remote || typeof remote.$mount !== 'function') return
          try {
            const p = remote.$mount(DESCRIPTOR)
            mounted = true
            if (p && typeof p.then === 'function') p.then(function (d) { if (typeof d === 'function') disposeRemote = d; mounted = true }).catch(function () { mounted = false })
            else if (typeof p === 'function') disposeRemote = p
          } catch (_) { /* retry */ }
        }
        mountRemote()

        const getLinks = function () {
          const map = Object.assign({}, FALLBACK)
          const byLabel = Object.assign({}, FALLBACK_LABELS)
          const svc = ctx.get(SERVICE) || ctx.get("remote." + SERVICE)
          if (svc && typeof svc.listWebLinks === "function") {
            try {
              const res = svc.listWebLinks()
              const list = res && typeof res.then === "function" ? null : res
              if (list && Array.isArray(list.links)) {
                for (const item of list.links) {
                  if (!item || !item.url) continue
                  if (item.rowId) map[item.rowId] = item.url
                  if (Array.isArray(item.labels)) for (const label of item.labels) if (label) byLabel[label] = item.url
                }
              }
            } catch (_) {}
          }
          return { byId: map, byLabel }
        }

        const sync = function () {
          mountRemote()
          const links = getLinks()
          const urlByLabel = new Map(Object.entries(links.byLabel))
          // Optional enhancement when the slot core exposes entries; no longer required.
          let entries = []
          try { entries = ctx.slots.entriesOfSlot('sidebar.panellist') || [] } catch (_) { entries = [] }
          for (const entry of entries) {
            const opts = entry && entry.options ? entry.options : entry
            const id = opts && (opts.id || opts.key)
            const url = id && links.byId[String(id)]
            if (!url) continue
            urlByLabel.set(resolveLabel(opts.label, String(id)), url)
          }
          let rows = []
          try { rows = document.querySelectorAll("nav[class*=\"panelList\"] [class*=\"panelEntry\"]") } catch (_) { rows = [] }
          rows.forEach(function (row) {
            const btn = row.querySelector("button[class*=\"panelRow\"]")
            if (!btn) return
            const label = btn.getAttribute("aria-label") || ""
            const url = urlByLabel.get(label)
            if (!url) return
            if (row.querySelector("." + BTN_CLASS)) return
            const openBtn = document.createElement('button')
            openBtn.type = 'button'
            openBtn.className = BTN_CLASS
            openBtn.title = t('openChrome') + ' ' + label
            openBtn.setAttribute('aria-label', openBtn.title)
            openBtn.appendChild(arrowIcon())
            openBtn.addEventListener('click', function (ev) {
              ev.stopPropagation()
              ev.preventDefault()
              window.open(url, '_blank')
            })
            row.appendChild(openBtn)
          })
        }

        const refreshTimer = setInterval(sync, 2000)
        let mo = null
        let bodyMo = null
        const bindObserver = function () {
          const nav = document.querySelector("nav[class*=\"panelList\"]")
          if (nav && !mo) {
            if (bodyMo) { bodyMo.disconnect(); bodyMo = null }
            mo = new MutationObserver(sync)
            mo.observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] })
            sync()
            return true
          }
          if (!nav && !bodyMo && document.body) {
            bodyMo = new MutationObserver(function () {
              if (document.querySelector("nav[class*=\"panelList\"]")) bindObserver()
            })
            bodyMo.observe(document.body, { childList: true, subtree: true })
          }
          return false
        }
        bindObserver()
        const observerTimer = setInterval(bindObserver, 2000)
        try { ctx.slots.subscribe('sidebar.panellist', sync) } catch (_) {}
        try { ctx.on('plugin-manager/changed', sync) } catch (_) {}
        sync()

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: NS,
          order: 95,
          label: function () { return ctx.locale.bind(NS)('title') },
          locale: NS,
          inject: () => ({ t, getLinks }),
        }, SettingsCard))

        return function () {
          clearInterval(refreshTimer)
          clearInterval(observerTimer)
          if (mo) mo.disconnect()
          if (bodyMo) bodyMo.disconnect()
          if (typeof disposeRemote === 'function') disposeRemote()
          try { document.querySelectorAll("." + BTN_CLASS).forEach(el => el.remove()) } catch (_) {}
        }
      },
    }
  },
})
