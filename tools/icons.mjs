// Renders the app icons from the logo tools/logo/amplio-logo.png (1024 px, rounded corners) with headless Chrome,
// no npm package needed. Full-bleed icons (maskable, Apple, desktop) get a background fitted to the logo's own gradient,
// so its rounded corners vanish under the system mask. Usage: node tools/icons.mjs (set CHROME=/path/to/chrome if needed)
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'icons')
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const logo = path.join(root, 'tools', 'logo', 'amplio-logo.png')
// [file, size, kind]: 'any' = the logo as is; 'bleed' = full square, logo at full size; 'safe' = full square, logo inside the maskable safe zone.
const targets = [
  [path.join(dir, 'favicon-32.png'), 32, 'any'],
  [path.join(dir, 'icon-192.png'), 192, 'any'],
  [path.join(dir, 'icon-512.png'), 512, 'any'],
  [path.join(dir, 'maskable-512.png'), 512, 'safe'],
  [path.join(dir, 'apple-touch-icon.png'), 180, 'bleed'],
  [path.join(root, 'desktop', 'build', 'icon.png'), 1024, 'any']
]
const render = `async (src, targets) => {
  const img = new Image(); img.src = src; await img.decode()
  const N = img.naturalWidth, base = document.createElement('canvas'); base.width = base.height = N
  const b = base.getContext('2d'); b.drawImage(img, 0, 0); const px = b.getImageData(0, 0, N, N).data
  // Least-squares plane per channel over the orange background pixels (not the white letter, not its black shadow).
  const A = [[0,0,0],[0,0,0],[0,0,0]], Y = [[0,0,0],[0,0,0],[0,0,0]]
  for (let y = 0; y < N; y += 4) for (let x = 0; x < N; x += 4) {
    const i = (y * N + x) * 4, r = px[i], g = px[i+1], bl = px[i+2]
    if (px[i+3] < 255 || r < 200 || g > 200 || bl > 140 || g < 40) continue
    const v = [1, x / N, y / N]
    for (let a = 0; a < 3; a++) { for (let c = 0; c < 3; c++) A[a][c] += v[a] * v[c]; Y[0][a] += v[a] * r; Y[1][a] += v[a] * g; Y[2][a] += v[a] * bl }
  }
  const solve = (M, y) => { const m = M.map((row, i) => [...row, y[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let k = i + 1; k < 3; k++) if (Math.abs(m[k][i]) > Math.abs(m[p][i])) p = k; [m[i], m[p]] = [m[p], m[i]]; for (let k = 0; k < 3; k++) if (k !== i) { const f = m[k][i] / m[i][i]; for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j] } } return m.map((row, i) => row[3] / row[i]) }
  const fit = Y.map(y => solve(A, y))
  // The logo's rounded edge, feathered away: full-bleed icons blend it into the fitted background.
  let d = 0; while (d < N / 2 && px[(d * N + d) * 4 + 3] < 128) d++
  const R = d / (1 - Math.SQRT1_2), inset = 26, soft = document.createElement('canvas'); soft.width = soft.height = N
  const sg = soft.getContext('2d'); sg.filter = 'blur(9px)'; sg.beginPath(); sg.roundRect(inset, inset, N - 2 * inset, N - 2 * inset, Math.max(0, R - inset)); sg.fill()
  sg.filter = 'none'; sg.globalCompositeOperation = 'source-in'; sg.drawImage(img, 0, 0)
  const out = []
  for (const [size, kind] of targets) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d')
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'
    const k = kind === 'safe' ? 0.84 : 1, off = size * (1 - k) / 2
    if (kind !== 'any') {
      const d = g.createImageData(size, size)
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const u = (x + .5 - off) / (size * k), v = (y + .5 - off) / (size * k), i = (y * size + x) * 4
        for (let ch = 0; ch < 3; ch++) d.data[i + ch] = fit[ch][0] + fit[ch][1] * u + fit[ch][2] * v
        d.data[i + 3] = 255
      }
      g.putImageData(d, 0, 0)
    }
    // Downscale in halving steps for a crisp small icon.
    let s = kind === 'any' ? base : soft
    while (s.width / 2 >= size * k) { const h = document.createElement('canvas'); h.width = h.height = s.width / 2; const hg = h.getContext('2d'); hg.imageSmoothingQuality = 'high'; hg.drawImage(s, 0, 0, h.width, h.height); s = h }
    g.drawImage(s, off, off, size * k, size * k)
    out.push(c.toDataURL('image/png'))
  }
  return out
}`

export function findChrome() {
  const list = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium'
  ]
  return list.find(p => p && fs.existsSync(p))
}

// Minimal DevTools Protocol client over Node's built-in WebSocket (Node 22+).
export async function openChrome(width = 1500, height = 950) {
  const chrome = findChrome()
  if (!chrome) throw Error('Chrome or Edge not found: set CHROME=/path/to/chrome')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'amplio-chrome-'))
  const proc = spawn(
    chrome,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      '--user-data-dir=' + path.join(tmp, 'p'),
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--window-size=' + width + ',' + height,
      'about:blank'
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  )
  const wsUrl = await new Promise((resolve, reject) => {
    let text = ''
    proc.stderr.on('data', d => {
      text += d
      const m = text.match(/DevTools listening on (ws:\/\/\S+)/)
      if (m) resolve(m[1])
    })
    setTimeout(() => reject(Error('Chrome did not start')), 20000)
  })
  const ws = new WebSocket(wsUrl)
  await new Promise(r => (ws.onopen = r))
  let id = 0
  const pending = new Map(),
    listeners = []
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result)
    } else for (const f of listeners) f(m)
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const n = ++id
      pending.set(n, { resolve, reject })
      ws.send(JSON.stringify({ id: n, method, params, sessionId }))
    })
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const page = (method, params) => send(method, params, sessionId)
  const close = () => {
    try {
      ws.close()
    } catch {}
    proc.kill()
    setTimeout(() => fs.rmSync(tmp, { recursive: true, force: true }), 500)
  }
  return { page, send, on: f => listeners.push(f), close }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const c = await openChrome(600, 600)
  try {
    const src = 'data:image/png;base64,' + fs.readFileSync(logo).toString('base64')
    const { result, exceptionDetails } = await c.page('Runtime.evaluate', {
      expression: '(' + render + ')(' + JSON.stringify(src) + ',' + JSON.stringify(targets.map(t => t.slice(1))) + ')',
      awaitPromise: true,
      returnByValue: true
    })
    if (exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text)
    targets.forEach(([file], i) => {
      fs.writeFileSync(file, Buffer.from(result.value[i].split(',')[1], 'base64'))
      console.log(path.relative(root, file))
    })
  } finally {
    c.close()
  }
}
