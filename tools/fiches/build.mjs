// node tools/fiches/build.mjs [niveau ou fichier relatif à Fiches de cours/_sources]
// Génère les PDF de « Fiches de cours » avec Chrome sans interface (CHROME=chemin pour un autre navigateur).
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { pathToFileURL, fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
const { root, readFiche, listFiches } = require('./rendu.cjs')

const here = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(root, 'Fiches de cours')
const chrome =
  process.env.CHROME ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].find(p => fs.existsSync(p))
if (!chrome) {
  console.error('Chrome introuvable : définis la variable CHROME.')
  process.exit(1)
}

// Fonts are inlined so that the temporary file:// pages need no other file.
const b64 = f => fs.readFileSync(f).toString('base64')
const katexDir = path.join(root, 'dist/engine/katex')
const katexCss = fs
  .readFileSync(path.join(katexDir, 'katex.min.css'), 'utf8')
  .replace(/,url\(fonts\/[^)]+\.(woff|ttf)\) format\("(woff|truetype)"\)/g, '')
  .replace(
    /url\(fonts\/([^)]+\.woff2)\)/g,
    (m, f) => 'url(data:font/woff2;base64,' + b64(path.join(katexDir, 'fonts', f)) + ')'
  )
const fonts =
  '@font-face{font-family:DM;src:url(data:font/ttf;base64,' +
  b64(path.join(root, 'dist/DMSans_400Regular.ttf')) +
  ')}' +
  '@font-face{font-family:DM;font-weight:600 900;src:url(data:font/ttf;base64,' +
  b64(path.join(root, 'dist/DMSans_700Bold.ttf')) +
  ')}'
const css = fonts + katexCss + fs.readFileSync(path.join(here, 'fiche.css'), 'utf8')
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const safe = s =>
  s
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

const files = listFiches(process.argv.slice(2))
const fiches = files.map(readFiche)
const broken = fiches.filter(f => f.errors.length)
for (const f of broken) console.log('✗ ' + f.rel + ' (ignorée)\n   ' + f.errors.join('\n   '))

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'amplio-fiches-'))
const proc = spawn(
  chrome,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    '--user-data-dir=' + path.join(tmp, 'profil'),
    '--no-first-run',
    '--disable-gpu',
    '--disable-extensions',
    'about:blank'
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] }
)
const wsUrl = await new Promise((resolve, reject) => {
  let buf = ''
  proc.stderr.on('data', d => {
    buf += d
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/)
    if (m) resolve(m[1])
  })
  proc.on('exit', () => reject(Error('Chrome s’est arrêté')))
  setTimeout(() => reject(Error('Chrome ne répond pas')), 20000)
})
const ws = new WebSocket(wsUrl)
await new Promise(r => (ws.onopen = r))
let id = 0
const pending = new Map(),
  waiters = []
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data)
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id)
    pending.delete(m.id)
    m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result)
  } else
    for (const w of waiters.slice())
      if (w.test(m)) {
        waiters.splice(waiters.indexOf(w), 1)
        w.resolve(m)
      }
}
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const n = ++id
    pending.set(n, { resolve, reject })
    ws.send(JSON.stringify({ id: n, method, params, sessionId }))
  })
const once = test => new Promise(resolve => waiters.push({ test, resolve }))

let made = 0
for (const f of fiches.filter(f => !f.errors.length)) {
  const label = f.conf.label
  const html =
    '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' +
    esc(f.title) +
    '</title><style>' +
    css +
    '</style></head><body><div class="niveau">' +
    esc(label) +
    '</div>' +
    f.body +
    '</body></html>'
  const page = path.join(tmp, 'p' + made + '.html')
  fs.writeFileSync(page, html)
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  await send('Page.enable', {}, sessionId)
  const loaded = once(m => m.method === 'Page.loadEventFired' && m.sessionId === sessionId)
  await send('Page.navigate', { url: pathToFileURL(page).href }, sessionId)
  await loaded
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>1)', awaitPromise: true }, sessionId)
  const footer =
    '<div style="font:7.5px sans-serif;color:#8a8f98;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>' +
    esc(label + ' · ' + f.title) +
    '</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
  const { data } = await send(
    'Page.printToPDF',
    {
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: footer
    },
    sessionId
  )
  await send('Target.closeTarget', { targetId })
  const num = (path.basename(f.file).match(/^(\d+)/) || [])[1]
  const dir = path.join(out, ...f.conf.dossier.split('/').filter(Boolean))
  fs.mkdirSync(dir, { recursive: true })
  const name = safe((num ? num + ' - ' : '') + f.title) + '.pdf'
  fs.writeFileSync(path.join(dir, name), Buffer.from(data, 'base64'))
  made++
  console.log('✓ ' + path.relative(out, path.join(dir, name)))
}
ws.close()
proc.kill()
setTimeout(() => {
  try {
    fs.rmSync(tmp, { recursive: true, force: true })
  } catch {}
}, 500)
console.log('\n' + made + ' PDF générés dans « Fiches de cours », ' + broken.length + ' fiche(s) en erreur')
process.exitCode = broken.length ? 1 : 0
