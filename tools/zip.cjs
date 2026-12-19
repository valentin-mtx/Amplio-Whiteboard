// Minimal ZIP writer, no dependency: store or deflate, Unix permissions so the launchers stay executable.
//   zip([{ name, data, mode, time }], 'out.zip')   used by tools/release.cjs and tools/contenu-git.cjs
const fs = require('fs'),
  zlib = require('zlib')
const crcTable = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()
const crc32 =
  zlib.crc32 ||
  (b => {
    let c = -1
    for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8)
    return (c ^ -1) >>> 0
  })
function zip(entries, out) {
  const fd = fs.openSync(out, 'w'),
    central = []
  let offset = 0
  const dos = d => [
    ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff,
    (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff
  ]
  for (const { name, data, mode, time } of entries) {
    const packed = /\.(png|pdf|onnx|wasm|woff2|zip)$/i.test(name) ? null : zlib.deflateRawSync(data, { level: 9 })
    const body = packed && packed.length < data.length ? packed : data,
      method = body === data ? 0 : 8
    const nameBuf = Buffer.from(name, 'utf8'),
      crc = crc32(data) >>> 0,
      [t, d] = dos(time)
    const head = Buffer.alloc(30)
    head.writeUInt32LE(0x04034b50, 0)
    head.writeUInt16LE(20, 4)
    head.writeUInt16LE(0x0800, 6)
    head.writeUInt16LE(method, 8)
    head.writeUInt16LE(t, 10)
    head.writeUInt16LE(d, 12)
    head.writeUInt32LE(crc, 14)
    head.writeUInt32LE(body.length, 18)
    head.writeUInt32LE(data.length, 22)
    head.writeUInt16LE(nameBuf.length, 26)
    fs.writeSync(fd, head)
    fs.writeSync(fd, nameBuf)
    fs.writeSync(fd, body)
    const c = Buffer.alloc(46)
    c.writeUInt32LE(0x02014b50, 0)
    c.writeUInt16LE(0x0314, 4)
    c.writeUInt16LE(20, 6)
    c.writeUInt16LE(0x0800, 8)
    c.writeUInt16LE(method, 10)
    c.writeUInt16LE(t, 12)
    c.writeUInt16LE(d, 14)
    c.writeUInt32LE(crc, 16)
    c.writeUInt32LE(body.length, 20)
    c.writeUInt32LE(data.length, 24)
    c.writeUInt16LE(nameBuf.length, 28)
    c.writeUInt32LE(((mode & 0xffff) << 16) >>> 0, 38)
    c.writeUInt32LE(offset, 42)
    central.push(Buffer.concat([c, nameBuf]))
    offset += 30 + nameBuf.length + body.length
  }
  const dir = Buffer.concat(central),
    end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(dir.length, 12)
  end.writeUInt32LE(offset, 16)
  fs.writeSync(fd, dir)
  fs.writeSync(fd, end)
  fs.closeSync(fd)
}
module.exports = zip
