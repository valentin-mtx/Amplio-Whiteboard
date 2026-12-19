// Checks the project before a release, then writes release/amplio-<version>.zip (no dependency).
//   node tools/release.cjs           checks + archive
//   node tools/release.cjs --check   checks only (used by CI)
// Checks: required documents, script syntax, offline file list, Content Security Policy, no external resource
// in the app, no e-mail address or private folder in what is published, same version everywhere.
const fs = require('fs'),
  path = require('path'),
  { execFileSync } = require('child_process')
const root = path.join(__dirname, '..')
const problems = [],
  warn = []
const read = f => fs.readFileSync(path.join(root, f), 'utf8')

// Published content: everything except private or generated folders.
const exclude = [
  /^sauvegardes\//,
  /^release\//,
  /^contenu_git\//,
  /^desktop\/out\//,
  /^tools\/infos-projet\.json$/,
  /^\.git\//,
  /^\.claude\//,
  /^\.vscode\//,
  /node_modules\//,
  /(^|\/)(\.DS_Store|Thumbs\.db)$/,
  /\.amplio$/,
  /__pycache__/
]
function files(dir = '') {
  const out = []
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = dir ? dir + '/' + e.name : e.name
    if (exclude.some(r => r.test(rel + (e.isDirectory() ? '/' : '')))) continue
    if (e.isDirectory()) out.push(...files(rel))
    else out.push(rel)
  }
  return out
}

// 1. Documents an open source release needs.
for (const f of [
  'LICENSE',
  'CONTENT-LICENSE',
  'README.md',
  'PRIVACY.md',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'CHANGELOG.md',
  'THIRD_PARTY_NOTICES.md',
  'AUTHORS.md',
  'docs/INSTALLER.md',
  'dist/index.html',
  'dist/manifest.webmanifest',
  'desktop/main.js',
  'desktop/preload.js',
  'desktop/package.json',
  'desktop/build/icon.png',
  'dist/sw.js',
  'dist/icons/icon-512.png',
  'lancer.py',
  'lancer.sh',
  'Lancer-Amplio.cmd',
  'Lancer-Amplio.command'
])
  if (!fs.existsSync(path.join(root, f))) problems.push('missing ' + f)

