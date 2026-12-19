// Amplio service worker: the app opens offline and starts from the local cache.
// The file lists and versions between the markers are written by `node tools/pwa.cjs`: run it after editing dist.
//  - On 127.0.0.1 / localhost the network comes first, so an edited file shows at the next reload; when the local
//    server is not running, the cached copy answers and the installed app still opens.
//  - On a hosted site the shell comes from a versioned cache (one consistent version), refreshed when sw.js changes.
//  - Heavy assets (formula model, PDF reader) live in their own cache, kept across app versions.
// <files>
const SHELL_VERSION = "31ea007fcf15"
const ASSET_VERSION = "586c64dfd4c6"
const SHELL = ["Caveat_400Regular.ttf","Caveat_700Bold.ttf","DMSans_400Regular.ttf","DMSans_700Bold.ttf","amplio.css","app.js","bank.js","board.js","courses.json","curriculum.js","engine/katex/fonts/KaTeX_AMS-Regular.woff2","engine/katex/fonts/KaTeX_Caligraphic-Bold.woff2","engine/katex/fonts/KaTeX_Caligraphic-Regular.woff2","engine/katex/fonts/KaTeX_Fraktur-Bold.woff2","engine/katex/fonts/KaTeX_Fraktur-Regular.woff2","engine/katex/fonts/KaTeX_Main-Bold.woff2","engine/katex/fonts/KaTeX_Main-BoldItalic.woff2","engine/katex/fonts/KaTeX_Main-Italic.woff2","engine/katex/fonts/KaTeX_Main-Regular.woff2","engine/katex/fonts/KaTeX_Math-BoldItalic.woff2","engine/katex/fonts/KaTeX_Math-Italic.woff2","engine/katex/fonts/KaTeX_SansSerif-Bold.woff2","engine/katex/fonts/KaTeX_SansSerif-Italic.woff2","engine/katex/fonts/KaTeX_SansSerif-Regular.woff2","engine/katex/fonts/KaTeX_Script-Regular.woff2","engine/katex/fonts/KaTeX_Size1-Regular.woff2","engine/katex/fonts/KaTeX_Size2-Regular.woff2","engine/katex/fonts/KaTeX_Size3-Regular.woff2","engine/katex/fonts/KaTeX_Size4-Regular.woff2","engine/katex/fonts/KaTeX_Typewriter-Regular.woff2","engine/katex/katex.min.css","engine/katex/katex.min.js","exercises.json","geo-calc.js","geo-window.js","geo.js","geometry.js","icons.js","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","manifest.webmanifest","math.js","mvp.html","options.js","parabole.pdf","pen.js","plot.js","plus.css","pwa.js","shelf.js","style.css","workspace.js"]
const ASSETS = ["engine/chunks/inference-4T2UM6yg.js","engine/core.js","engine/decoder_int8.onnx","engine/encoder_int8.onnx","engine/ort-wasm-simd-threaded.mjs","engine/ort-wasm-simd-threaded.wasm","engine/ort.wasm.min.mjs","engine/recognizer.js","engine/vocab.json","pdf/cmaps/78-EUC-H.bcmap","pdf/cmaps/78-EUC-V.bcmap","pdf/cmaps/78-H.bcmap","pdf/cmaps/78-RKSJ-H.bcmap","pdf/cmaps/78-RKSJ-V.bcmap","pdf/cmaps/78-V.bcmap","pdf/cmaps/78ms-RKSJ-H.bcmap","pdf/cmaps/78ms-RKSJ-V.bcmap","pdf/cmaps/83pv-RKSJ-H.bcmap","pdf/cmaps/90ms-RKSJ-H.bcmap","pdf/cmaps/90ms-RKSJ-V.bcmap","pdf/cmaps/90msp-RKSJ-H.bcmap","pdf/cmaps/90msp-RKSJ-V.bcmap","pdf/cmaps/90pv-RKSJ-H.bcmap","pdf/cmaps/90pv-RKSJ-V.bcmap","pdf/cmaps/Add-H.bcmap","pdf/cmaps/Add-RKSJ-H.bcmap","pdf/cmaps/Add-RKSJ-V.bcmap","pdf/cmaps/Add-V.bcmap","pdf/cmaps/Adobe-CNS1-0.bcmap","pdf/cmaps/Adobe-CNS1-1.bcmap","pdf/cmaps/Adobe-CNS1-2.bcmap","pdf/cmaps/Adobe-CNS1-3.bcmap","pdf/cmaps/Adobe-CNS1-4.bcmap","pdf/cmaps/Adobe-CNS1-5.bcmap","pdf/cmaps/Adobe-CNS1-6.bcmap","pdf/cmaps/Adobe-CNS1-UCS2.bcmap","pdf/cmaps/Adobe-GB1-0.bcmap","pdf/cmaps/Adobe-GB1-1.bcmap","pdf/cmaps/Adobe-GB1-2.bcmap","pdf/cmaps/Adobe-GB1-3.bcmap","pdf/cmaps/Adobe-GB1-4.bcmap","pdf/cmaps/Adobe-GB1-5.bcmap","pdf/cmaps/Adobe-GB1-UCS2.bcmap","pdf/cmaps/Adobe-Japan1-0.bcmap","pdf/cmaps/Adobe-Japan1-1.bcmap","pdf/cmaps/Adobe-Japan1-2.bcmap","pdf/cmaps/Adobe-Japan1-3.bcmap","pdf/cmaps/Adobe-Japan1-4.bcmap","pdf/cmaps/Adobe-Japan1-5.bcmap","pdf/cmaps/Adobe-Japan1-6.bcmap","pdf/cmaps/Adobe-Japan1-UCS2.bcmap","pdf/cmaps/Adobe-Korea1-0.bcmap","pdf/cmaps/Adobe-Korea1-1.bcmap","pdf/cmaps/Adobe-Korea1-2.bcmap","pdf/cmaps/Adobe-Korea1-UCS2.bcmap","pdf/cmaps/B5-H.bcmap","pdf/cmaps/B5-V.bcmap","pdf/cmaps/B5pc-H.bcmap","pdf/cmaps/B5pc-V.bcmap","pdf/cmaps/CNS-EUC-H.bcmap","pdf/cmaps/CNS-EUC-V.bcmap","pdf/cmaps/CNS1-H.bcmap","pdf/cmaps/CNS1-V.bcmap","pdf/cmaps/CNS2-H.bcmap","pdf/cmaps/CNS2-V.bcmap","pdf/cmaps/ETHK-B5-H.bcmap","pdf/cmaps/ETHK-B5-V.bcmap","pdf/cmaps/ETen-B5-H.bcmap","pdf/cmaps/ETen-B5-V.bcmap","pdf/cmaps/ETenms-B5-H.bcmap","pdf/cmaps/ETenms-B5-V.bcmap","pdf/cmaps/EUC-H.bcmap","pdf/cmaps/EUC-V.bcmap","pdf/cmaps/Ext-H.bcmap","pdf/cmaps/Ext-RKSJ-H.bcmap","pdf/cmaps/Ext-RKSJ-V.bcmap","pdf/cmaps/Ext-V.bcmap","pdf/cmaps/GB-EUC-H.bcmap","pdf/cmaps/GB-EUC-V.bcmap","pdf/cmaps/GB-H.bcmap","pdf/cmaps/GB-V.bcmap","pdf/cmaps/GBK-EUC-H.bcmap","pdf/cmaps/GBK-EUC-V.bcmap","pdf/cmaps/GBK2K-H.bcmap","pdf/cmaps/GBK2K-V.bcmap","pdf/cmaps/GBKp-EUC-H.bcmap","pdf/cmaps/GBKp-EUC-V.bcmap","pdf/cmaps/GBT-EUC-H.bcmap","pdf/cmaps/GBT-EUC-V.bcmap","pdf/cmaps/GBT-H.bcmap","pdf/cmaps/GBT-V.bcmap","pdf/cmaps/GBTpc-EUC-H.bcmap","pdf/cmaps/GBTpc-EUC-V.bcmap","pdf/cmaps/GBpc-EUC-H.bcmap","pdf/cmaps/GBpc-EUC-V.bcmap","pdf/cmaps/H.bcmap","pdf/cmaps/HKdla-B5-H.bcmap","pdf/cmaps/HKdla-B5-V.bcmap","pdf/cmaps/HKdlb-B5-H.bcmap","pdf/cmaps/HKdlb-B5-V.bcmap","pdf/cmaps/HKgccs-B5-H.bcmap","pdf/cmaps/HKgccs-B5-V.bcmap","pdf/cmaps/HKm314-B5-H.bcmap","pdf/cmaps/HKm314-B5-V.bcmap","pdf/cmaps/HKm471-B5-H.bcmap","pdf/cmaps/HKm471-B5-V.bcmap","pdf/cmaps/HKscs-B5-H.bcmap","pdf/cmaps/HKscs-B5-V.bcmap","pdf/cmaps/Hankaku.bcmap","pdf/cmaps/Hiragana.bcmap","pdf/cmaps/KSC-EUC-H.bcmap","pdf/cmaps/KSC-EUC-V.bcmap","pdf/cmaps/KSC-H.bcmap","pdf/cmaps/KSC-Johab-H.bcmap","pdf/cmaps/KSC-Johab-V.bcmap","pdf/cmaps/KSC-V.bcmap","pdf/cmaps/KSCms-UHC-H.bcmap","pdf/cmaps/KSCms-UHC-HW-H.bcmap","pdf/cmaps/KSCms-UHC-HW-V.bcmap","pdf/cmaps/KSCms-UHC-V.bcmap","pdf/cmaps/KSCpc-EUC-H.bcmap","pdf/cmaps/KSCpc-EUC-V.bcmap","pdf/cmaps/Katakana.bcmap","pdf/cmaps/NWP-H.bcmap","pdf/cmaps/NWP-V.bcmap","pdf/cmaps/RKSJ-H.bcmap","pdf/cmaps/RKSJ-V.bcmap","pdf/cmaps/Roman.bcmap","pdf/cmaps/UniCNS-UCS2-H.bcmap","pdf/cmaps/UniCNS-UCS2-V.bcmap","pdf/cmaps/UniCNS-UTF16-H.bcmap","pdf/cmaps/UniCNS-UTF16-V.bcmap","pdf/cmaps/UniCNS-UTF32-H.bcmap","pdf/cmaps/UniCNS-UTF32-V.bcmap","pdf/cmaps/UniCNS-UTF8-H.bcmap","pdf/cmaps/UniCNS-UTF8-V.bcmap","pdf/cmaps/UniGB-UCS2-H.bcmap","pdf/cmaps/UniGB-UCS2-V.bcmap","pdf/cmaps/UniGB-UTF16-H.bcmap","pdf/cmaps/UniGB-UTF16-V.bcmap","pdf/cmaps/UniGB-UTF32-H.bcmap","pdf/cmaps/UniGB-UTF32-V.bcmap","pdf/cmaps/UniGB-UTF8-H.bcmap","pdf/cmaps/UniGB-UTF8-V.bcmap","pdf/cmaps/UniJIS-UCS2-H.bcmap","pdf/cmaps/UniJIS-UCS2-HW-H.bcmap","pdf/cmaps/UniJIS-UCS2-HW-V.bcmap","pdf/cmaps/UniJIS-UCS2-V.bcmap","pdf/cmaps/UniJIS-UTF16-H.bcmap","pdf/cmaps/UniJIS-UTF16-V.bcmap","pdf/cmaps/UniJIS-UTF32-H.bcmap","pdf/cmaps/UniJIS-UTF32-V.bcmap","pdf/cmaps/UniJIS-UTF8-H.bcmap","pdf/cmaps/UniJIS-UTF8-V.bcmap","pdf/cmaps/UniJIS2004-UTF16-H.bcmap","pdf/cmaps/UniJIS2004-UTF16-V.bcmap","pdf/cmaps/UniJIS2004-UTF32-H.bcmap","pdf/cmaps/UniJIS2004-UTF32-V.bcmap","pdf/cmaps/UniJIS2004-UTF8-H.bcmap","pdf/cmaps/UniJIS2004-UTF8-V.bcmap","pdf/cmaps/UniJISPro-UCS2-HW-V.bcmap","pdf/cmaps/UniJISPro-UCS2-V.bcmap","pdf/cmaps/UniJISPro-UTF8-V.bcmap","pdf/cmaps/UniJISX0213-UTF32-H.bcmap","pdf/cmaps/UniJISX0213-UTF32-V.bcmap","pdf/cmaps/UniJISX02132004-UTF32-H.bcmap","pdf/cmaps/UniJISX02132004-UTF32-V.bcmap","pdf/cmaps/UniKS-UCS2-H.bcmap","pdf/cmaps/UniKS-UCS2-V.bcmap","pdf/cmaps/UniKS-UTF16-H.bcmap","pdf/cmaps/UniKS-UTF16-V.bcmap","pdf/cmaps/UniKS-UTF32-H.bcmap","pdf/cmaps/UniKS-UTF32-V.bcmap","pdf/cmaps/UniKS-UTF8-H.bcmap","pdf/cmaps/UniKS-UTF8-V.bcmap","pdf/cmaps/V.bcmap","pdf/cmaps/WP-Symbol.bcmap","pdf/pdf.min.mjs","pdf/pdf.worker.min.mjs","pdf/standard_fonts/FoxitDingbats.pfb","pdf/standard_fonts/FoxitFixed.pfb","pdf/standard_fonts/FoxitFixedBold.pfb","pdf/standard_fonts/FoxitFixedBoldItalic.pfb","pdf/standard_fonts/FoxitFixedItalic.pfb","pdf/standard_fonts/FoxitSerif.pfb","pdf/standard_fonts/FoxitSerifBold.pfb","pdf/standard_fonts/FoxitSerifBoldItalic.pfb","pdf/standard_fonts/FoxitSerifItalic.pfb","pdf/standard_fonts/FoxitSymbol.pfb","pdf/standard_fonts/LiberationSans-Bold.ttf","pdf/standard_fonts/LiberationSans-BoldItalic.ttf","pdf/standard_fonts/LiberationSans-Italic.ttf","pdf/standard_fonts/LiberationSans-Regular.ttf","pdf/wasm/jbig2.wasm","pdf/wasm/openjpeg.wasm","pdf/wasm/openjpeg_nowasm_fallback.js","pdf/wasm/qcms_bg.wasm"]
// </files>
const SHELL_CACHE = 'amplio-shell-' + SHELL_VERSION, ASSET_CACHE = 'amplio-assets-' + ASSET_VERSION
const local = ['127.0.0.1', 'localhost', '[::1]'].includes(self.location.hostname)
const base = new URL('./', self.location).href
const assetSet = new Set(ASSETS.map(f => base + f))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(SHELL.map(f => new Request(base + f, { cache: 'reload' })))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys())
      if (key.startsWith('amplio-') && key !== SHELL_CACHE && key !== ASSET_CACHE) await caches.delete(key)
    await self.clients.claim()
  })())
})
// 'warm' (sent by the page when idle) downloads the heavy assets in the background for offline formula reading.
self.addEventListener('message', event => {
  if (event.data !== 'warm') return
  event.waitUntil((async () => {
    const c = await caches.open(ASSET_CACHE)
    for (const f of ASSETS) if (!await c.match(base + f)) try { await c.add(new Request(base + f, { cache: 'reload' })) } catch { }
  })())
})

async function fromNetwork(request, cacheName) {
  const response = await fetch(request)
  if (response.ok && response.type === 'basic') { const copy = response.clone(); caches.open(cacheName).then(c => c.put(request, copy)) }
  return response
}
async function fromCache(request, cacheName) {
  return (await caches.open(cacheName)).match(request, { ignoreSearch: true })
}
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(base)) return
  if (request.headers.has('range')) return
  // Pages: the app shell, whatever the hash or query.
  const page = request.mode === 'navigate'
  const key = page && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) ? new Request(base + 'index.html') : page ? new Request(url.origin + url.pathname) : request
  if (assetSet.has(url.origin + url.pathname)) {
    event.respondWith(fromCache(key, ASSET_CACHE).then(hit => hit || fromNetwork(key, ASSET_CACHE)))
    return
  }
  if (local) {
    event.respondWith(fromNetwork(key, SHELL_CACHE).catch(async () => await fromCache(key, SHELL_CACHE) || await fromCache(key, ASSET_CACHE) || Response.error()))
    return
  }
  event.respondWith(fromCache(key, SHELL_CACHE).then(hit => hit || fromNetwork(key, SHELL_CACHE)).catch(() => Response.error()))
})
