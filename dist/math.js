function boxOf(lines) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity
  for (let l of lines)
    for (let [x, y] of l) {
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  return {
    left,
    top,
    right,
    bottom,
    w: right - left,
    h: bottom - top,
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
    lines
  }
}
function plainLatex(s) {
  return s
    .replaceAll('−', '-')
    .replaceAll('²', '^{2}')
    .replaceAll('³', '^{3}')
    .replaceAll('π', '\\pi ')
    .replaceAll('∞', '\\infty ')
    .replaceAll('×', '\\times ')
    .replaceAll('≤', '\\le ')
    .replaceAll('≥', '\\ge ')
    .replaceAll('Δ', '\\Delta ')
    .replaceAll('≠', '\\ne ')
    .replace(/√\(([^()]*)\)/g, '\\sqrt{$1}')
    .replace(/√(\w)/g, '\\sqrt{$1}')
    .replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}')
}
function equation(p) {
  return (
    'f(x) = ' +
    (p.a === 1 ? '' : p.a === -1 ? '-' : p.a) +
    '(x' +
    sign(-p.h).replace('−', '-') +
    ')^{2}' +
    sign(p.k).replace('−', '-')
  )
}
function formulaBox(start, end) {
  const region = boxOf([[start, end]]),
    p = current()
  const selected = ({ cx, cy }) => cx >= region.left && cx <= region.right && cy >= region.top && cy <= region.bottom
  const at = (x, y) => selected({ cx: x, cy: y })
  const candidates = []
  // Omit rubbed content from recognition, even if a vector still exists below its mask.
  const masks = []
  for (let i = p.items.length - 1; i >= 0; i--) {
    let o = p.items[i]
    if (o.type === 'rub') {
      masks.push(o)
      continue
    }
    if (!['pen', 'line', 'text'].includes(o.type)) continue
    if (!masks.length) {
      candidates.push(o)
      continue
    }
    const seen = ([x, y]) =>
      !masks.some(m =>
        m.pts.some(([u, v]) =>
          m.square
            ? Math.max(Math.abs(x - u), Math.abs(y - v)) <= m.w / 2
            : (x - u) ** 2 + (y - v) ** 2 <= (m.w / 2) ** 2
        )
      )
    if (o.type === 'text') {
      const [x, y] = o.pts[0]
      if (
        !masks.some(m =>
          m.pts.some(
            ([u, v]) =>
              u >= x - m.w / 2 &&
              u <= x + o.text.length * (18 + o.w) + m.w / 2 &&
              v >= y - 40 - m.w / 2 &&
              v <= y + m.w / 2
          )
        )
      )
        candidates.push(o)
    } else {
      let ls = [],
        last
      for (let point of o.pts) {
        const n = last ? Math.max(1, Math.ceil(Math.hypot(point[0] - last[0], point[1] - last[1]) / 3)) : 1
        for (let z = 1; z <= n; z++) {
          let q = last ? [last[0] + ((point[0] - last[0]) * z) / n, last[1] + ((point[1] - last[1]) * z) / n] : point
          if (seen(q)) ls.push(q)
          else if (ls.length) {
            candidates.push({ ...o, pts: ls })
            ls = []
          }
        }
        last = point
      }
      if (ls.length) candidates.push({ ...o, pts: ls })
    }
  }
  const entries = candidates.map(o => ({ o, ...boxOf([o.pts]) }))
  const texts = entries.filter(i => i.o.type === 'text' && at(i.left + i.o.text.length * (7 + i.o.w * 0.5), i.top - 10))
  let lines = entries.filter(i => i.o.type !== 'text' && selected(i)).map(i => i.o.pts)
  const local = candidates
    .filter(o => o.type === 'text')
    .map(o => o.text)
    .join(' ')
  const context = [
    ...new Set([
      ...(p.kind === 'example' || p.kind === 'graph' ? ['x', 'f'] : []),
      ...(local.match(/\b[a-zA-Z]\b/g) || [])
    ])
  ]
  let proposal = '',
    source
  if (lines.length) {
    if (lines.length > 120) return toast(en('Select a smaller formula.', 'Encadre une formule plus courte.'))
    source = en('Handwriting · ink-on / CoMER', 'Manuscrit · ink-on / CoMER')
  } else if (texts.length) {
    proposal = texts
      .sort((a, b) => a.left - b.left)
      .map(i => plainLatex(i.o.text))
      .join(' ')
    source = en('Typed text', 'Texte saisi')
  } else {
    if (p.kind === 'example' && at(200, 510)) proposal = '(' + p.h + ', ' + p.k + ')'
    if (p.kind === 'review' && at(280, 200)) proposal = 'f(x) = a(x-h)^{2}+k'
    if (
      ['example', 'practice', 'graph'].includes(p.kind) &&
      at(p.kind === 'practice' ? 250 : 190, p.kind === 'graph' ? 245 : 200)
    )
      proposal = equation(p)
    source = en('Structured equation', 'Équation du cours')
  }
  if (!proposal && !lines.length)
    return toast(en('Select handwriting or a lesson equation.', 'Encadre un tracé manuscrit ou une équation du cours.'))
  mathEditor(proposal, source, lines, context)
  tool = 'pen'
  controls()
  layout()
}
let modelWorker
// Model files and their SHA-256 (the same as tools/modele.json; tools/release.cjs checks it). A build shipped without
// them (node tools/desktop.cjs --sans-modele) lets the teacher import, once, the files published by ink-on: they go
// where ink-on keeps the files it loaded (IndexedDB math-handwrite-models, key = URL of the file), with no download.
const MODEL_FILES = {
  'encoder_int8.onnx': '272f17c7b120db61db6cd8d77e695d0139144044abd57d9b23284435a5d916fa',
  'decoder_int8.onnx': '658901d81ca3aa4b62b0da262e8fe67ebcfdac19cfb52ca2cfd076bebd481088',
  'vocab.json': '6ef75b588049981d2b5b2ceedcc7066dddcbb0c7d04ee2cbfb0ec861f192a850'
}
const MODEL_PAGE = 'https://github.com/kimseungdae/ink-on/releases/tag/v0.1.0'
function modelDb(mode, fn) {
  return new Promise((done, fail) => {
    const r = indexedDB.open('math-handwrite-models', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('onnx-models')
    r.onerror = () => fail(r.error)
    r.onsuccess = () => {
      const tx = r.result.transaction('onnx-models', mode),
        q = fn(tx.objectStore('onnx-models'))
      tx.oncomplete = () => done(q?.result)
      tx.onerror = () => fail(tx.error)
    }
  })
}
const modelUrl = name => new URL('engine/' + name, location.href).href
// Files are recognised by their SHA-256, whatever their name (a browser may rename a download).
async function modelImport(files) {
  const found = []
  for (const f of files) {
    const data = await f.arrayBuffer(),
      sum = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
    const hash = [...sum].map(x => x.toString(16).padStart(2, '0')).join(''),
      name = Object.keys(MODEL_FILES).find(n => MODEL_FILES[n] === hash)
    if (!name) continue
    await modelDb('readwrite', s => s.put(data, modelUrl(name)))
    found.push(name)
  }
  return found
}
async function modelMissing() {
  const missing = []
  for (const name of Object.keys(MODEL_FILES)) {
    const kept = await modelDb('readonly', s => s.get(modelUrl(name))).catch(() => null)
    if (kept && kept.byteLength > (name.endsWith('.json') ? 1000 : 100000)) continue
    const res = await fetch(modelUrl(name), { method: 'HEAD' }).catch(() => null)
    if (!res?.ok) missing.push(name)
  }
  return missing
}
function pickModel() {
  const input = document.createElement('input')
  input.type = 'file'
  input.multiple = true
  input.accept = '.onnx,.json'
  input.onchange = async () => {
    const found = await modelImport([...input.files]).catch(e => (console.warn(e), []))
    const missing = await modelMissing()
    modelWorker?.terminate()
    modelWorker = null
    const status = $('#modelState')
    const text = !missing.length
      ? en('Model imported. Press R again on your formula.', 'Modèle importé. Presse R de nouveau sur ta formule.')
      : (found.length
          ? en('Recognised: ', 'Reconnus : ') + found.join(', ') + '. '
          : en('No model file recognised. ', 'Aucun fichier du modèle reconnu. ')) +
        en('Still missing: ', 'Il manque encore : ') +
        missing.join(', ')
    if (status) status.textContent = text
    toast(text)
  }
  input.click()
}
function mathEditor(proposal = '', source = 'LaTeX', lines = [], context = []) {
  dialog(
    en('Math formula', 'Formule mathématique'),
    '<small>' +
      esc(source) +
      ' · ' +
      en('Local', 'En local') +
      '</small>' +
      (lines.length ? '<canvas id="sampleInk" width="760" height="160"></canvas>' : '') +
      '<div id="mathPreview"></div><small role="status" id="modelState"></small><div id="alternatives"></div><label>LaTeX<textarea id="tex" name="tex" maxlength="800" spellcheck="false">' +
      esc(proposal) +
      '</textarea></label>' +
      texGraphHtml() +
      '<div class="row texActions">' +
      b('copyTex', 'copy', en('Copy LaTeX', 'Copier le LaTeX'), 'primary wide') +
      b('plotTex', 'fx', en('Add the graph', 'Ajouter le graphe'), 'wide subtle') +
      '</div>' +
      '<small id="copyResult">' +
      en(
        'Check the signs and exponents before copying. The original stays on the board.',
        'Vérifie les signes et les exposants avant de copier. L’original reste sur le tableau.'
      ) +
      '</small>'
  )
  const box = $('#tex'),
    status = $('#modelState'),
    preview = $('#mathPreview'),
    choices = $('#alternatives')
  function render() {
    preview.hidden = !box.value.trim()
    const plot = modal.querySelector('[data-a=plotTex]')
    if (plot) plot.hidden = !texPlot(box.value)
    choices.querySelectorAll('button').forEach(el => el.classList.toggle('chosen', el.dataset.tex === box.value))
    texGraphRefresh(box.value)
    try {
      katex.render(box.value, preview, {
        throwOnError: true,
        trust: false,
        maxSize: 8,
        maxExpand: 500,
        displayMode: true
      })
    } catch {
      preview.textContent = en('Check LaTeX syntax.', 'Vérifie la syntaxe LaTeX.')
    }
  }
  box.oninput = render
  render()
  if (!lines.length) return
  const c = $('#sampleInk').getContext('2d'),
    bb = boxOf(lines),
    z = Math.min(700 / (bb.w || 1), 124 / (bb.h || 1))
  c.translate(380, 80)
  c.scale(z, z)
  c.translate(-bb.cx, -bb.cy)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = shade(ink)
  c.lineWidth = 4 / z
  for (let l of lines) {
    c.beginPath()
    for (let [x, y] of l) c.lineTo(x, y)
    c.stroke()
  }
  const strokes = inkStrokes(lines, width)
  status.textContent = en(
    'Recognising locally… The first load may take a moment.',
    'Lecture en local… Le premier chargement peut prendre quelques secondes.'
  )
  const fail = (missing = false) => {
    if (!missing)
      return (status.textContent = en(
        'Model unavailable. Try again or type your formula.',
        'Modèle indisponible. Réessaie ou saisis ta formule.'
      ))
    status.innerHTML = modelMissingHtml()
  }
  recognizeInk(strokes, context).then(
    valid => {
      if (!box.isConnected || !modal.open) return
      if (!valid.length) {
        status.textContent = en(
          'No usable result. Try selecting just one line.',
          'Lecture incertaine. Encadre une seule ligne.'
        )
        return
      }
      if (!box.value) box.value = valid[0]
      render()
      status.textContent = context.length
        ? en('Variables from this page · ', 'Variables de la page · ') + context.slice(0, 8).join(', ')
        : ''
      // Each option shows its formula and, when it can be plotted, a small curve; a click shows its graph below.
      if (valid.length > 1)
        for (let t of valid.slice(0, 4)) {
          let opt = document.createElement('button')
          opt.type = 'button'
          opt.className = 'subtle'
          opt.dataset.tex = t
          opt.onclick = () => {
            box.value = t
            render()
            $('#texGraph')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
          }
          const tex = document.createElement('span')
          katex.render(t, tex, { trust: false, maxSize: 8, maxExpand: 500, throwOnError: false })
          opt.appendChild(tex)
          const spark = texSpark(t)
          if (spark) opt.appendChild(spark)
          choices.appendChild(opt)
        }
      render()
    },
    e => box.isConnected && fail(e.missing)
  )
}
// Message of a copy without the formula model, with the link to the files and the import button.
function modelMissingHtml() {
  return (
    en(
      'This copy of Amplio Whiteboard comes without the formula model. Download encoder_int8.onnx, decoder_int8.onnx and vocab.json from ',
      'Cette copie d’Amplio Whiteboard n’a pas le modèle de lecture des formules. Télécharge encoder_int8.onnx, decoder_int8.onnx et vocab.json depuis '
    ) +
    '<a href="' +
    MODEL_PAGE +
    '" target="_blank" rel="noopener">' +
    en('the ink-on page', 'la page d’ink-on') +
    '</a>' +
    en(', then import them (once).', ', puis importe-les (une seule fois).') +
    b('modelImport', 'upload', en('Import the model', 'Importer le modèle'), 'subtle')
  )
}
// Strokes (lists of [x, y]) → the model's input: moved to the origin and scaled to the size it was trained on.
function inkStrokes(lines, w = 3) {
  const bb = boxOf(lines),
    m = Math.min(950 / Math.max(1, bb.w), 105 / Math.max(1, bb.h), 4)
  return lines.map(l => {
    const points = l.map(([x, y]) => ({ x: (x - bb.left) * m, y: (y - bb.top) * m }))
    if (points.length === 1) points.push({ x: points[0].x + 0.4, y: points[0].y })
    return { points, lineWidth: Math.max(2.5, Math.min(5, w * m)) }
  })
}
// Local recognition in the worker (engine/recognizer.js) → LaTeX options that KaTeX can render, best first.
// A newer request replaces a pending one. Rejects with e.missing when this copy has no model.
function recognizeInk(strokes, context = []) {
  return new Promise((resolve, reject) => {
    const fail = missing => {
      modelWorker?.terminate()
      modelWorker = null
      reject(Object.assign(Error('formula model'), { missing }))
    }
    if (modelWorker?.pending) {
      modelWorker.terminate()
      modelWorker = null
    }
    try {
      modelWorker ??= new Worker('engine/recognizer.js', { type: 'module' })
    } catch {
      return fail(false)
    }
    const job = modelWorker
    job.pending = true
    const timeout = setTimeout(() => {
      if (job === modelWorker && job.pending) fail(false)
    }, 60000)
    job.onerror = () => {
      clearTimeout(timeout)
      fail(false)
    }
    job.onmessage = e => {
      clearTimeout(timeout)
      job.pending = false
      job.onmessage = job.onerror = null
      if (e.data.error) {
        console.warn(e.data.error)
        return fail(String(e.data.error).includes('model-missing'))
      }
      resolve(
        e.data.options.filter(t => {
          try {
            katex.renderToString(t, { throwOnError: true, trust: false, maxSize: 8, maxExpand: 500 })
            return true
          } catch {
            return false
          }
        })
      )
    }
    job.postMessage({ strokes, context })
  })
}

// ——— Handwriting pad: write with the pen (or the mouse) where one would type ———
// A small box below a field (the grapher's input, a text on the board): the strokes are read after a short pause
// and up to four readings are offered; a click on one hands it to pick(), then the box is ready for the next one.
// math: options shown as formulas; otherwise as plain text (inkPlain). The grip at the bottom right resizes it.
let inkPadNow = null
function inkPadClose() {
  inkPadNow?.remove()
  inkPadNow = null
}
function inkPad({ host, anchor, math = true, pick, context = [] }) {
  inkPadClose()
  const pad = document.createElement('div')
  pad.className = 'float inkPad'
  pad.innerHTML =
    '<div class="inkPadHead"><b>' +
    en('Write by hand', 'Écrire à la main') +
    '</b>' +
    btn('inkClear', 'trash', en('Clear', 'Effacer'), 'i', '', '', 17) +
    btn('inkClose', 'close', en('Close', 'Fermer'), 'i', '', '', 17) +
    '</div><canvas></canvas><div class="inkPadChoices" role="status"><small>' +
    (math
      ? en('Write the formula, then pick the right reading.', 'Écris la formule, puis choisis la bonne lecture.')
      : en(
          'Write a word or a formula, then pick the right reading.',
          'Écris un mot ou une formule, puis choisis la bonne lecture.'
        )) +
    '</small></div><i class="inkPadGrip" aria-hidden="true"></i>'
  host.append(pad)
  inkPadNow = pad
  const cv = pad.querySelector('canvas'),
    g = cv.getContext('2d'),
    out = pad.querySelector('.inkPadChoices'),
    lines = []
  let cur = null,
    box = null,
    timer = 0,
    seq = 0
  // Place: below the anchor, inside the host.
  const parent = pad.offsetParent || host,
    pr = parent.getBoundingClientRect(),
    ar = anchor.getBoundingClientRect()
  pad.style.left = clamp(ar.left - pr.left, 6, Math.max(6, parent.clientWidth - pad.offsetWidth - 6)) + 'px'
  pad.style.top = clamp(ar.bottom - pr.top + 8, 6, Math.max(6, parent.clientHeight - pad.offsetHeight - 6)) + 'px'
  function draw() {
    const r = cv.getBoundingClientRect(),
      d = devicePixelRatio || 1
    if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) {
      cv.width = Math.round(r.width * d)
      cv.height = Math.round(r.height * d)
    }
    g.setTransform(d, 0, 0, d, 0, 0)
    g.clearRect(0, 0, r.width, r.height)
    g.lineCap = g.lineJoin = 'round'
    g.lineWidth = 2.6
    g.strokeStyle = getComputedStyle(pad).color
    for (const l of lines) {
      g.beginPath()
      g.moveTo(l[0][0], l[0][1])
      for (const [x, y] of l) g.lineTo(x, y)
      if (l.length === 1) g.lineTo(l[0][0] + 0.1, l[0][1])
      g.stroke()
    }
  }
  const at = e => [e.clientX - box.left, e.clientY - box.top]
  // The pad never takes the focus: the field it writes into keeps it (a text on the board stays open).
  pad.onpointerdown = e => e.preventDefault()
  cv.onpointerdown = e => {
    e.preventDefault()
    cv.setPointerCapture(e.pointerId)
    clearTimeout(timer)
    box = cv.getBoundingClientRect()
    cur = [at(e)]
    lines.push(cur)
    draw()
  }
  cv.onpointermove = e => {
    if (!cur) return
    for (const c of e.getCoalescedEvents?.() || [e]) cur.push(at(c))
    draw()
  }
  cv.onpointerup = cv.onpointercancel = () => {
    if (!cur) return
    cur = null
    timer = setTimeout(read, 700)
  }
  function status(text) {
    out.innerHTML = '<small>' + text + '</small>'
  }
  function read() {
    if (!lines.length) return
    const n = ++seq
    status(esc(en('Reading…', 'Lecture…')))
    recognizeInk(inkStrokes(lines), context).then(
      options => {
        if (n !== seq || !pad.isConnected) return
        const seen = new Set(),
          list = []
        for (const t of options) {
          const v = math ? t : inkPlain(t)
          if (!v || seen.has(v)) continue
          seen.add(v)
          list.push([t, v])
        }
        if (!list.length) return status(esc(en('Not read. Write a little bigger.', 'Pas lu. Écris un peu plus grand.')))
        out.innerHTML = ''
        for (const [t, v] of list.slice(0, 4)) {
          const opt = document.createElement('button')
          opt.type = 'button'
          opt.className = 'subtle inkChoice'
          if (math) katex.render(t, opt, { trust: false, maxSize: 8, maxExpand: 500, throwOnError: false })
          else opt.textContent = v
          opt.onclick = () => {
            if (pick(v, t) === false) return
            lines.length = 0
            draw()
            status(esc(en('Done. Write the next one, or close.', 'C’est fait. Écris la suite, ou ferme.')))
          }
          out.append(opt)
        }
      },
      e => {
        if (n !== seq || !pad.isConnected) return
        if (!e.missing) return status(esc(en('Model unavailable. Try again.', 'Modèle indisponible. Réessaie.')))
        out.innerHTML = '<small>' + modelMissingHtml() + '</small>'
        out.querySelector('[data-a=modelImport]').onclick = ev => {
          ev.stopPropagation()
          pickModel()
        }
      }
    )
  }
  pad.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a
    if (a === 'inkClose') inkPadClose()
    else if (a === 'inkClear') {
      seq++
      lines.length = 0
      draw()
      status('')
    } else return
    e.stopPropagation()
  }
  // Resize from the grip; the canvas follows.
  const grip = pad.querySelector('.inkPadGrip')
  grip.onpointerdown = e => {
    e.preventDefault()
    e.stopPropagation()
    grip.setPointerCapture(e.pointerId)
    const w0 = pad.offsetWidth,
      h0 = pad.offsetHeight,
      x0 = e.clientX,
      y0 = e.clientY
    grip.onpointermove = m => {
      pad.style.width = clamp(w0 + m.clientX - x0, 260, Math.min(980, innerWidth - 20)) + 'px'
      pad.style.height = clamp(h0 + m.clientY - y0, 170, Math.min(640, innerHeight - 20)) + 'px'
      draw()
    }
    grip.onpointerup = grip.onpointercancel = () => (grip.onpointermove = grip.onpointerup = null)
  }
  requestAnimationFrame(draw)
  return pad
}
// A reading as plain text for the board: maths in Unicode, simple exponents and indices as ² or ₂, the letters
// the model reads one by one joined into a word.
function inkPlain(tex) {
  let s = typeof texMath === 'function' ? texMath(tex) : tex
  const sup = { '+': '⁺', '−': '⁻', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ' },
    sub = { '+': '₊', '−': '₋', '-': '₋', '=': '₌', '(': '₍', ')': '₎' }
  const small = (t, up) => {
    const out = [...t].map(c => (/\d/.test(c) ? (up ? '⁰¹²³⁴⁵⁶⁷⁸⁹' : '₀₁₂₃₄₅₆₇₈₉')[+c] : (up ? sup : sub)[c]))
    return out.every(Boolean) ? out.join('') : (up ? '^' : '_') + (t.length > 1 ? '(' + t + ')' : t)
  }
  for (let k = 0; k < 8 && /[\x01\x02]/.test(s); k++)
    s = s.replace(/([\x01\x02])([^\x01\x02\x03]*)\x03/g, (m, kind, t) => small(t, kind === '\x01'))
  return s
    .replace(/[\x01-\x03]/g, '')
    .replace(/(?<=[\p{L}\d]) (?=[\p{L}\d])/gu, '')
    .trim()
}
// Small curve of a plottable option: the curve over [−5, 5] (or around the bounds of an integral), no grid or legend.
function texSpark(t) {
  const plot = texPlot(t),
    F = plot && plotTry(plot.src)?.f
  if (!F) return null
  const W = 112,
    H = 46,
    d = devicePixelRatio || 1,
    canvas = document.createElement('canvas')
  canvas.width = W * d
  canvas.height = H * d
  canvas.className = 'texSpark'
  canvas.setAttribute('aria-hidden', 'true')
  const I = plot.integ,
    lo = I ? Math.min(I.a, I.b) : -5,
    hi = I ? Math.max(I.a, I.b) : 5,
    span = Math.max(hi - lo, 1e-3),
    x0 = lo - (I ? span * 0.25 : 0),
    x1 = hi + (I ? span * 0.25 : 0)
  const ys = []
  for (let i = 0; i <= 80; i++) {
    const y = F(x0 + ((x1 - x0) * i) / 80)
    if (Number.isFinite(y)) ys.push(y)
  }
  if (!ys.length) return null
  ys.sort((a, b) => a - b)
  const ymin = Math.min(0, ys[Math.floor(ys.length * 0.05)]),
    ymax = Math.max(0, ys[Math.ceil(ys.length * 0.95) - 1]),
    ux = W / (x1 - x0)
  const unit = Math.max(ux / 10, Math.min(ux, (H - 6) / Math.max(ymax - ymin, 1e-3)))
  const objs = [{ kind: 'fn', name: 'f', src: plot.src, color: geoFnColor }]
  if (I) objs.push({ kind: 'integ', name: null, f: 'f', a: I.a, b: I.b, quiet: true })
  const c = canvas.getContext('2d')
  c.scale(d, d)
  geoDraw(c, 0, 0, W, H, { cx: (x0 + x1) / 2, cy: (ymin + ymax) / 2, unit, grid: false, objs }, isNight(), {
    alpha: 1,
    legend: false,
    bare: true,
    k: 0.5
  })
  return canvas
}
async function copyTex() {
  const box = $('#tex')
  box.select()
  if (!box.value.trim()) return
  try {
    await navigator.clipboard.writeText(box.value)
    $('#copyResult').textContent = en('Copied', 'Copié')
  } catch {
    $('#copyResult').textContent = en('Use Ctrl+C to copy.', 'Utilise Ctrl+C pour copier.')
  }
}