// 2. Syntax of every script of the app and the tools.
for (const f of files().filter(f => /\.(c?js|mjs)$/.test(f) && !/^dist\/(engine|pdf)\//.test(f)))
  try {
    execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' })
  } catch (e) {
    problems.push('syntax ' + f + ': ' + String(e.stderr).split('\n').slice(0, 4).join(' '))
  }

// 3. Offline list up to date.
try {
  const { sw, next } = require('./pwa.cjs').render()
  if (sw !== next) problems.push('dist/sw.js out of date: run node tools/pwa.cjs')
} catch (e) {
  problems.push('pwa: ' + e.message)
}
// Exercise bank (dist/exercises.json, dist/courses.json) generated from the sheets.
try {
  execFileSync(process.execPath, [path.join(__dirname, 'fiches', 'exercices.cjs'), '--check'], { stdio: 'pipe' })
} catch (e) {
  problems.push(String(e.stderr).trim() || 'exercise bank out of date: run node tools/fiches/exercices.cjs')
}
// Formula model (downloaded by node tools/modele.cjs, not stored in Git): a file present must be the pinned one; the archive needs all of them.
{
  const { manifest, state } = require('./modele.cjs')
  // The model import of the app (math.js, MODEL_FILES) recognises the files by the same SHA-256.
  const inApp = read('dist/math.js')
  for (const [f, { sha256 }] of Object.entries(manifest.files))
    if (
      /\.(onnx|json)$/.test(f) &&
      f !== 'ort-wasm-simd-threaded.wasm' &&
      !inApp.includes("'" + f + "': '" + sha256 + "'")
    )
      problems.push('dist/math.js MODEL_FILES differs from tools/modele.json for ' + f)
  for (const f of Object.keys(manifest.files)) {
    const s = state(f)
    if (s === 'different') problems.push('dist/engine/' + f + ' differs from tools/modele.json')
    else if (s === 'missing')
      (process.argv.includes('--check') ? warn : problems).push(
        'dist/engine/' + f + ' missing: run node tools/modele.cjs'
      )
  }
}

// 4. Security policy kept: nothing leaves the computer, no inline script, no camera or microphone.
const html = read('dist/index.html'),
  csp = (html.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || ''
for (const rule of [
  "default-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "frame-src 'none'",
  "base-uri 'none'",
  "form-action 'none'"
])
  if (!csp.includes(rule)) problems.push('CSP lost: ' + rule)
if (/<script(?![^>]*\bsrc=)[^>]*>/.test(html)) problems.push('inline <script> in index.html (blocked by the CSP)')
const appCode = files().filter(f => /^dist\/[^/]+\.(js|css|html)$/.test(f))
for (const f of appCode) {
  const s = read(f)
  if (/getUserMedia|mediaDevices/.test(s)) problems.push('camera or microphone access in ' + f)
  // Loaded resources only (src, url(), <link href>, @import): plain links to read elsewhere are fine.
  for (const m of s.matchAll(
    /(?:\bsrc\s*=\s*|url\(\s*|@import\s+|<link\b[^>]*\bhref\s*=\s*)["']?(?:https?:)?\/\/[^"')\s]+/g
  ))
    if (!/w3\.org/.test(m[0])) problems.push('external resource in ' + f + ': ' + m[0].slice(0, 80))
  if (/\bfetch\(\s*['"]https?:/.test(s)) problems.push('remote fetch in ' + f)
}

// 5. Private data: no e-mail address outside licence texts, no private folder.
const textLike = files().filter(
  f =>
    /\.(md|js|cjs|mjs|html|json|css|txt|py|sh|cmd|command|yml)$|^[A-Z_-]+$/.test(path.basename(f)) &&
    !/^dist\/(engine|pdf)\//.test(f) &&
    !/(LICENSE|OFL|Notices|package-lock\.json)/i.test(f)
)
// The project publishes no contact address (decision of 2026-12-18): every document is checked.
for (const f of textLike) {
  const s = read(f)
  for (const m of s.matchAll(/[\w.+-]+@[\w-]+\.[\w.]{2,}/g))
    if (!/@(example\.|users\.noreply\.github\.com|anthropic\.com)/.test(m[0]) && !/^[\w.-]+@\d/.test(m[0]))
      warn.push('e-mail address in ' + f + ': ' + m[0])
}

// 6. One version number.
const version = (read('dist/pwa.js').match(/APP_VERSION\s*=\s*'([\d.]+)'/) || [])[1]
if (!version) problems.push('APP_VERSION not found in dist/pwa.js')
else if (!read('CHANGELOG.md').includes('[' + version + ']'))
  problems.push('CHANGELOG.md has no section [' + version + ']')
if (version && JSON.parse(read('desktop/package.json')).version !== version)
  problems.push('desktop/package.json version differs from ' + version + ' (node tools/desktop.cjs aligns it)')

for (const w of warn) console.warn('warning · ' + w)
if (problems.length) {
  console.error('Release blocked:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('Checks passed · version ' + version + (warn.length ? ' · ' + warn.length + ' warning(s)' : ''))
if (process.argv.includes('--check')) process.exit(0)

const zip = require('./zip.cjs')
const folder = 'amplio-' + version,
  outDir = path.join(root, 'release'),
  out = path.join(outDir, folder + '.zip')
fs.mkdirSync(outDir, { recursive: true })
const list = files(),
  executable = new Set(['lancer.sh', 'Lancer-Amplio.command', 'lancer.py'])
zip(
  list.map(f => ({
    name: folder + '/' + f,
    data: fs.readFileSync(path.join(root, f)),
    mode: executable.has(f) ? 0o100755 : 0o100644,
    time: fs.statSync(path.join(root, f)).mtime
  })),
  out
)
console.log(
  'Archive · ' +
    path.relative(root, out) +
    ' · ' +
    list.length +
    ' files · ' +
    (fs.statSync(out).size / 1048576).toFixed(1) +
    ' MB'
)
