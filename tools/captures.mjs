// Presentation screenshots of Amplio (README, release page), in headless Chrome or Edge with a built-in server.
//   node tools/captures.mjs [dossier]      default: docs/captures
// Uses the demo lesson and a fictional student profile: no personal data.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { openChrome } from './icons.mjs'

const here = path.dirname(fileURLToPath(import.meta.url)),
  root = path.join(here, '..', 'dist')
const out = path.resolve(process.argv[2] || path.join(here, '..', 'docs', 'captures'))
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
const c = await openChrome(),
  p = c.page,
  wait = ms => new Promise(r => setTimeout(r, ms))
await p('Page.enable')
await p('Runtime.enable')
await p('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false })
const ev = async expression => {
  const r = await p('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails)
    throw Error(
      expression.slice(0, 80) + ' → ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)
    )
  return r.result?.value
}
fs.mkdirSync(out, { recursive: true })
const shot = async name => {
  await wait(500)
  const { data } = await p('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(data, 'base64'))
  console.log('· ' + name)
}
const model = async (id, tweak = '') => {
  await ev('confirm=()=>true;geoState=geoBlank();geoOpen()')
  await wait(300)
  await ev(`geoTemplate('${id}',true);${tweak}geoList();geoCtl.draw()`)
}

try {
  await p('Page.navigate', { url: url + '#tutor/demo' })
  await wait(2000)
  await shot('01-tableau')
  await ev("action('toggleTheme')")
  await shot('02-theme-sombre')
  await ev("action('toggleTheme')")
  await ev("action('program')")
  await wait(600)
  await shot('03-programme')
  await ev('modal.close()')
  await wait(400)
  await ev(
    "(async()=>{await loadBank();action('add');const e=bank.find(e=>e.lv==='seconde'&&e.hints?.length>1)||bank[0];const o=exerciseNote(e);o.pts=[[80,70],[560,70+o.pts[1][1]*480/o.pts[1][0]]];current().items.push(o);paint();noteAction('note:hint:0');noteAction('note:sol:0')})()"
  )
  await shot('04-exercice-outils-corrige')
  await model('pyth')
  await shot('05-grapheur-pythagore')
  await model('trig', "geoState.objs.find(o=>o.name==='t').v=0.9;")
  await shot('06-cercle-trigonometrique')
  await model('riemann', "geoState.objs.find(o=>o.name==='n').v=8;")
  await shot('07-sommes-de-riemann')
  await ev(
    "geoAction('pane:calc');const i=document.querySelector('#calcInput');for(const s of ['sqrt(2)*sqrt(2)+1/3','cos(60)','ans*4'])i.value=s,calcDeg=s==='cos(60)',calcRun();calcDeg=false"
  )
  await shot('08-calculatrice')
  await ev("calcLog=[];geoAction('pane:alg');modal.close()")
} finally {
  c.close?.()
  server.close()
}
console.log('Captures · ' + out)
process.exit(0)
