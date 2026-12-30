import { readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const SELF = 'dsh-web-link-external-opener'
const SERVICE = 'webLinkExternalOpener'
const PKG = 'dsh-web-link-external-opener'

function strictCodec(typeSymbol, schema) {
  return { mode: 'strict', typeSymbol, create: () => schema, schema }
}

const linksSchema = {
  parse(value) {
    if (!value || typeof value !== 'object' || !Array.isArray(value.links)) {
      throw new TypeError('invalid web link list')
    }
    for (const item of value.links) {
      if (!item || typeof item.rowId !== 'string' || typeof item.url !== 'string') {
        throw new TypeError('invalid web link entry')
      }
    }
    return value
  },
}

function extractLabels(src) {
  const labels = []
  const ternary = src.match(/\?\s*['"]([^'"]+)['"]\s*:\s*['"]([^'"]+)['"]/)
  if (ternary) labels.push(ternary[1], ternary[2])
  const zh = src.match(/zh:\s*\{[\s\S]{0,400}?panel:\s*['"]([^'"]+)['"]/)
  if (zh) labels.push(zh[1])
  const en = src.match(/en:\s*\{[\s\S]{0,400}?panel:\s*['"]([^'"]+)['"]/)
  if (en) labels.push(en[1])
  return [...new Set(labels.filter(Boolean))]
}

const LIST_INVOCATION = {
  id: `${PKG}#${SERVICE}/listWebLinks`,
  service: SERVICE,
  namespace: SERVICE,
  method: 'listWebLinks',
  invocation: { kind: 'direct' },
  parameters: [],
  result: strictCodec(`${PKG}/types#WebLinkList`, linksSchema),
  sourceLocation: { file: `${PKG}/index.js`, line: 1, column: 1 },
}

const TYPERT_SPEC = {
  package: PKG,
  face: 'host',
  schemas: [],
  model: { services: [], events: [], objects: [] },
  invocations: [LIST_INVOCATION],
}

function profileDir() {
  if (process.env.DSH_PROFILE_DIR) return process.env.DSH_PROFILE_DIR
  return join(homedir(), '.dsh', 'profiles', process.env.DSH_PROFILE || 'desktop')
}

export function scanWebLinks() {
  return scanLinks()
}

function scanLinks() {
  const root = join(profileDir(), 'node_modules')
  const dirs = []
  let top
  try { top = readdirSync(root, { withFileTypes: true }) } catch { return [] }
  for (const e of top) {
    if (e.name.startsWith('.')) continue
    const p = join(root, e.name)
    if (!e.isDirectory()) continue
    if (e.name.startsWith('@')) {
      let scoped
      try { scoped = readdirSync(p, { withFileTypes: true }) } catch { continue }
      for (const s of scoped) if (s.isDirectory()) dirs.push(join(p, s.name))
    } else dirs.push(p)
  }
  const links = []
  for (const dir of dirs) {
    let pkg, clientSrc
    try { pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) } catch { continue }
    const cfg = pkg.dsh && pkg.dsh.client ? pkg.dsh.client : {}
    if (cfg.platform !== 'web') continue
    const inject = Array.isArray(cfg.inject) ? cfg.inject : []
    if (!inject.includes('@deepseek-ai/dsh-client-ui-sidebar') || !inject.includes('@deepseek-ai/dsh-client-ui-sidebar-browser')) continue
    try { clientSrc = readFileSync(join(dir, 'client.js'), 'utf8') } catch { continue }
    if (!clientSrc.includes('dshDesktop.browser') || !clientSrc.includes('sidebar.panellist')) continue
    const m = clientSrc.match(/const\s+CHAT_URL\s*=\s*['"](https?:\/\/[^'"]+)['"]/)
    const url = (pkg.dsh && pkg.dsh.webLinkUrl) || (m && m[1])
    if (!url || !/^https?:\/\//.test(url)) continue
    let rowId = null
    try {
      const patch = readFileSync(join(dir, 'cordis.patch.yml'), 'utf8')
      const pm = patch.match(/^\s*-\s*id:\s*([A-Za-z0-9_-]+)\s*$/m)
      if (pm) rowId = pm[1]
    } catch { /* ignore */ }
    if (!rowId) {
      const idm = clientSrc.match(/const\s+PANEL_ID\s*=\s*['"]([^'"]+)['"]/)
      if (idm) rowId = idm[1]
    }
    if (rowId) links.push({ rowId, name: pkg.name, url, labels: extractLabels(clientSrc) })
  }
  links.sort((a, b) => a.rowId.localeCompare(b.rowId))
  return links
}

export function apply(ctx) {
  let current = scanLinks()
  const service = {
    ctx,
    typertRemote: null,
    listWebLinks() { return { ok: true, links: current } },
  }
  service.typertRemote = { service, serviceKey: SERVICE, namespace: SERVICE }
  const disposeProvide = ctx.provide(SERVICE, service)

  const register = (typert) => {
    if (!typert || typeof typert.register !== 'function') return
    try {
      const dispose = typert.register(TYPERT_SPEC)
      return typeof dispose === 'function' ? dispose : () => {}
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (!message.includes('already registered')) ctx.logger?.warn?.(`${SELF}: typert register failed: ${message}`)
      return () => {}
    }
  }
  let disposeRemote = () => {}
  const existing = ctx.get('typert')
  if (existing) disposeRemote = register(existing)
  else ctx.inject(['typert'], (typertCtx) => { disposeRemote = register(typertCtx.typert) })

  const refresh = () => { current = scanLinks() }
  const timer = setInterval(refresh, 10000)
  try { ctx.on('plugin-manager/changed', refresh) } catch { /* ignore */ }
  ctx.effect(() => () => {
    clearInterval(timer)
    disposeRemote()
    disposeProvide()
  }, `${SELF}: disposers`)
}
