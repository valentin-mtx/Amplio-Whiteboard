// Builds the desktop installer for this computer's system (no browser needed to run Amplio afterwards).
//   node tools/desktop.cjs          Windows: desktop/out/Amplio-Setup-<version>.exe · macOS: .dmg · Linux: .AppImage
//   node tools/desktop.cjs --run    starts the desktop app from the sources, without building
//   node tools/desktop.cjs --sans-modele   (or AMPLIO_SANS_MODELE=1) builds Amplio-Setup-<version>-sans-modele.exe, without
//                                   the formula model weights, whose licence their authors do not state: the teacher
//                                   imports them once from the formula window (math.js, modelImport).
// The first run downloads Electron and electron-builder into desktop/node_modules (about 300 MB, once).
// Installers for the other systems are built on those systems (see .github/workflows/desktop.yml).
const { execSync } = require('child_process'),
  fs = require('fs'),
  path = require('path')
const root = path.join(__dirname, '..'),
  desktop = path.join(root, 'desktop')
const env = { ...process.env }
// electron-builder calls PowerShell on Windows; some consoles do not have it on their PATH.
// (Windows names the variable Path: extend the existing key instead of adding a second one.)
if (process.platform === 'win32') {
  const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH') || 'Path',
    sys = env.SystemRoot || 'C:\\Windows'
  env[key] = [
    path.join(sys, 'System32', 'WindowsPowerShell', 'v1.0'),
    path.join(sys, 'System32'),
    path.dirname(process.execPath),
    env[key]
  ].join(path.delimiter)
}
const run = (cmd, cwd = root) => {
  console.log('> ' + cmd)
  execSync(cmd, { cwd, stdio: 'inherit', env })
}

// One version number: dist/pwa.js is the reference.
const version = fs.readFileSync(path.join(root, 'dist', 'pwa.js'), 'utf8').match(/APP_VERSION\s*=\s*'([\d.]+)'/)[1]
const pkgFile = path.join(desktop, 'package.json'),
  pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'))
if (pkg.version !== version) {
  pkg.version = version
  fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n')
  console.log('desktop/package.json → ' + version)
}

if (!fs.existsSync(path.join(desktop, 'node_modules', 'electron'))) run('npm install --no-audit --no-fund', desktop)
// Formula model and ONNX Runtime WebAssembly: downloaded and checked (tools/modele.json), as they are not in Git.
run('"' + process.execPath + '" tools/modele.cjs')
run('"' + process.execPath + '" tools/pwa.cjs')
if (process.argv.includes('--run')) run('npx electron .', desktop)
else {
  const target = { win32: '--win', darwin: '--mac', linux: '--linux' }[process.platform]
  const lite = process.argv.includes('--sans-modele') || process.env.AMPLIO_SANS_MODELE === '1'
  let config = ''
  if (lite) {
    // Same settings as package.json, without the three model files, and with "-sans-modele" in the file names.
    const build = JSON.parse(JSON.stringify(pkg.build)),
      model = Object.keys(require('./modele.json').files).filter(f => !f.endsWith('.wasm'))
    build.extraResources[0].filter.push(...model.map(f => '!engine/' + f))
    build.nsis.artifactName = 'Amplio-Setup-${version}-sans-modele.exe'
    build.dmg.artifactName = 'Amplio-${version}-sans-modele.dmg'
    build.linux.artifactName = 'Amplio-${version}-sans-modele.${ext}'
    fs.mkdirSync(path.join(desktop, 'out'), { recursive: true })
    fs.writeFileSync(path.join(desktop, 'out', 'sans-modele.json'), JSON.stringify(build, null, 2))
    config = ' --config out/sans-modele.json'
  }
  run('npx electron-builder ' + target + config + ' --publish never', desktop)
  const out = path.join(desktop, 'out')
  for (const f of fs.readdirSync(out).filter(f => /\.(exe|dmg|AppImage|deb)$/.test(f)))
    console.log(
      'Installer · desktop/out/' + f + ' · ' + (fs.statSync(path.join(out, f)).size / 1048576).toFixed(0) + ' MB'
    )
}
