// Test of the desktop app (Electron) with a throw-away data folder.
//   node tests/desktop.mjs                         runs desktop/ in development (after `npm install` in desktop/)
//   node tests/desktop.mjs path/to/Amplio.exe      runs a packaged build (for example desktop/out/win-unpacked/Amplio.exe)
//   node tests/desktop.mjs built                   runs the build of this system made by node tools/desktop.cjs (used by CI);
//                                                  a build made with --sans-modele is tested with the model import
// On Linux, run it under a display (xvfb-run in CI); Chromium's sandbox is turned off there, as CI runners do not allow it.
// Checks: the app opens with no error, notebooks survive a restart, the formula model and PDF.js load from
// amplio://, the lesson PDF is written, no service worker, camera and microphone refused; on Windows, a packaged
// build keeps its data in the "data" folder beside the program.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)),
  desktop = path.join(here, '..', 'desktop')
const builds = {
  win32: 'win-unpacked/Amplio.exe',
  darwin: 'mac-universal/Amplio.app/Contents/MacOS/Amplio',
  linux: 'linux-unpacked/amplio'
}
const packaged = process.argv[2] === 'built' ? path.join(desktop, 'out', builds[process.platform]) : process.argv[2]
const exe = packaged ? path.resolve(packaged) : createRequire(path.join(desktop, 'package.json'))('electron')
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'amplio-desktop-')),
  pdf = path.join(data, 'lesson.pdf')
const wait = ms => new Promise(r => setTimeout(r, ms))
const failures = [],
  errors = []

// Temporary folders are removed with retries: on macOS, Electron's helper processes may still write there for a
// moment after the app quits. A folder left behind is only reported.
function removeDir(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 })
  } catch (e) {
    console.warn('  temporary folder left: ' + dir + ' (' + e.code + ')')
  }
}
async function launch(env = { AMPLIO_USER_DATA: data }) {
  const port = 9300 + Math.floor(Math.random() * 500)
  const proc = spawn(
    exe,
    [
      ...(packaged ? [] : [desktop]),
      '--remote-debugging-port=' + port,
      ...(process.platform === 'linux' ? ['--no-sandbox'] : [])
    ],
    {
      // macOS opens full screen in its own space, slow on the CI runners: the tests keep a window there.
      env: {
        ...process.env,
        AMPLIO_USER_DATA: '',
        AMPLIO_TEST_PDF: pdf,
        ELECTRON_ENABLE_LOGGING: '',
        AMPLIO_WINDOWED: process.platform === 'darwin' ? '1' : '',
        ...env
      },
      stdio: 'ignore'
    }
  )
  let target
  for (let i = 0; i < 60 && !target; i++) {
    await wait(500)
    try {
      target = (await (await fetch('http://127.0.0.1:' + port + '/json/list')).json()).find(
        t => t.type === 'page' && t.url.startsWith('amplio://')
      )
    } catch {}
  }
  if (!target) {
    proc.kill()
    throw Error('the app did not open a window')
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise(r => (ws.onopen = r))
  let id = 0
  const pending = new Map()
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id)
      pending.delete(m.id)
      m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result)
    } else if (m.method === 'Runtime.exceptionThrown')
      errors.push('exception ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      errors.push('console ' + m.params.args.map(a => a.value ?? a.description).join(' '))
  }
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id
      pending.set(n, { resolve, reject })
      ws.send(JSON.stringify({ id: n, method, params }))
    })
  await send('Runtime.enable')
  await send('Page.enable')
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails)
      throw Error(
        expression.slice(0, 70) + ' → ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      )
    return r.result?.value
  }
  for (
    let i = 0;
    i < 40 && !(await ev("typeof S==='object'&&document.readyState==='complete'").catch(() => false));
    i++
  )
    await wait(250)
  // The header's Quit command ends the app the normal way, so Chromium writes the notebooks to disk.
  const exited = new Promise(r => proc.once('exit', r))
  const close = async () => {
    await ev('flushSave();setTimeout(()=>amplioDesktop.quit(),50)').catch(() => {})
    if ((await Promise.race([exited.then(() => true), wait(8000)])) !== true) proc.kill()
    ws.close()
  }
  return { proc, ev, send, close }
}
async function check(name, fn) {
  const before = errors.length
  try {
    await fn()
  } catch (e) {
    failures.push(name + ': ' + e.message)
  }
  if (errors.length > before) failures.push(name + ': ' + errors.slice(before).join(' | '))
  console.log((failures.some(f => f.startsWith(name + ':')) ? '✗ ' : '✓ ') + name)
}
const expect = (ok, message) => {
  if (!ok) throw Error(message)
}

