// Browser test of Amplio in headless Chrome or Edge, with its own static server (no Python, no npm).
//   node tests/smoke.mjs [--shots dir]
// Checks: no console error, both themes and languages, drawing + undo + save, dialogs, installability (manifest,
// service worker), offline start, full backup round trip, and a fluidity budget for strokes on a busy page.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { openChrome } from '../tools/icons.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const shotsAt = process.argv.indexOf('--shots'),
  shots = shotsAt > 0 ? process.argv[shotsAt + 1] : null
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2'
}
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'))
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404)
    res.end()
    return
  }
  res.writeHead(200, {
    'Content-Type': types[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  })
  fs.createReadStream(file).pipe(res)
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const url = 'http://127.0.0.1:' + server.address().port + '/'

const c = await openChrome()
const errors = [],
  failures = []
c.on(m => {
  if (m.method === 'Runtime.exceptionThrown')
    errors.push('exception ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
    errors.push('console ' + m.params.args.map(a => a.value ?? a.description).join(' '))
  else if (
    m.method === 'Log.entryAdded' &&
    m.params.entry.level === 'error' &&
    !/favicon/.test(m.params.entry.url || '')
  )
    errors.push('log ' + m.params.entry.text + ' ' + (m.params.entry.url || ''))
})
const p = c.page,
  wait = ms => new Promise(r => setTimeout(r, ms))
await p('Page.enable')
await p('Runtime.enable')
await p('Log.enable')
await p('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false })
const ev = async expression => {
  const r = await p('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails)
    throw Error(
      expression.slice(0, 80) + ' → ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)
    )
  return r.result?.value
}
const load = async (u = url) => {
  await p('Page.navigate', { url: u })
  await wait(1800)
}
const shot = async name => {
  if (!shots) return
  fs.mkdirSync(shots, { recursive: true })
  const { data } = await p('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(shots, name + '.png'), Buffer.from(data, 'base64'))
}
const mouse = (type, x, y, buttons = 1) =>
  p('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button: type === 'mouseMoved' && !buttons ? 'none' : 'left',
    buttons,
    clickCount: 1
  })
async function stroke(points) {
  await mouse('mousePressed', ...points[0])
  for (const q of points) await mouse('mouseMoved', ...q)
  await mouse('mouseReleased', ...points.at(-1), 0)
}
async function check(name, fn) {
  const before = errors.length
  try {
    await fn()
  } catch (e) {
    failures.push(name + ': ' + e.message)
  }
  await wait(250)
  if (errors.length > before) failures.push(name + ': ' + errors.slice(before).join(' | '))
  console.log((failures.some(f => f.startsWith(name + ':')) ? '✗ ' : '✓ ') + name)
  await shot(name.replace(/\W+/g, '-'))
}
const expect = (ok, message) => {
  if (!ok) throw Error(message)
}

try {
  await load(url + '#tutor/demo')
  await check('start', async () => expect(await ev('typeof S==="object"&&S.pages.length>0'), 'no lesson state'))
  await check('draw, undo, save', async () => {
    await ev("action('tool-pen');current().items.length=0;paint()")
    const pts = []
    for (let i = 0; i <= 40; i++) pts.push([420 + i * 9, 420 + 30 * Math.sin(i / 6)])
    await stroke(pts)
    expect(await ev("current().items.at(-1)?.type==='pen'"), 'stroke not stored')
    await ev('flushSave()')
    expect((await ev('JSON.parse(localStorage.getItem(KEY)).pages[S.page].items.length')) === 1, 'stroke not saved')
    await ev("action('undo')")
    expect((await ev('current().items.length')) === 0, 'undo failed')
  })
  await check('themes and languages', async () => {
    for (const a of ['toggleTheme', 'toggleTheme']) await ev(`action('${a}')`)
    await ev('fr=!fr;all();fr=!fr;all()')
    // The example profile says it is one, in both languages, without changing the stored alias.
    expect(
      await ev(
        "(()=>{const a=label(),r=[fr,label()];fr=!fr;r.push(label());fr=!fr;return person().label==='Léa'&&/^Léa \\((Exemple|Example)\\)$/.test(a)&&r[1]!==r[2]})()"
      ),
      'example profile label'
    )
  })
  await check('dialogs', async () => {
    for (const a of ['about', 'privacy', 'setup', 'plan', 'roster']) {
      await ev(`action('${a}')`)
      await wait(150)
      await ev('modal.open&&modal.close()')
    }
    await ev("action('privacy')")
    await wait(300)
    expect(await ev('!!document.querySelector(\'#dataPanel [data-a="app:backup"]\')'), 'backup buttons missing')
    await ev('modal.close()')
  })
  await check('select tool, inks and size', async () => {
    // Board point → page point: the room sits under the header, the sheet at (ox, oy) with the board scale.
    const at = await ev('(()=>{const b=room.getBoundingClientRect();return [b.left+ox,b.top+oy,scale]})()'),
      P = (x, y) => [at[0] + x * at[2], at[1] + y * at[2]]
    await ev("action('tool-pen');current().items.length=0;undo=[];paint()")
    await stroke([P(100, 100), P(130, 110), P(160, 100)])
    await stroke([P(165, 100), P(190, 112)])
    await stroke([P(400, 300), P(450, 320)])
    expect((await ev('current().items.length')) === 3, 'three strokes expected')
    await ev("action('tool-select')")
    expect(await ev("canvas.style.cursor==='default'"), 'select cursor')
    await stroke([P(80, 80), P(150, 120), P(210, 130)])
    expect((await ev('selection?.items.length')) === 2, 'the box should hold the two left strokes')
    expect(await ev('!!document.querySelector(\'#selBar [data-a="sel:color:1"]\')'), 'selection bar missing')
    await ev('document.querySelector(\'#selBar [data-a="sel:color:1"]\').click()')
    expect((await ev('current().items.filter(o=>o.color===red).length')) === 2, 'recolour')
    const w0 = await ev('current().items[0].w')
    await ev("action('thick')")
    expect(
      (await ev('current().items[0].w')) > w0 && (await ev('current().items[2].w')) === w0,
      'D enlarges only the selection'
    )
    await ev("action('undo');action('undo')")
    expect(await ev('current().items.every(o=>o.color!==red)'), 'undo')
    // Tap on a stroke selects it alone; long press selects the touching strokes (a word).
    await mouse('mousePressed', ...P(425, 310))
    await mouse('mouseReleased', ...P(425, 310), 0)
    expect((await ev('selection?.items.length')) === 1, 'tap selects one stroke')
    await ev('clearSelection()')
    await mouse('mousePressed', ...P(130, 110))
    await wait(650)
    await mouse('mouseReleased', ...P(130, 110), 0)
    expect((await ev('selection?.items.length')) === 2, 'long press selects the word')
    await ev("action('deleteSelection')")
    expect((await ev('current().items.length')) === 1 && !(await ev("!!document.querySelector('#selBar')")), 'delete')
  })
  await check('shapes and text on the board', async () => {
    const at = await ev('(()=>{const b=room.getBoundingClientRect();return [b.left+ox,b.top+oy,scale]})()'),
      P = (x, y) => [at[0] + x * at[2], at[1] + y * at[2]]
    await ev("tool='rtri';controls();layout();current().items.length=0;undo=[];paint()")
    await stroke([P(200, 200), P(260, 260), P(320, 330)])
    const tri = await ev('JSON.stringify(current().items.at(-1))').then(JSON.parse)
    expect(tri?.type === 'rtri' && tri.pts.length === 2, 'right triangle drawn')
    // A tap with the shape tool on the shape selects it: thickness and line style, no size.
    await mouse('mousePressed', ...P(200, 265))
    await mouse('mouseReleased', ...P(200, 265), 0)
    expect(
      await ev(
        'selection?.items.length===1&&!!document.querySelector(\'#selBar [data-a="sel:dash:dash"]\')&&!document.querySelector(\'#selBar [data-a="sel:bigger"]\')&&current().items.length===1'
      ),
      'tap on a shape selects it'
    )
    const w0 = await ev('current().items[0].w')
    await ev(
      'document.querySelector(\'#selBar [data-a="sel:thick"]\').click();document.querySelector(\'#selBar [data-a="sel:dash:dot"]\').click()'
    )
    expect(
      (await ev("current().items[0].dash==='dot'")) && (await ev('current().items[0].w')) > w0,
      'thicker dotted line'
    )
    await shot('shape-options')
    await ev("clearSelection();tool='tri';controls();layout()")
    await stroke([P(500, 200), P(560, 300)])
    expect(await ev("current().items.at(-1).type==='tri'&&hits([530,200],current().items.at(-1),3)"), 'triangle apex')
    // Text: typed in place, with its bar below; Enter puts it down, a tap on it reopens it.
    await ev("action('tool-text')")
    await mouse('mousePressed', ...P(150, 450))
    await mouse('mouseReleased', ...P(150, 450), 0)
    expect(
      await ev(
        "!!document.querySelector('#textEdit')&&!!document.querySelector('#textBar [data-a=\"txt:font:hand\"]')&&document.activeElement.id==='textEdit'"
      ),
      'text box opens on the board'
    )
    await ev(
      "(()=>{const t=document.querySelector('#textEdit');t.value='Aire = a';t.oninput();textAction('txt:sym:²');textAction('txt:font:serif');textAction('txt:bold')})()"
    )
    const bar = await ev(
      "(()=>{const t=document.querySelector('#textEdit').getBoundingClientRect(),b=document.querySelector('#textBar').getBoundingClientRect();return b.top>=t.bottom||JSON.stringify([t.top,t.bottom,b.top,b.bottom,room.clientHeight])})()"
    )
    expect(bar === true, 'the bar sits below the text ' + bar)
    await shot('text-typing')
    await p('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    const t = await ev('JSON.stringify(current().items.at(-1))').then(JSON.parse)
    expect(
      t.type === 'text' &&
        t.text === 'Aire = a²' &&
        t.font === 'serif' &&
        t.bold === false &&
        !(await ev("!!document.querySelector('#textEdit')")),
      'text put down, got ' + JSON.stringify(t)
    )
    await mouse('mousePressed', ...P(160, 450))
    await mouse('mouseReleased', ...P(160, 450), 0)
    expect(await ev("document.querySelector('#textEdit')?.value==='Aire = a²'"), 'tap reopens the text')
    await p('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    expect(
      await ev("!document.querySelector('#textEdit')&&current().items.at(-1).text==='Aire = a²'"),
      'Esc keeps the text'
    )
    await ev("action('tool-pen');current().items.length=0;undo=[];paint()")
  })
  await check('grapher: models, eraser, options', async () => {
    await ev('confirm=()=>true;geoState=geoBlank();geoOpen()')
    await ev("geoAction('models')")
    expect(await ev("document.querySelectorAll('#geoModels button').length>=6"), 'models list')
    await ev('document.querySelector(\'#geoModels [data-g="model:pyth"]\').click()')
    const area = n =>
      ev(
        "(()=>{const r=geoResolve(geoState.objs),g=geoState.objs.find(o=>o.name==='" +
          n +
          "');return +geoValue(g,r).match(/[\\d.,]+/)[0].replace(',','.')})()"
      )
    const sq = await ev("en('square_','carre_')")
    expect(
      (await area(sq + 'c')) === 25 && (await area(sq + 'a')) === 16 && (await area(sq + 'b')) === 9,
      'Pythagoras 3-4-5'
    )
    await ev("geoState.objs.find(o=>o.name==='a').v=5;geoCtl.draw()")
    expect((await area(sq + 'c')) === 34, 'the squares follow the sliders')
    expect(
      await ev("!!document.querySelector('.geoNote')&&geoState.objs.find(o=>o.name==='ABC').color===geoCurve"),
      'explanation and orange'
    )
    await shot('grapher-model')
    // Right click (pen side button) erases the object under it; the middle click moves the view.
    const view = await ev(
      "(()=>{const r=document.querySelector('#geoCanvas').getBoundingClientRect(),[x,y]=geoCtl.toPx([0,1.5]);return [r.left+x,r.top+y]})()"
    )
    const n0 = await ev('geoState.objs.length')
    await p('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: view[0],
      y: view[1],
      button: 'right',
      buttons: 2,
      clickCount: 1
    })
    await p('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: view[0],
      y: view[1],
      button: 'right',
      buttons: 0,
      clickCount: 1
    })
    expect((await ev('geoState.objs.length')) < n0, 'right click erases')
    const cx = await ev('geoState.view.cx')
    await p('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: view[0] + 200,
      y: view[1],
      button: 'middle',
      buttons: 4,
      clickCount: 1
    })
    await p('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: view[0] + 260,
      y: view[1],
      button: 'middle',
      buttons: 4
    })
    await p('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: view[0] + 260,
      y: view[1],
      button: 'middle',
      buttons: 0,
      clickCount: 1
    })
    expect((await ev('geoState.view.cx')) < cx, 'middle click pans')
    // Long press on a point: its options.
    const B = await ev(
      "(()=>{const r=document.querySelector('#geoCanvas').getBoundingClientRect(),[x,y]=geoCtl.toPx(geoResolve(geoState.objs).pts.get('B'));return [r.left+x,r.top+y]})()"
    )
    await mouse('mousePressed', ...B)
    await wait(700)
    await mouse('mouseReleased', ...B, 0)
    expect(await ev('!!document.querySelector(\'.geoMenu [data-g="w:B:+"]\')'), 'long press opens the options')
    await ev(
      'document.querySelector(\'.geoMenu [data-g="w:B:+"]\').click();document.querySelector(\'.geoMenu [data-g^="col:B:"]\').click()'
    )
    expect(await ev("geoState.objs.find(o=>o.name==='B').w>2"), 'bigger point')
    await shot('grapher-options')
    // Every model builds, without error and with all its objects.
    const bad = await ev(
      "(()=>{const out=[];for(const t of geoTemplates()){geoTemplate(t.id,true);const e=document.querySelector('#geoErr').textContent;if(e||geoState.objs.length<t.objs.length)out.push(t.id+': '+(e||geoState.objs.length))}return out.join(' | ')})()"
    )
    expect(!bad, 'models: ' + bad)
    // Riemann sums frame the integral; the unit circle: dragging M turns t.
    await ev("geoTemplate('riemann',true)")
    expect(
      await ev(
        "(()=>{const r=geoResolve(geoState.objs),S=geoSumOf(geoState.objs.find(o=>o.name==='S'),r).v,s=geoSumOf(geoState.objs.find(o=>o.name==='s'),r).v;return s<10.4&&10.4<S})()"
      ),
      'lower sum ≤ I ≤ upper sum'
    )
    await shot('grapher-riemann')
    await ev("geoTemplate('trig',true)")
    const M = await ev(
      "(()=>{const r=document.querySelector('#geoCanvas').getBoundingClientRect(),[x,y]=geoCtl.toPx(geoResolve(geoState.objs).pts.get('M')),[u,v]=geoCtl.toPx([0,1]);return [r.left+x,r.top+y,r.left+u,r.top+v]})()"
    )
    await mouse('mousePressed', M[0], M[1])
    for (let i = 1; i <= 8; i++)
      await mouse('mouseMoved', M[0] + ((M[2] - M[0]) * i) / 8, M[1] + ((M[3] - M[1]) * i) / 8)
    await mouse('mouseReleased', M[2], M[3], 0)
    expect(
      Math.abs((await ev("geoState.objs.find(o=>o.name==='t').v")) - Math.PI / 2) < 0.05,
      'M dragged to the top gives t = π/2'
    )
    await shot('grapher-trig')
    // Calculator tab.
    await ev(
      "geoAction('pane:calc');const i=document.querySelector('#calcInput');i.value='sqrt(2)*sqrt(2)+1/3';calcRun();calcDeg=true;i.value='cos(60)';calcRun();calcDeg=false;i.value='ans*4';calcRun()"
    )
    const calc = await ev("calcLog.slice(-3).map(r=>+r.v.toFixed(9)).join(' ')")
    expect(calc === '2.333333333 0.5 2', 'calculator: ' + calc)
    expect(
      await ev(
        "document.querySelectorAll('#calcLog .calcRow').length>=3&&!document.querySelector('[data-pane=alg]').hidden===false"
      ),
      'calculator tab'
    )
    await shot('grapher-calc')
    await ev("calcLog=[];geoAction('pane:alg');modal.close()")
  })
  await check('highlighter', async () => {
    const at = await ev('(()=>{const b=room.getBoundingClientRect();return [b.left+ox,b.top+oy,scale]})()'),
      P = (x, y) => [at[0] + x * at[2], at[1] + y * at[2]]
    await ev("action('tool-marker');current().items.length=0;paint()")
    const pts = []
    for (let i = 0; i <= 30; i++) pts.push(P(150 + i * 8, 300 + Math.sin(i) * 1.2))
    await stroke(pts)
    const o = await ev('JSON.stringify(current().items.at(-1))').then(JSON.parse)
    expect(
      o.type === 'marker' && o.color === (await ev('markerHue')) && o.pts.length === 2 && o.pts[0][1] === o.pts[1][1],
      'a nearly straight highlight should become one level band'
    )
    await ev("action('tool-pen');current().items.length=0;paint()")
  })
  await check('pen buttons and highlighter size', async () => {
    const at = await ev('(()=>{const b=room.getBoundingClientRect();return [b.left+ox,b.top+oy,scale]})()'),
      P = (x, y) => [at[0] + x * at[2], at[1] + y * at[2]]
    await ev("action('tool-pen');current().items.length=0;undo=[];paint()")
    const btn = (type, [x, y], button, buttons) =>
      p('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount: 1 })
    // Barrel button (right click): the stroke eraser takes the whole stroke it crosses, and adds nothing.
    await ev("current().items.push({type:'pen',color:ink,w:3,pts:[[160,205,1],[280,205,1]]});paint()")
    await btn('mousePressed', P(220, 180), 'right', 2)
    await btn('mouseMoved', P(222, 205), 'right', 2)
    await btn('mouseMoved', P(224, 230), 'right', 2)
    await btn('mouseReleased', P(224, 230), 'right', 0)
    expect(
      (await ev('current().items.length')) === 0,
      'right click should erase the whole stroke, left ' + (await ev('JSON.stringify(current().items)')).slice(0, 80)
    )
    // Middle click: moves the board.
    const tx0 = await ev('tx'),
      n0 = await ev('current().items.length')
    await btn('mousePressed', P(300, 300), 'middle', 4)
    await btn('mouseMoved', P(360, 330), 'middle', 4)
    await btn('mouseReleased', P(360, 330), 'middle', 0)
    expect(
      (await ev('tx')) !== tx0 && (await ev('current().items.length')) === n0,
      'middle click should move the board'
    )
    await ev("action('fit');current().items.length=0;paint()")
    // Highlighter over handwriting: as tall as the line of writing, centred on it.
    await ev(
      "markerAuto=true;for(let i=0;i<8;i++)current().items.push({type:'pen',color:ink,w:3,pts:[[100+i*30,300],[110+i*30,330],[120+i*30,305]]});paint();action('tool-marker')"
    )
    const pts = []
    for (let i = 0; i <= 30; i++) pts.push(P(110 + i * 7, 322))
    await stroke(pts)
    const m = await ev('JSON.stringify(current().items.at(-1))').then(JSON.parse)
    expect(
      m.type === 'marker' && m.w >= 28 && m.w <= 44 && Math.abs(m.pts[0][1] - 316.5) < 4,
      'highlighter should follow the writing, got w=' + m.w + ' y=' + m.pts[0][1]
    )
    await ev("action('tool-pen');current().items.length=0;undo=[];paint()")
  })
  await check('eraser menu', async () => {
    await ev("showTools(document.querySelector('[data-a=\"tool-erase\"]'),'erase')")
    expect(
      await ev(
        "!!document.querySelector('#fly #rubSize')&&!!document.querySelector('#fly #rubStroke')&&!!document.querySelector('#fly .rubHead svg')&&radius===RUB_MIN"
      ),
      'eraser menu: picture, whole stroke box, size slider, smallest by default'
    )
    await ev(
      "(()=>{const r=document.querySelector('#rubSize');r.value=20;r.oninput({target:r});const c=document.querySelector('#rubStroke');c.checked=false;c.onchange({target:c})})()"
    )
    expect(await ev("radius===20&&mode==='area'&&tool==='erase'"), 'slider and box set the eraser')
    await shot('eraser-fly')
    await ev(
      "(()=>{const c=document.querySelector('#rubStroke');c.checked=true;c.onchange({target:c});radius=RUB_MIN;savePen();closeTools();action('tool-pen')})()"
    )
  })
  await check('exercise tools, course and pin', async () => {
    await ev(
      "(async()=>{await loadBank();current().items.length=0;const e=bank.find(e=>e.lv==='maths-expertes'&&e.n===1);const o=exerciseNote(e);o.pts=[[100,80],[500,80+o.pts[1][1]*400/o.pts[1][0]]];current().items.push(o);paint()})()"
    )
    const h0 = await ev('current().items[0].pts[1][1]')
    await ev("noteAction('note:hint:0')")
    const o = await ev('JSON.stringify(current().items[0])').then(JSON.parse)
    expect(
      o.show?.h && o.hints.length >= 2 && o.pts[1][1] === h0 && o.tip?.w > 0,
      'tools should open beside the note, which keeps its size'
    )
    expect(
      await ev("document.querySelectorAll('#pins .tipNote li').length===current().items[0].hints.length"),
      'tools card'
    )
    const tipLeft = await ev("document.querySelector('.tipNote').style.left")
    await ev('tx+=40;layout()')
    expect((await ev("document.querySelector('.tipNote').style.left")) === tipLeft, 'the tools card stays on screen')
    await ev('tx-=40;layout()')
    await ev("noteAction('note:sol:0')")
    expect(
      await ev('current().items[0].show.s===true&&current().items[0].pts[1][1]>' + o.pts[1][1]),
      'solution should show'
    )
    await shot('note-tools-solution')
    // A tap on a course link opens the course, without drawing a dot.
    const at = await ev(
      "(()=>{const r=document.querySelector('.tipNote .tipLink').getBoundingClientRect();return [r.left+8,r.top+r.height/2]})()"
    )
    await mouse('mousePressed', ...at)
    await mouse('mouseReleased', ...at, 0)
    for (let i = 0; i < 20 && !(await ev("modal.open&&!!modal.querySelector('.coursePart.target')")); i++)
      await wait(150)
    expect(
      await ev(
        "modal.open&&modal.classList.contains('courseModal')&&!!modal.querySelector('.coursePart.target .katex')"
      ),
      'the course part should open with its maths'
    )
    expect((await ev('current().items.length')) === 1, 'the tap should not draw')
    await shot('course-part')
    await ev('modal.close()')
    // Held note bar, then pin: the card stays on screen when the board moves, and unpins where it shows.
    await ev('noteMenu=current().items[0];paint()')
    expect(await ev("document.querySelectorAll('#noteBar button').length===4"), 'note bar')
    await ev("noteAction('note:pin:0')")
    expect(
      await ev(
        "!!current().items[0].pin&&document.querySelectorAll('#pins .pinNote').length===1&&!document.querySelector('#noteBar')"
      ),
      'pinned card'
    )
    const left = await ev("document.querySelector('.pinNote').style.left")
    await shot('note-pinned')
    await ev('tx+=150;ty+=90;layout()')
    expect(
      (await ev("document.querySelector('.pinNote').style.left")) === left,
      'a pinned card should not move with the board'
    )
    expect((await ev('itemAt([300,120])')) === null, 'a pinned note is off the board')
    expect(
      await ev(
        "(()=>{action('tool-laser');const r=document.querySelector('.pinNote canvas').getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);action('tool-pen');return hit?.id==='canvas'})()"
      ),
      'the laser should point through a pinned card'
    )
    // The pen writes on the pinned card: the stroke belongs to the note, nothing lands on the board beneath.
    const card = await ev(
      "(()=>{const r=document.querySelector('.pinNote').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"
    )
    const on = []
    for (let i = 0; i <= 12; i++)
      on.push([card[0] + card[2] * 0.25 + i * 10, card[1] + card[3] * 0.6 + 6 * Math.sin(i)])
    await stroke(on)
    expect(
      await ev('current().items.length===1&&current().items[0].ink?.length===1'),
      'the stroke should go on the pinned card'
    )
    await shot('note-pinned-written')
    // Two drags of the handle in a row: the second starts where the first left the card.
    const x0 = await ev('current().items[0].pin.x')
    for (let k = 0; k < 2; k++) {
      const hd = await ev(
        "(()=>{const r=document.querySelector('.pinMove').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"
      )
      await mouse('mousePressed', ...hd)
      for (let i = 1; i <= 5; i++) await mouse('mouseMoved', hd[0] + i * 8, hd[1])
      await mouse('mouseReleased', hd[0] + 40, hd[1], 0)
    }
    expect(Math.abs((await ev('current().items[0].pin.x')) - x0 - 80) <= 2, 'two drags should move the card twice')
    await ev("noteAction('note:pin:0')")
    expect(
      await ev("!current().items[0].pin&&!document.querySelector('#pins .pinNote')&&current().items[0].ink.length===1"),
      'unpin keeps the writing'
    )
    await ev("action('fit');current().items.length=0;undo=[];paint()")
  })
  await check('light pen keeps one line', async () => {
    const at = await ev('(()=>{const b=room.getBoundingClientRect();return [b.left+ox,b.top+oy,scale]})()'),
      P = (x, y) => [at[0] + x * at[2], at[1] + y * at[2]]
    await ev("action('tool-pen');current().items.length=0;undo=[];paint()")
    const pen = (type, [x, y], force) =>
      p('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: type === 'mouseMoved' ? 'none' : 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1,
        pointerType: 'pen',
        force
      })
    for (let k = 0; k < 4; k++) {
      await pen('mousePressed', P(100 + k * 20, 200), 0.1)
      await pen('mouseMoved', P(110 + k * 20, 201), 0.1)
      await pen('mouseMoved', P(118 + k * 20, 200), 0.1)
      await pen('mouseReleased', P(119 + k * 20, 200), 0)
    }
    expect(
      (await ev('current().items.length')) === 1 && (await ev('undo.length')) === 1,
      'light broken contacts should make one stroke, got ' + (await ev('current().items.length'))
    )
    await wait(250)
    await pen('mousePressed', P(300, 200), 0.1)
    await pen('mouseMoved', P(320, 200), 0.1)
    await pen('mouseReleased', P(320, 200), 0)
    expect((await ev('current().items.length')) === 2, 'a later stroke stays separate')
  })
  await check('split a merged graph', async () => {
    await ev(
      "(()=>{current().items.length=0;const a={type:'graph',objs:[{kind:'fn',name:'f',src:'x^2'}],xr:[-5,5],yc:0,pts:[[100,100],[400,340]],color:ink,w:0},b={type:'graph',objs:[{kind:'fn',name:'f',src:'2x'}],xr:[-5,5],yc:0,pts:[[0,0],[300,240]],color:ink,w:0};graphMerge(a,b);current().items.push(a);paint();startPlacing(a,false)})()"
    )
    expect(await ev("document.querySelector('#splitBtn')?.textContent.includes('2')"), 'split button missing')
    await ev("document.querySelector('#splitBtn').click()")
    expect(
      await ev(
        "current().items.length===2&&current().items.every(o=>o.objs.length===1)&&!placing&&!document.querySelector('#splitBtn')"
      ),
      'split'
    )
    await ev("action('undo')")
    expect(await ev('current().items.length===1&&current().items[0].objs.length===2'), 'undo split')
    await ev('current().items.length=0;paint()')
  })
  await check('formula model missing: import', async () => {
    // A copy without the model offers the import; files are recognised by SHA-256, whatever their name.
    await ev(`(()=>{window._Worker=Worker;window.Worker=class{postMessage(){setTimeout(()=>this.onmessage({data:{error:'model-missing'}}),10)}terminate(){}}
      mathEditor('', 'test', [[[10,10],[10,60]]], [])})()`)
    await wait(200)
    await shot('model-missing')
    const ui = await ev(
      "!!document.querySelector('#modelState [data-a=modelImport]')&&!!document.querySelector('#modelState a[href^=\"https://github.com/kimseungdae/ink-on/\"]')"
    )
    await ev('window.Worker=window._Worker;modal.close()')
    expect(ui, 'no import button when the model is missing')
    // vocab.json is fetched only when present (CI runs without the model): a 404 would show in the console.
    const vocab = fs.existsSync(path.join(root, 'engine', 'vocab.json'))
    const found =
      await ev(`(async()=>{const extra=${vocab}?[new File([await (await fetch('engine/vocab.json')).blob()],'vocab (2).json')]:[]
      return modelImport([new File(['not a model'],'encoder_int8.onnx'),...extra]).then(f=>f.join()+'|'+extra.length)})()`)
    const [names, served] = found.split('|')
    expect(names === (served === '1' ? 'vocab.json' : ''), 'import recognised ' + (names || 'nothing'))
  })
  await check('pen defaults: stroke eraser on the barrel, width 2, dark blue', async () => {
    // Settings saved before: the small square eraser and width 3 become the new defaults once; later choices stay.
    await ev(
      "writeLocal(prefKey(),{...readLocal(prefKey(),{}),stylus:2,widths:undefined,barrelAct:'rubSmall',width:3});loadPen()"
    )
    expect(await ev("barrelAct==='rubStroke'&&width===2"), 'old defaults should move to the new ones')
    await ev(
      "writeLocal(prefKey(),{...readLocal(prefKey(),{}),stylus:3,widths:2,barrelAct:'rubSmall',width:3});loadPen()"
    )
    expect(await ev("barrelAct==='rubSmall'&&width===3"), 'a choice made since should stay')
    await ev("barrelAct='rubStroke';width=2;savePen();loadPen()")
    expect(await ev("colors[3]==='#1f4fbf'&&shade(colors[3])===(isNight()?blue:colors[3])"), 'blue ink')
  })
  await check('handwriting pad: grapher and text', async () => {
    // A stub model reads the strokes. A pen tap on the grapher input opens the pad; a reading adds the function.
    await ev(`(()=>{window._Worker=Worker;window.inkOptions=['f(x)=x^{2}+1','f(x)=x^{2}+7']
      window.Worker=class{postMessage(){setTimeout(()=>this.onmessage({data:{options:window.inkOptions}}),10)}terminate(){}}
      geoState=geoBlank();geoOpen()})()`)
    await wait(150)
    const pen = (type, [x, y]) =>
      p('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1,
        pointerType: 'pen'
      })
    const box = sel =>
      ev(
        `(()=>{const b=document.querySelector('${sel}').getBoundingClientRect();return [b.left,b.top,b.width,b.height]})()`
      )
    const field = await box('#geoInput')
    await pen('mousePressed', [field[0] + 20, field[1] + field[3] / 2])
    await pen('mouseReleased', [field[0] + 20, field[1] + field[3] / 2])
    await wait(100)
    expect(await ev("!!document.querySelector('.geoShell .inkPad canvas')"), 'no pad after a pen tap on the input')
    const write = async () => {
      const c = await box('.inkPad canvas')
      await stroke([
        [c[0] + 30, c[1] + 30],
        [c[0] + 60, c[1] + 50],
        [c[0] + 90, c[1] + 30]
      ])
      for (let i = 0; i < 30 && !(await ev("!!document.querySelector('.inkPad .inkChoice')")); i++) await wait(100)
    }
    await write()
    expect(await ev("document.querySelectorAll('.inkPad .inkChoice').length===2"), 'two readings offered')
    await shot('ink-pad-grapher')
    await ev("document.querySelector('.inkPad .inkChoice').click()")
    expect(await ev("geoState.objs.some(o=>o.name==='f'&&o.src==='x^2+1')"), 'the reading should add the function')
    await ev('modal.close()')
    // A text started with the pen opens with the pad; letters read one by one come as a word, at the caret.
    await ev("inkOptions=['b o n j o u r'];textStart([300,300],true)")
    expect(
      await ev("!!document.querySelector('#room > .inkPad')&&textEditing.ta.inputMode==='none'"),
      'no pad for a pen text'
    )
    await write()
    await ev("document.querySelector('.inkPad .inkChoice').click()")
    expect(await ev("textEditing.o.text==='bonjour'"), 'the reading should go in the text')
    await ev('textCancel();window.Worker=window._Worker')
    expect(await ev("!document.querySelector('.inkPad')"), 'the pad should close with the text')
  })
  await check('pages, export and grapher axes', async () => {
    // Clearing keeps the page and its background; a page can be deleted.
    await ev(
      "action('add');current().paper='grid';current().items.push({type:'pen',pts:[[100,100,1],[200,140,1]],color:ink,w:3});paint()"
    )
    const n = await ev('S.pages.length')
    await ev("action('clear');modal.querySelector('form').requestSubmit()")
    expect(
      await ev("current().items.length===0&&current().paper==='grid'&&S.pages.length===" + n),
      'clear should keep the page'
    )
    await ev("action('delPage');modal.querySelector('form').requestSubmit()")
    expect((await ev('S.pages.length')) === n - 1, 'the page should be deleted')
    // Export window: dark paper with the lines, then the PNG preview.
    await ev("action('export')")
    expect(
      await ev("modal.querySelectorAll('[name=look]').length===2&&!!modal.querySelector('[name=paper]')"),
      'export options'
    )
    await ev(
      "modal.querySelector('[name=look][value=night]').click();modal.querySelector('form').dispatchEvent(new Event('change'))"
    )
    expect(await ev("exportPref.look==='night'&&readLocal(rootKey+'export',{}).look==='night'"), 'export choice kept')
    await ev("action('png')")
    for (let i = 0; i < 20 && !(await ev("!!modal.querySelector('.pngPreview')")); i++) await wait(150)
    expect(
      await ev(
        "(()=>{const g=lastPng.getContext('2d'),d=g.getImageData(4,4,1,1).data;return d[0]<40&&d[1]<40&&d[2]<40})()"
      ),
      'dark PNG'
    )
    await shot('export-png-dark')
    // Grapher opened in the same gesture that closes the export window: the late close event must not empty it.
    await ev(
      "modal.close();exportPref={look:'day',paper:true};writeLocal(rootKey+'export',exportPref);geoState=geoBlank();geoOpen()"
    )
    await wait(100)
    expect(await ev('!!geoCtl&&modal.open'), 'the grapher should stay ready after a window closes')
    // A model asks inside the window; a long press on the y-axis stretches it.
    await ev("geoTemplate('affine',true);geoTemplate('pyth')")
    expect(
      await ev("!!document.querySelector('.geoAsk')&&geoState.objs.some(o=>o.name==='f')"),
      'the model should ask first'
    )
    await ev('document.querySelector(\'.geoAsk [data-g="ask:yes"]\').click()')
    expect(
      await ev("!document.querySelector('.geoAsk')&&!geoState.objs.some(o=>o.name==='f')"),
      'confirming replaces the figure'
    )
    await ev('geoState.objs=[];geoState.view={cx:0,cy:0,unit:46};geoList();geoCtl.draw()')
    const g = await ev(
      "(()=>{const b=document.querySelector('#geoCanvas').getBoundingClientRect(),[x,y]=geoCtl.toPx([0,0]);return [b.left+Math.min(Math.max(x,0),b.width),b.top+Math.min(Math.max(y,0),b.height)-60]})()"
    )
    await mouse('mousePressed', ...g)
    await wait(600)
    for (let i = 1; i <= 8; i++) await mouse('mouseMoved', g[0], g[1] - i * 10)
    await mouse('mouseReleased', g[0], g[1] - 80, 0)
    expect(
      await ev('geoState.view.ry>1.3&&geoState.view.ry<2.4'),
      'the y-axis should stretch, ry = ' + (await ev('geoState.view.ry'))
    )
    await shot('grapher-axis-stretched')
    await ev('modal.close();S.pages.splice(S.page,1);gotoPage(0)')
  })
  await check('touch pinch and touchpad', async () => {
    await ev('changeZoom(0)')
    const t = (type, pts) =>
      p('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
    await t('touchStart', [
      [600, 450],
      [700, 450]
    ])
    for (let i = 1; i <= 10; i++)
      await t('touchMove', [
        [600 - i * 10, 450],
        [700 + i * 10, 450]
      ])
    await t('touchEnd', [])
    await wait(100)
    const z = await ev('zoom')
    expect(z > 2.7 && z < 3.3, 'pinch zoom ' + z + ' (fingers 100 → 300 px apart)')
    expect((await ev('current().items.length')) === 0, 'pinch drew a stroke')
    await ev('changeZoom(0)')
    await p('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 600, y: 450, deltaX: 0, deltaY: -30, modifiers: 2 })
    await wait(250)
    const zp = await ev('zoom')
    expect(zp > 1.08, 'touchpad pinch did not zoom (' + zp + ')')
    await ev('changeZoom(0)')
  })
  await check('installable', async () => {
    const m = await p('Page.getAppManifest')
    expect(!m.errors?.length, 'manifest errors: ' + JSON.stringify(m.errors))
    await ev('navigator.serviceWorker.ready.then(()=>1)')
    await load(url + '#tutor/demo')
    expect(await ev('!!navigator.serviceWorker.controller'), 'service worker not controlling the page')
    const ie = await p('Page.getInstallabilityErrors').catch(() => ({ installabilityErrors: [] }))
    expect(!ie.installabilityErrors?.length, 'not installable: ' + JSON.stringify(ie.installabilityErrors))
  })
  await check('backup round trip', async () => {
    await ev(
      "current().items.push({type:'pen',pts:[[100,100,1],[200,150,1]],color:ink,w:3});save();depot('pic:test1','put','data:image/png;base64,iVBORw0KGgo=')"
    )
    const before = await ev('makeBackup().then(b=>JSON.stringify({l:b.local,s:b.store}))')
    await ev(
      "(async()=>{const b=await makeBackup();window.__b=b;for(const k of Object.keys(localStorage))if(k.startsWith('tandem-'))localStorage.removeItem(k);await storeAll('write',[]);restoreBackup(checkBackup(JSON.parse(JSON.stringify(b))))})()"
    )
    await wait(3000)
    const after = await ev('makeBackup().then(b=>JSON.stringify({l:b.local,s:b.store}))')
    const a = JSON.parse(after),
      b = JSON.parse(before)
    expect(JSON.stringify(Object.keys(a.l).sort()) === JSON.stringify(Object.keys(b.l).sort()), 'local keys differ')
    expect(a.s['pic:test1'] === b.s['pic:test1'], 'stored picture lost')
    const key = await ev('KEY')
    expect(a.l[key] === b.l[key] && JSON.parse(a.l[key]).pages[0].items.length > 0, 'lesson lost')
    let rejected = false
    try {
      await ev("checkBackup({format:'amplio-backup',version:1,local:{'evil':'x'},store:{}})")
    } catch {
      rejected = true
    }
    expect(rejected, 'foreign keys accepted')
    await ev("depot('pic:test1','delete')")
  })
  await check('offline start', async () => {
    await ev("navigator.serviceWorker.controller.postMessage('warm')")
    await wait(2500)
    server.closeAllConnections?.()
    await new Promise(r => server.close(r))
    await load(url + '#tutor/demo')
    expect(await ev('typeof S==="object"&&!!document.querySelector("#canvas")'), 'app did not open offline')
  })
  await check('fluidity budget', async () => {
    await ev(`(()=>{const p=current();p.items.length=0
      for(let k=0;k<400;k++){const pts=[];let x=50+(k%20)*45,y=40+Math.floor(k/20)*30;for(let i=0;i<80;i++)pts.push([x+i*.5+Math.sin(i/4)*6,y+Math.cos(i/5)*8,.7]);p.items.push({type:'pen',pts,color:ink,w:3})}
      save();renderBoard();window.__f=[];const op=paint;window.__op=op;paint=function(){const t=performance.now();op();__f.push(performance.now()-t)}})()`)
    await wait(2500)
    const pts = []
    for (let i = 0; i < 250; i++) pts.push([300 + i * 3, 760 + 30 * Math.sin(i / 12)])
    await stroke(pts)
    const r = await ev(
      '(()=>{const f=__f.slice().sort((a,b)=>a-b);paint=__op;current().items.length=0;save();return {n:f.length,median:f[f.length>>1],p95:f[Math.floor(f.length*.95)]}})()'
    )
    console.log(
      '  stroke frames on a 400-stroke page: median ' + r.median.toFixed(2) + ' ms, p95 ' + r.p95.toFixed(2) + ' ms'
    )
    expect(r.median < 4, 'stroke frames too slow (median ' + r.median.toFixed(1) + ' ms)')
  })
} finally {
  c.close()
  server.close()
}
if (failures.length) {
  console.error('\nFAIL\n' + failures.join('\n'))
  process.exit(1)
}
console.log('\nPASS · browser smoke test')
process.exit(0)
