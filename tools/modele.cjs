// Downloads the heavy files of the formula reader (model and ONNX Runtime WebAssembly) into dist/engine
// and checks each one against its SHA-256 (tools/modele.json).
//   node tools/modele.cjs           download what is missing or different
//   node tools/modele.cjs --check   exit 1 if a file is missing or different, download nothing
// They are not stored in Git (about 19 MB; the licence of the weights is not stated by their authors, see THIRD_PARTY_NOTICES.md).
// Without them Amplio works, only formula reading (R) says the model is unavailable.
const fs = require('fs'),
  path = require('path'),
  crypto = require('crypto')
const manifest = require('./modele.json'),
  dir = path.join(__dirname, '..', 'dist', manifest.dir)
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex')
const state = name => {
  const f = path.join(dir, name)
  return !fs.existsSync(f) ? 'missing' : sha(fs.readFileSync(f)) === manifest.files[name].sha256 ? 'ok' : 'different'
}

async function main() {
  const check = process.argv.includes('--check'),
    bad = []
  for (const [name, { url, sha256 }] of Object.entries(manifest.files)) {
    const s = state(name)
    if (s === 'ok') {
      console.log('ok · ' + name)
      continue
    }
    if (check) {
      bad.push(name + ' ' + s)
      continue
    }
    console.log('download · ' + name + ' (' + s + ')')
    const res = await fetch(url, { redirect: 'follow' })
    if (!res.ok) throw Error(name + ': HTTP ' + res.status)
    const buf = Buffer.from(await res.arrayBuffer())
    if (sha(buf) !== sha256) throw Error(name + ': SHA-256 does not match tools/modele.json, file not written')
    fs.writeFileSync(path.join(dir, name + '.part'), buf)
    fs.renameSync(path.join(dir, name + '.part'), path.join(dir, name))
  }
  if (bad.length) {
    console.error('Model files to download (node tools/modele.cjs):\n- ' + bad.join('\n- '))
    process.exit(1)
  }
}
if (require.main === module)
  main().catch(e => {
    console.error(e.message)
    process.exit(1)
  })
module.exports = { manifest, state }