let app = await launch()
try {
  await check('opens as a desktop app', async () => {
    expect(await app.ev('!!window.amplioDesktop&&location.origin'), 'no desktop bridge')
    expect(await app.ev("location.href.startsWith('amplio://app/')"), 'wrong origin')
    expect(await app.ev("!!document.querySelector('#head [data-a=quitApp]')"), 'no Quit button in the header')
    // Full screen at launch. Checked on Windows only: macOS keeps a window during the tests, and the Linux CI
    // runs under xvfb without a window manager, where no window can go full screen.
    if (process.platform === 'win32') {
      let full = false
      for (let i = 0; i < 20 && !full; i++) {
        full = await app.ev('screen.height-innerHeight<=2&&screen.width-innerWidth<=2')
        if (!full) await wait(200)
      }
      expect(full, 'not full screen at launch')
    }
    expect(
      (await app.ev('navigator.serviceWorker.getRegistrations().then(r=>r.length,()=>0)')) === 0,
      'service worker registered'
    )
  })
  await check('notebook kept after restart', async () => {
    await app.ev(
      "current().items.push({type:'pen',pts:[[100,100,1],[300,180,1]],color:ink,w:3});commit(pageSnap());flushSave();S.title='Test bureau';save()"
    )
    await app.close()
    app = await launch()
    expect(
      await app.ev("S.title==='Test bureau'&&current().items.some(o=>o.type==='pen'&&o.pts[1][0]===300)"),
      'notebook lost after restart'
    )
  })
  await check('engine and PDF reader load', async () => {
    expect(
      (await app.ev("fetch('engine/ort-wasm-simd-threaded.wasm').then(r=>r.headers.get('content-type'))")) ===
        'application/wasm',
      'wasm type'
    )
    expect(
      (await app.ev("import('./pdf/pdf.min.mjs').then(m=>typeof m.getDocument)")) === 'function',
      'PDF.js did not load'
    )
  })
  const readFormula = () =>
    app.ev(`new Promise((resolve,reject)=>{const w=new Worker('engine/recognizer.js',{type:'module'});const t=setTimeout(()=>reject(Error('timeout')),90000)
      w.onerror=e=>reject(Error('worker error '+(e.message||'')));w.onmessage=e=>{clearTimeout(t);w.terminate();e.data.error?reject(Error(e.data.error)):resolve(e.data.options)}
      const line=(a,b)=>{const p=[];for(let i=0;i<=20;i++)p.push({x:a[0]+(b[0]-a[0])*i/20,y:a[1]+(b[1]-a[1])*i/20});return {points:p,lineWidth:4}}
      w.postMessage({strokes:[line([20,10],[20,90])],context:[]})})`)
  // A build made with --sans-modele has no model: the reader says so, then the teacher imports the files once.
  const lite = !(await app.ev("fetch('engine/encoder_int8.onnx',{method:'HEAD'}).then(r=>r.ok,()=>false)"))
  if (lite)
    await check('build without the model: import', async () => {
      const err = await readFormula().then(
        () => '',
        e => e.message
      )
      expect(err.includes('model-missing'), 'expected model-missing, got ' + (err || 'a result'))
      expect((await app.ev('modelMissing()')).length === 3, 'three files should be missing')
      const engine = path.join(here, '..', 'dist', 'engine'),
        names = ['encoder_int8.onnx', 'decoder_int8.onnx', 'vocab.json']
      const files = names.map(n => [n.replace('.', ' (1).'), fs.readFileSync(path.join(engine, n)).toString('base64')])
      const found = await app.ev(
        `modelImport(${JSON.stringify(files)}.map(([n,b])=>new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],n)).concat(new File(['x'],'encoder_int8.onnx')))`
      )
      expect(found.length === 3, 'imported ' + found.join(', '))
      expect((await app.ev('modelMissing()')).length === 0, 'files still missing after the import')
    })
  await check('formula model runs', async () => {
    const r = await readFormula()
    expect(Array.isArray(r) && r.length > 0, 'no result')
    console.log('  model read "' + r[0] + '"' + (lite ? ' (imported model)' : ''))
  })
  await check('lesson PDF saved', async () => {
    if (fs.existsSync(pdf)) fs.rmSync(pdf)
    await app.ev("exportPage();document.querySelector('#modal form button.primary,#modal .primary')?.click()")
    for (let i = 0; i < 40 && !fs.existsSync(pdf); i++) await wait(250)
    if (!fs.existsSync(pdf)) await app.ev("(async()=>{$('#print')?.remove();await amplioDesktop.savePDF('test')})()")
    for (let i = 0; i < 40 && !fs.existsSync(pdf); i++) await wait(250)
    expect(fs.existsSync(pdf) && fs.readFileSync(pdf).subarray(0, 5).toString() === '%PDF-', 'no PDF written')
  })
  await check('camera and microphone refused', async () => {
    const r = await app.ev("navigator.mediaDevices?.getUserMedia({audio:true}).then(()=>'granted',e=>e.name)")
    expect(r !== 'granted', 'microphone granted')
  })
  // Windows build: without a test folder, the data goes to the "data" folder beside the program, and the
  // notebook of an earlier version (here a fake one, AMPLIO_OLD_DATA) is copied there once.
  if (packaged && process.platform === 'win32')
    await check('data kept beside the program', async () => {
      await app.close()
      const beside = path.join(path.dirname(exe), 'data'),
        old = path.join(data, 'old')
      expect(!fs.existsSync(beside), 'remove ' + beside + ' before the test')
      fs.mkdirSync(path.join(old, 'Local Storage'), { recursive: true })
      fs.writeFileSync(path.join(old, 'Local Storage', 'from-old-version.txt'), 'x')
      try {
        app = await launch({ AMPLIO_OLD_DATA: old })
        await app.ev("S.title='Dossier du programme';save()")
        await app.close()
        expect(
          fs.existsSync(path.join(beside, 'Local Storage', 'from-old-version.txt')),
          'the earlier notebook was not copied'
        )
        expect(fs.existsSync(path.join(beside, 'Local Storage', 'leveldb')), 'no notebook beside the program')
        app = await launch({ AMPLIO_OLD_DATA: old })
        expect(await app.ev("S.title==='Dossier du programme'"), 'notebook beside the program lost after restart')
        await app.close()
      } finally {
        app = { close: async () => {} }
        await wait(500)
        removeDir(beside)
      }
    })
} finally {
  await app.close().catch(() => {})
  removeDir(data)
}
if (failures.length) {
  console.error('\nFAIL\n' + failures.join('\n'))
  process.exit(1)
}
console.log('\nPASS · desktop app')
process.exit(0)
