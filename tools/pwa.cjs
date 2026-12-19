// Writes the offline file lists and versions into dist/sw.js.
//   node tools/pwa.cjs           update sw.js after a change in dist
//   node tools/pwa.cjs --check   exit 1 if sw.js is out of date (used by the tests and the release script)
// The shell (pages, scripts, styles, fonts, KaTeX, icons, exercise bank) is cached at install. The heavy assets
// (formula model, ONNX Runtime, PDF.js) are cached in the background or when first used. Each group's version is a
// hash of its files, so a hosted copy updates exactly when something changed.
const fs = require('fs'),
  path = require('path'),
  crypto = require('crypto')
const dist = path.join(__dirname, '..', 'dist'),
  swFile = path.join(dist, 'sw.js')
const skip = new Set(['sw.js', '_headers', '.DS_Store', 'Thumbs.db'])
// The formula model and the ONNX Runtime WebAssembly are downloaded apart (tools/modele.cjs): listed and hashed from its manifest, so sw.js is the same with or without it.
const model = require('./modele.json'),
  pinned = new Map(Object.entries(model.files).map(([f, { sha256 }]) => [model.dir + '/' + f, sha256]))

function walk(dir) {
  const out = []
  for (const e of fs.readdirSync(path.join(dist, dir), { withFileTypes: true })) {
    const rel = dir ? dir + '/' + e.name : e.name
    if (skip.has(e.name) || e.name.startsWith('.')) continue
    if (e.isDirectory()) out.push(...walk(rel))
    else out.push(rel)
  }
  return out
}
function lists() {
  const shell = [],
    assets = []
  for (const f of [...new Set([...walk(''), ...pinned.keys()])].sort()) {
    if (/\.(map|md|txt)$/i.test(f) && !f.startsWith('pdf/')) continue
    if (f.startsWith('engine/katex/fonts/')) {
      if (f.endsWith('.woff2')) shell.push(f)
      continue
    }
    if (f.startsWith('engine/katex/')) {
      shell.push(f)
      continue
    }
    if (f.startsWith('engine/') || f.startsWith('pdf/')) {
      if (!/LICENSE|Notices/i.test(f)) assets.push(f)
      continue
    }
    shell.push(f)
  }
  return { shell, assets }
}
// Text files are hashed with LF line endings: a Windows copy (CRLF) and a Git checkout (LF, .gitattributes)
// give the same versions.
const text = /\.(html|js|mjs|css|json|webmanifest|txt|md|svg)$/i
function content(f) {
  const b = fs.readFileSync(path.join(dist, f))
  return text.test(f) ? Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1') : b
}
function hash(files) {
  const h = crypto.createHash('sha256')
  for (const f of files)
    if (f) {
      h.update(f + '\0')
      h.update(pinned.get(f) || content(f))
    }
  return h.digest('hex').slice(0, 12)
}
function render() {
  const { shell, assets } = lists()
  const block =
    '// <files>\n' +
    'const SHELL_VERSION = ' +
    JSON.stringify(hash(shell)) +
    '\n' +
    'const ASSET_VERSION = ' +
    JSON.stringify(hash(assets)) +
    '\n' +
    'const SHELL = ' +
    JSON.stringify(shell) +
    '\n' +
    'const ASSETS = ' +
    JSON.stringify(assets) +
    '\n' +
    '// </files>'
  const sw = fs.readFileSync(swFile, 'utf8')
  const next = sw.replace(/\/\/ <files>[\s\S]*?\/\/ <\/files>/, block)
  if (next === sw && !sw.includes('// <files>')) throw Error('markers missing in sw.js')
  return { sw, next, shell, assets }
}
if (require.main === module) {
  const { sw, next, shell, assets } = render()
  const size = list =>
    (
      list.reduce(
        (n, f) => n + (f && fs.existsSync(path.join(dist, f)) ? fs.statSync(path.join(dist, f)).size : 0),
        0
      ) / 1048576
    ).toFixed(1) + ' MB'
  if (process.argv.includes('--check')) {
    if (sw !== next) {
      console.error('dist/sw.js is out of date: run  node tools/pwa.cjs')
      process.exit(1)
    }
    console.log(
      'sw.js up to date · shell ' +
        shell.length +
        ' files (' +
        size(shell) +
        ') · assets ' +
        assets.length +
        ' files (' +
        size(assets) +
        ')'
    )
  } else {
    fs.writeFileSync(swFile, next)
    console.log(
      (sw === next ? 'unchanged' : 'updated') +
        ' dist/sw.js · shell ' +
        shell.length +
        ' files (' +
        size(shell) +
        ') · assets ' +
        assets.length +
        ' files (' +
        size(assets) +
        ')'
    )
  }
}
module.exports = { lists, render }
