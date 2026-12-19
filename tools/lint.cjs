// Formats and checks Amplio's own sources (Prettier, then ESLint). The app needs no npm: these tools live in tools/lint.
//   node tools/lint.cjs           format the files, then lint them
//   node tools/lint.cjs --check   change nothing, exit 1 if a file is not formatted or a rule fails (used by CI)
// The first run installs the tools into tools/lint/node_modules (about 30 MB, once).
// Not formatted: third-party code (dist/engine, dist/pdf), dist/sw.js (its file lists are written by tools/pwa.cjs),
// HTML pages and generated JSON.
const { execFileSync } = require('child_process'),
  fs = require('fs'),
  path = require('path')
const root = path.join(__dirname, '..'),
  lint = path.join(__dirname, 'lint'),
  check = process.argv.includes('--check')
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
if (!fs.existsSync(path.join(lint, 'node_modules', 'prettier')))
  execFileSync(npm, ['ci', '--no-audit', '--no-fund'], {
    cwd: lint,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  })

const list = (dir, test) =>
  fs.existsSync(path.join(root, dir))
    ? fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => {
        const rel = dir + '/' + e.name
        return e.isDirectory()
          ? e.name === 'node_modules' || e.name === 'logo'
            ? []
            : list(rel, test)
          : test(rel)
            ? [rel]
            : []
      })
    : []
const code = f => /\.(js|cjs|mjs|css)$/.test(f)
const files = [
  ...list('dist', f => code(f) && !/^dist\/(engine|pdf)\//.test(f) && f !== 'dist/sw.js'),
  ...list('tests', code),
  ...list('tools', code),
  ...list('desktop', f => /^desktop\/[^/]+\.js$/.test(f))
]
const bin = name => path.join(lint, 'node_modules', name)
let failed = false
const run = (args, label) => {
  try {
    execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' })
  } catch {
    failed = true
    console.error('✗ ' + label)
  }
}
run(
  [
    bin('prettier/bin/prettier.cjs'),
    '--config',
    path.join(lint, '.prettierrc.json'),
    check ? '--check' : '--write',
    '--log-level',
    check ? 'warn' : 'log',
    ...files
  ],
  'Prettier: run node tools/lint.cjs to format'
)
run(
  [
    bin('eslint/bin/eslint.js'),
    '-c',
    path.join(lint, 'eslint.config.mjs'),
    ...files.filter(f => !f.endsWith('.css')),
    'dist/sw.js'
  ],
  'ESLint'
)
if (failed) process.exit(1)
console.log((check ? 'Formatted and lint-clean · ' : 'Formatted and linted · ') + files.length + ' files')
