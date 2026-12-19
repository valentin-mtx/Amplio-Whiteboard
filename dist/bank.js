// Exercise bank: exercises.json is built from the course sheets by tools/fiches/exercices.cjs.
// Keyword search for the Programme window, and 'note' board items: an exercise statement pasted on the board,
// {type:'note',title,text,pts:[[L,T],[R,B]],cap:{w},color}. Its text is plain Unicode with script markers
// (\x01 superscript, \x02 subscript, \x03 end), so it draws on any canvas and exports like the rest of the board.
Object.assign(paths, { search: 'M16.5 16.5 21 21M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0' })
const bankLevels = {
  '6e': '6e',
  '5e': '5e',
  '4e': '4e',
  '3e': '3e',
  seconde: '2de',
  'premiere-tronc-commun': '1es',
  'premiere-specialite': '1spe',
  'terminale-specialite': 'tspe',
  'maths-complementaires': 'tcomp',
  'maths-expertes': 'texp'
}
const bankOrder = Object.keys(bankLevels)
let bank = null,
  bankLoad = null
function loadBank() {
  bankLoad ??= fetch('exercises.json')
    .then(r => {
      if (!r.ok) throw Error('HTTP ' + r.status)
      return r.json()
    })
    .then(list => {
      bank = list.map((e, id) => ({ ...e, id, idx: bankIndex(e) }))
      return bank
    })
    .catch(e => {
      bankLoad = null
      throw e
    })
  return bankLoad
}
function bankLevelName(lv) {
  const l = CURRICULA.fr.groups.flatMap(g => g.levels).find(x => x.id === bankLevels[lv])
  return l ? pick2(l.name) : lv
}
// Search: accents and case ignored, every word of the query must start a word of the exercise.
const fold = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
const bankStop = new Set([
  'de',
  'la',
  'le',
  'les',
  'des',
  'du',
  'et',
  'a',
  'en',
  'un',
  'une',
  'd',
  'l',
  'au',
  'aux',
  'sur',
  'pour',
  'avec',
  'par',
  'the',
  'of',
  'and',
  'with'
])
// Notation that the words of the text do not say: P_B(A) is a conditional probability, \dfrac a fraction…
const bankHints = [
  [/P_\{?[A-Z]/, 'sachant conditionnelle conditionnelles arbre'],
  [/\\[dt]?frac/, 'fraction fractions quotient'],
  [/\\sqrt/, 'racine racines'],
  [/\\int/, 'integrale integrales aire'],
  [/\\vec|\\overrightarrow/, 'vecteur vecteurs'],
  [/\\lim/, 'limite limites'],
  [/\\ln/, 'logarithme ln'],
  [/e\^/, 'exponentielle exp'],
  [/\\d?binom/, 'combinaison combinaisons binomial binomiale'],
  [/\\(cos|sin|tan)\b/, 'trigonometrie trigo'],
  [/\\overline\{[A-Z]\}/, 'contraire evenement'],
  [/\\cap|\\cup/, 'intersection reunion evenement'],
  [/\\begin\{pmatrix\}/, 'matrice matrices'],
  [/\^\{?2/, 'carre carres'],
  [/\\widehat/, 'angle angles']
]
function bankWords(s) {
  return fold(s)
    .replace(/\\[a-z]+/g, ' ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}
function bankIndex(e) {
  const raw = e.text + ' ' + e.sol
  let extra = bankHints
    .filter(([r]) => r.test(raw))
    .map(h => h[1])
    .join(' ')
  return {
    title: bankWords(e.title),
    sheet: bankWords(e.sheet),
    text: bankWords(e.text + ' ' + extra),
    lv: fold(e.lv + ' ' + bankLevelName(e.lv) + ' ' + bankLevels[e.lv])
  }
}
const bankLevelWords = {
  '6e': ['6e', '6eme', 'sixieme'],
  '5e': ['5e', '5eme', 'cinquieme'],
  '4e': ['4e', '4eme', 'quatrieme'],
  '3e': ['3e', '3eme', 'troisieme', 'brevet'],
  seconde: ['2de', 'seconde', '2nde'],
  'premiere-tronc-commun': ['tronc'],
  'premiere-specialite': ['1re', '1ere', 'premiere', 'spe'],
  'terminale-specialite': ['terminale', 'tle', 'tale'],
  'maths-complementaires': ['complementaires', 'complementaire', 'compl'],
  'maths-expertes': ['expertes', 'expert']
}
function bankSearch(query) {
  if (!bank) return []
  let words = bankWords(query).filter(w => !bankStop.has(w)),
    levels = new Set()
  words = words.filter(w => {
    const hit = Object.entries(bankLevelWords)
      .filter(([, list]) => list.includes(w))
      .map(([lv]) => lv)
    if (w === 'premiere') hit.push('premiere-tronc-commun')
    if (w === 'terminale' || w === 'tle') hit.push('maths-complementaires', 'maths-expertes')
    hit.forEach(lv => levels.add(lv))
    return !hit.length
  })
  if (!words.length && !levels.size) return []
  const out = []
  for (const e of bank) {
    if (levels.size && !levels.has(e.lv)) continue
    let score = 0,
      ok = true
    for (const w of words) {
      const t = e.idx.title.some(x => x.startsWith(w)),
        s = e.idx.sheet.some(x => x.startsWith(w)),
        x = t || s || e.idx.text.some(x => x.startsWith(w))
      if (!x) {
        ok = false
        break
      }
      score += (t ? 3 : 0) + (s ? 2 : 0) + 1
    }
    if (ok) out.push({ e, score })
  }
  return out
    .sort((a, b) => bankOrder.indexOf(a.e.lv) - bankOrder.indexOf(b.e.lv) || b.score - a.score || a.e.id - b.e.id)
    .map(r => r.e)
}
// Text of an exercise for the HTML windows: escaped prose, KaTeX for $…$ and $$…$$.
function texHtml(s) {
  return String(s ?? '')
    .split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/)
    .map(part => {
      const display = part.startsWith('$$'),
        m = display ? part.slice(2, -2) : part.startsWith('$') && part.length > 1 ? part.slice(1, -1) : null
      if (m == null) return esc(part).replace(/\n/g, '<br>')
      try {
        return katex.renderToString(m, {
          throwOnError: false,
          trust: false,
          maxSize: 8,
          maxExpand: 500,
          displayMode: display
        })
      } catch {
        return esc(part)
      }
    })
    .join('')
}

// ——— LaTeX → readable Unicode for the board ———
const texSym = {
  times: '×',
  div: '÷',
  cdot: '·',
  cdotp: '·',
  le: '≤',
  leq: '≤',
  leqslant: '≤',
  ge: '≥',
  geq: '≥',
  geqslant: '≥',
  ne: '≠',
  neq: '≠',
  approx: '≈',
  pm: '±',
  mp: '∓',
  infty: '∞',
  in: '∈',
  ni: '∋',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  setminus: '∖',
  emptyset: '∅',
  varnothing: '∅',
  to: '→',
  rightarrow: '→',
  longrightarrow: '⟶',
  leftarrow: '←',
  Rightarrow: '⇒',
  Longrightarrow: '⇒',
  Leftrightarrow: '⇔',
  iff: '⇔',
  mapsto: '↦',
  longmapsto: '↦',
  nearrow: '↗',
  searrow: '↘',
  forall: '∀',
  exists: '∃',
  circ: '∘',
  degree: '°',
  angle: '∠',
  parallel: '∥',
  perp: '⊥',
  ldots: '…',
  dots: '…',
  dotsc: '…',
  cdots: '⋯',
  dotsb: '⋯',
  vdots: '⋮',
  prime: '′',
  equiv: '≡',
  sim: '∼',
  simeq: '≃',
  propto: '∝',
  neg: '¬',
  land: '∧',
  lor: '∨',
  wedge: '∧',
  vee: '∨',
  star: '⋆',
  ast: '∗',
  bullet: '•',
  square: '□',
  triangle: '△',
  partial: '∂',
  nabla: '∇',
  ell: 'ℓ',
  ll: '≪',
  gg: '≫',
  oplus: '⊕',
  otimes: '⊗',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  vartheta: 'θ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Sigma: 'Σ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  int: '∫',
  sum: 'Σ',
  prod: '∏',
  lim: 'lim',
  ln: 'ln',
  log: 'log',
  exp: 'exp',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  max: 'max',
  min: 'min',
  inf: 'inf',
  sup: 'sup',
  det: 'det',
  gcd: 'pgcd',
  arccos: 'arccos',
  arcsin: 'arcsin',
  arctan: 'arctan',
  quad: '  ',
  qquad: '    ',
  ',': ' ',
  ';': ' ',
  ':': ' ',
  '!': '',
  ' ': ' ',
  '%': '%',
  '{': '{',
  '}': '}',
  $: '$',
  '&': '&',
  _: '_',
  '#': '#',
  '|': '‖',
  lvert: '|',
  rvert: '|',
  vert: '|',
  mid: ' | ',
  lbrace: '{',
  rbrace: '}',
  langle: '⟨',
  rangle: '⟩',
  lfloor: '⌊',
  rfloor: '⌋',
  backslash: '\\'
}
const texNamed = new Set([
  'lim',
  'ln',
  'log',
  'exp',
  'sin',
  'cos',
  'tan',
  'max',
  'min',
  'inf',
  'sup',
  'det',
  'gcd',
  'arccos',
  'arcsin',
  'arctan'
])
const texSkip = new Set([
  'left',
  'right',
  'big',
  'Big',
  'bigg',
  'Bigg',
  'bigl',
  'bigr',
  'Bigl',
  'Bigr',
  'displaystyle',
  'textstyle',
  'limits',
  'nolimits',
  'middle'
])
const texScript = '𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵'
function texMath(s, script = false) {
  s = String(s ?? '')
  let out = '',
    i = 0
  const arg = () => {
    while (s[i] === ' ') i++
    if (s[i] === '{') {
      let d = 0,
        j = i
      for (; j < s.length; j++) {
        if (s[j] === '{') d++
        else if (s[j] === '}' && !--d) break
      }
      const r = s.slice(i + 1, j)
      i = j + 1
      return r
    }
    if (s[i] === '\\') {
      const m = s.slice(i).match(/^\\([a-zA-Z]+|.)/)
      i += m ? m[0].length : 1
      return m ? m[0] : ''
    }
    return s[i++] ?? ''
  }
  // Brackets around a part of a fraction only when an operator shows outside its own brackets.
  const wrap = v => {
    let t = v.replace(/\x01[^\x03]*\x03|\x02[^\x03]*\x03/g, '')
    for (let n; (n = t.replace(/\([^()]*\)/g, '')) !== t;) t = n
    return /[+−±=×÷<>≤≥ ]/.test(t.trim()) ? '(' + v + ')' : v
  }
  const matrix = (body, open, close) =>
    open +
    body
      .split(/\\\\/)
      .map(row =>
        row
          .split('&')
          .map(c => texMath(c, script).trim())
          .join(' ')
      )
      .join(' ; ') +
    close
  while (i < s.length) {
    const ch = s[i]
    if (ch === '\\') {
      const m = s.slice(i).match(/^\\([a-zA-Z]+|.)/)
      i += m[0].length
      const name = m[1]
      if (texSkip.has(name)) {
        if ((name === 'left' || name === 'right') && s[i] === '.') i++
        continue
      }
      if (name === 'begin') {
        const env = arg(),
          end = '\\end{' + env + '}',
          j = s.indexOf(end, i),
          body = s.slice(i, j < 0 ? s.length : j)
        i = j < 0 ? s.length : j + end.length
        out +=
          env === 'cases'
            ? '{ ' + matrix(body, '', '')
            : env === 'pmatrix'
              ? matrix(body, '(', ')')
              : env === 'bmatrix'
                ? matrix(body, '[', ']')
                : matrix(body, '', '')
        continue
      }
      if (name in texSym) {
        out += texSym[name]
        if (texNamed.has(name)) {
          let j = i
          while (s[j] === ' ') j++
          if (/[a-zA-Z\\]/.test(s[j] || '')) out += ' '
        }
        continue
      }
      switch (name) {
        case 'frac':
        case 'dfrac':
        case 'tfrac': {
          const a = texMath(arg(), script),
            b = texMath(arg(), script)
          out += wrap(a) + '/' + wrap(b)
          continue
        }
        case 'sqrt': {
          let n = ''
          if (s[i] === '[') {
            const j = s.indexOf(']', i)
            n = s.slice(i + 1, j)
            i = j + 1
          }
          const a = texMath(arg(), script)
          out += (n ? '\x01' + n + '\x03' : '') + '√' + wrap(a)
          continue
        }
        case 'text':
        case 'textrm':
        case 'textbf':
        case 'textit':
        case 'mbox':
        case 'textup':
          out += arg().replace(/\{,\}/g, ',').replace(/[{}]/g, '')
          continue
        case 'mathrm':
        case 'mathbf':
        case 'mathit':
        case 'operatorname':
          out += texMath(arg(), true)
          continue
        case 'mathbb': {
          const a = arg()
          out += { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', D: '𝔻', P: 'ℙ', E: '𝔼' }[a] || a
          continue
        }
        case 'mathcal':
        case 'mathscr': {
          const a = arg()
          out += [...a].map(c => (/[A-Z]/.test(c) ? [...texScript][c.charCodeAt(0) - 65] : c)).join('')
          continue
        }
        case 'vec':
        case 'overrightarrow': {
          const a = texMath(arg(), true)
          out += a + '⃗'
          continue
        }
        case 'overline':
        case 'bar': {
          const a = texMath(arg(), true)
          out += [...a].map(c => c + '̅').join('')
          continue
        }
        case 'widehat':
        case 'hat': {
          const a = [...texMath(arg(), true)],
            k = a.length >> 1
          a[k] += '̂'
          out += a.join('')
          continue
        }
        case 'binom':
        case 'dbinom':
        case 'tbinom': {
          const a = texMath(arg(), true),
            b = texMath(arg(), true)
          out += '(' + a + ' parmi ' + b + ')'
          continue
        }
        default:
          out += name
      }
      continue
    }
    if (ch === '^' || ch === '_') {
      i++
      const a = texMath(arg(), true)
      if (ch === '^' && (a === '∘' || a === 'circ')) out += '°'
      else if (ch === '^' && /^′+$/.test(a)) out += a
      else out += (ch === '^' ? '\x01' : '\x02') + a + '\x03'
      continue
    }
    if (ch === '{') {
      out += texMath(arg(), script)
      continue
    }
    i++
    if (ch === '}' || ch === ' ' || ch === '\n' || ch === '\t') continue
    out += ch === '~' ? ' ' : ch === '-' ? '−' : ch === "'" ? '′' : ch
  }
  return script ? out : texSpace(out)
}
// Spaces around relations and binary operators, outside exponents and indices.
function texSpace(s) {
  let out = '',
    depth = 0
  const rel = '=<>≤≥≈≠⇔⇒→∈∉⊂∪∩×÷≡∼',
    bin = '+−±'
  for (let k = 0; k < s.length; k++) {
    const c = s[k]
    if (c === '\x01' || c === '\x02') depth++
    else if (c === '\x03') depth = Math.max(0, depth - 1)
    if (!depth && rel.includes(c)) {
      out = out.replace(/ +$/, '') + ' ' + c + ' '
      continue
    }
    if (!depth && bin.includes(c)) {
      const prev = out.replace(/ +$/, '').at(-1)
      // Combining marks (overline, arrow, hat) are listed alone on purpose: a mark ends an operand.
      // eslint-disable-next-line no-misleading-character-class
      if (prev && /[\p{L}\p{N})\]|\x03′!°%̅⃗̂]/u.test(prev)) {
        out = out.replace(/ +$/, '') + ' ' + c + ' '
        continue
      }
    }
    if (c === ' ' && out.endsWith(' ')) continue
    out += c
  }
  return out
    .replace(/ +(?=[,;.)\]])/g, '')
    .replace(/([([]) +/g, '$1')
    .trim()
}
// Statement with $…$ math → note text: prose kept, math converted.
function texRich(text) {
  return String(text ?? '')
    .split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/)
    .map(part =>
      part.startsWith('$$')
        ? '\n' + texMath(part.slice(2, -2)) + '\n'
        : part.startsWith('$') && part.length > 1
          ? texMath(part.slice(1, -1))
          : part
    )
    .join('')
    .replace(/\n{3,}/g, '\n\n')
}

// ——— Note items on the board ———
const NOTE_W = 640,
  noteCache = new WeakMap()
let noteGauge = null,
  noteEpoch = 0
document.fonts?.ready.then(() => {
  noteEpoch++
  requestPaint?.()
})
const noteFont = (level, bold, size = 21) =>
  (bold ? '700 ' : '400 ') + (level ? size * 0.69 : size) + 'px DM, Arial, sans-serif'
// Lines of runs {t,lv,x}: lv 0 normal, 1 superscript, −1 subscript. Words wrap at NOTE_W − padding.
function noteWrap(g, text, maxW, bold, size = 21) {
  const lines = [],
    space = ((g.font = noteFont(0, bold, size)), g.measureText(' ').width)
  let stack = []
  for (const para of String(text).split('\n')) {
    let line = [],
      x = 0
    for (const word of para.split(' ')) {
      const runs = []
      let w = 0,
        cur = ''
      const flush = () => {
        if (!cur) return
        const lv = stack.at(-1) || 0
        g.font = noteFont(lv, bold, size)
        const width = g.measureText(cur).width
        runs.push({ t: cur, lv, dx: w })
        w += width
        cur = ''
      }
      for (const ch of word) {
        if (ch === '\x01' || ch === '\x02') {
          flush()
          stack.push(ch === '\x01' ? 1 : -1)
        } else if (ch === '\x03') {
          flush()
          stack.pop()
        } else cur += ch
      }
      flush()
      if (!runs.length && !word) continue
      if (line.length && x + space + w > maxW) {
        lines.push(line)
        line = []
        x = 0
      }
      const at = line.length ? x + space : x
      for (const r of runs) line.push({ ...r, x: at + r.dx })
      x = at + w
    }
    lines.push(line)
  }
  return lines
}
// A note can also show its solution (red, below the statement): o.sol, o.show.s. Its tools o.hints [{t,s,f,st}]
// open in a separate card fixed on screen (o.show.h, place o.tip {x,y,w} in px of #room, see renderPins).
// Rows {line, kind, bold, size, x (from the note's left edge), y (baseline)} are laid out once per state.
const noteInk = dark => ({
  title: dark ? '#5b9bff' : blue,
  sol: dark ? '#ff8a80' : '#c62828',
  solBar: dark ? '#ff6b6b' : '#e03131'
})
function noteLayout(o) {
  const withSol = !!(o.show?.s && o.sol)
  const key = [o.text, o.title, noteEpoch, o.cap?.w, withSol, fr].join('\x04'),
    hit = noteCache.get(o)
  if (hit && hit.key === key && hit.sol === o.sol) return hit
  noteGauge ??= document.createElement('canvas').getContext('2d')
  const W = o.cap?.w || NOTE_W,
    pad = 20,
    inner = W - 2 * pad,
    lh = 31,
    th = 33,
    rows = [],
    boxes = []
  let y = pad
  const put = (lines, kind, bold, step, x = pad, size = 21) => {
    for (const line of lines) {
      rows.push({ line, kind, bold, size, x, y: y + (size > 18 ? 23 : 18) })
      y += step
    }
  }
  const head = o.title ? noteWrap(noteGauge, o.title, inner - 34, true) : []
  put(head, 'title', true, th)
  if (head.length) y += 8
  put(noteWrap(noteGauge, o.text, inner, false), 'body', false, lh)
  if (withSol) {
    y += 12
    const top = y
    y += 6
    put(noteWrap(noteGauge, en('Solution', 'Corrigé'), W - 2 * pad, true), 'sol', true, th, pad + 10)
    put(noteWrap(noteGauge, o.sol, W - 2 * pad - 12, false), 'sol', false, lh, pad + 10)
    y += 4
    boxes.push({ kind: 'sol', x: pad - 8, w: 3, top, bottom: y })
  }
  const H = y + pad - 6
  const out = { key, sol: o.sol, W, H, pad, rows, boxes, pin: { x: W - pad - 28, y: 8, w: 30, h: 32 } }
  noteCache.set(o, out)
  return out
}
// Push pin, the same drawing on the board and in the buttons: white when the note is free, red when pinned.
const PIN_PATH =
  'M8.5 2.5h7a1.2 1.2 0 0 1 0 2.4H15v5.2l3.3 3.6v1.8H5.7v-1.8L9 10.1V4.9h-.5a1.2 1.2 0 0 1 0-2.4ZM11.1 15.5h1.8v5.2L12 22.5l-.9-1.8Z'
const pinTone = pinned => (pinned ? { fill: '#e03131', edge: '#8f1d1d' } : { fill: '#ffffff', edge: '#3a3a3a' })
function pinIcon(pinned, size = 18) {
  const t = pinTone(pinned)
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24"><path d="' +
    PIN_PATH +
    '" transform="rotate(35 12 12)" fill="' +
    t.fill +
    '" stroke="' +
    t.edge +
    '" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  )
}
let pinShape = null
function notePin(c, x, y, pinned) {
  pinShape ??= new Path2D(PIN_PATH)
  const t = pinTone(pinned)
  c.save()
  c.translate(x, y)
  c.scale(30 / 24, 30 / 24)
  c.translate(12, 12)
  c.rotate((35 * Math.PI) / 180)
  c.translate(-12, -12)
  c.fillStyle = t.fill
  c.strokeStyle = t.edge
  c.lineWidth = 1.5
  c.lineJoin = 'round'
  c.fill(pinShape)
  c.stroke(pinShape)
  c.restore()
}
// screen: the board on screen, which also shows the pin button in the top right corner.
function drawNote(c, o, dark, screen = false) {
  const L = noteLayout(o),
    [x0, y0] = o.pts[0],
    k = (o.pts[1][0] - x0) / L.W,
    tone = noteInk(dark)
  c.save()
  c.translate(x0, y0)
  c.scale(k, k)
  c.beginPath()
  if (c.roundRect) c.roundRect(0, 0, L.W, L.H, 12)
  else c.rect(0, 0, L.W, L.H)
  c.fillStyle = dark ? '#191919e6' : '#ffffffe6'
  c.fill()
  c.lineWidth = 1.2
  c.strokeStyle = dark ? '#ffffff2e' : '#1d233033'
  c.stroke()
  c.fillStyle = tone.title
  c.fillRect(0, 14, 4, Math.min(L.H - 28, 33 * Math.max(1, L.rows.filter(r => r.kind === 'title').length) + 10))
  for (const b of L.boxes) {
    c.fillStyle = tone.solBar
    c.fillRect(b.x, b.top, 3, b.bottom - b.top)
  }
  c.textBaseline = 'alphabetic'
  c.textAlign = 'left'
  const body = dark && o.color === ink ? '#ffffff' : o.color || '#000'
  for (const r of L.rows) {
    const col = r.kind === 'title' ? tone.title : r.kind === 'body' ? body : tone[r.kind],
      f = r.size / 21
    for (const run of r.line) {
      c.font = noteFont(run.lv, r.bold, r.size)
      c.fillStyle = col
      c.fillText(run.t, r.x + run.x, r.y + (run.lv > 0 ? -9 * f : run.lv < 0 ? 5 * f : 0))
    }
  }
  // Strokes written on the exercise (o.ink, in note units), kept inside the card.
  if (o.ink?.length) {
    c.save()
    c.beginPath()
    c.rect(0, 0, L.W, L.H)
    c.clip()
    for (const it of o.ink) draw(c, it)
    c.restore()
  }
  if (screen) notePin(c, L.pin.x, L.pin.y, false)
  c.restore()
}
// Size of a note after its solution is shown or hidden: same top left corner and same scale k
// (board units per note unit), so the statement keeps its size.
function noteFit(o, k) {
  const L = noteLayout(o),
    [x0, y0] = o.pts[0],
    r = v => Math.round(v * 10) / 10
  k ??= (o.pts[1][0] - x0) / L.W
  o.pts = [
    [x0, y0],
    [r(x0 + L.W * k), r(y0 + L.H * k)]
  ]
}
// Pin button of the note under a board point (pinned notes live in their own card).
function noteSpot(o, L, x, y) {
  const r = L.pin
  return x >= r.x - 8 && x <= r.x + r.w + 8 && y >= r.y - 6 && y <= r.y + r.h + 6 ? { o, kind: 'pin' } : null
}
function noteHitAt(p) {
  const items = current().items
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i]
    if (o.type !== 'note' || o.pin) continue
    const [[L, T], [R, B]] = o.pts
    if (p[0] < L || p[0] > R || p[1] < T || p[1] > B) continue
    const lay = noteLayout(o),
      k = (R - L) / lay.W
    return noteSpot(o, lay, (p[0] - L) / k, (p[1] - T) / k)
  }
  return null
}
function noteTap(h) {
  if (h.kind === 'pin') return noteAction('note:pin:' + current().items.indexOf(h.o))
}
// Part of the course a tool of the note links to: 'level/sheet:part'.
function noteCourse(o, h) {
  const [where] = String(o.from || '').split('#'),
    [lv, file] = where.split('/')
  return lv && file && h.s ? lv + '/' + (h.f || file) + ':' + h.s : ''
}
// A card to paste on the board: blue title, text with maths in Unicode, about half the visible width.
function makeNote(title, text, from) {
  const o = {
    type: 'note',
    title,
    text,
    pts: [
      [0, 0],
      [NOTE_W, 100]
    ],
    cap: { w: NOTE_W },
    color: ink,
    w: 0,
    from
  }
  const { H } = noteLayout(o),
    view = room.getBoundingClientRect(),
    w = clamp((0.46 * view.width) / scale, 320, 1400)
  o.pts = [
    [0, 0],
    [Math.round(w), Math.round((H * w) / NOTE_W)]
  ]
  return o
}
const noteHints = e =>
  (e.hints || []).map(h => ({
    t: texRich(h.t),
    ...(h.s && h.st ? { s: h.s, st: texRich(h.st) } : {}),
    ...(h.f ? { f: h.f } : {})
  }))
const noteSol = e => (e.sol ? texRich(e.sol).replace(/\n{2,}/g, '\n') : '')
function exerciseNote(e) {
  const o = makeNote(en('Exercise', 'Exercice') + ' · ' + e.title, texRich(e.text), e.lv + '/' + e.file + '#' + e.n)
  o.hints = noteHints(e)
  o.sol = noteSol(e)
  o.show = {}
  return o
}
// Notes pasted before the tools existed get them from the bank, through their 'level/sheet#number' origin.
async function noteData(o) {
  if (Array.isArray(o.hints) && typeof o.sol === 'string') return
  const m = String(o.from || '').match(/^([^/#]+)\/([^#]+)#(\d+)$/)
  if (!m) return
  try {
    await loadBank()
  } catch {
    return
  }
  const e = bank.find(x => x.lv === m[1] && x.file === m[2] && x.n === +m[3])
  if (!e) return
  if (!Array.isArray(o.hints)) o.hints = noteHints(e)
  if (typeof o.sol !== 'string') o.sol = noteSol(e)
}
// note:hint|sol|pin|delete:<index of the item on the page>, from the bar of a held note or a pinned card.
let noteMenu = null
async function noteAction(a) {
  const [, op, i] = a.split(':'),
    o = current().items[+i]
  if (o?.type !== 'note') return
  if (op === 'delete') {
    noteMenu = null
    return modify(p => p.items.splice(p.items.indexOf(o), 1))
  }
  if (op === 'pin')
    return modify(() => {
      if (o.pin) {
        // Unpinned where it shows now: the card's place on screen becomes its place on the board.
        const L = noteLayout(o),
          x = (o.pin.x - ox) / scale,
          y = (o.pin.y - oy) / scale,
          w = o.pin.w / scale,
          r = v => Math.round(v * 10) / 10
        o.pts = [
          [r(x), r(y)],
          [r(x + w), r(y + (L.H * w) / L.W)]
        ]
        delete o.pin
        toast(en('Unpinned · it stays on the board here', 'Détaché · l’exercice reste ici sur le tableau'))
      } else {
        const w = clamp((o.pts[1][0] - o.pts[0][0]) * scale, 240, Math.max(240, room.clientWidth * 0.6))
        o.pin = {
          x: Math.round(clamp(ox + o.pts[0][0] * scale, 8, room.clientWidth - w - 8)),
          y: Math.round(clamp(oy + o.pts[0][1] * scale, 8, room.clientHeight - 90)),
          w: Math.round(w)
        }
        noteMenu = null
        toast(
          en(
            'Pinned · it stays on screen when the board moves',
            'Épinglé · l’exercice reste à l’écran quand le tableau bouge'
          )
        )
      }
    })
  if (op === 'hint' || op === 'sol') {
    await noteData(o)
    if (op === 'hint' && !o.hints?.length)
      return toast(en('No tools listed for this exercise.', 'Pas d’outils indiqués pour cet exercice.'))
    if (op === 'sol' && !o.sol) return toast(en('No solution for this note.', 'Pas de corrigé pour cette note.'))
    if (op === 'hint')
      return modify(() => {
        o.show = { ...o.show, h: !o.show?.h }
        if (o.show.h) o.tip = tipPlace(o)
      })
    const before = noteLayout(o),
      k = (o.pts[1][0] - o.pts[0][0]) / before.W
    modify(() => {
      o.show = { ...o.show, s: !o.show?.s }
      const after = noteLayout(o)
      noteFit(o, k)
      if (o.pin) o.pin.w = Math.round((o.pin.w * after.W) / before.W)
    })
  }
}
// Bar above a note held by a long press: tools, solution, pin, delete.
function noteBar() {
  let bar = $('#noteBar')
  const i = noteMenu ? current().items.indexOf(noteMenu) : -1
  if (i < 0 || noteMenu.pin || placing || drag) {
    noteMenu = i < 0 || noteMenu?.pin ? null : noteMenu
    bar?.remove()
    return
  }
  const o = noteMenu,
    key = i + ':' + !!o.show?.h + !!o.show?.s + fr
  if (!bar) {
    bar = document.createElement('div')
    bar.id = 'noteBar'
    bar.className = 'float'
    room.append(bar)
  }
  if (bar.dataset.key !== key) {
    bar.dataset.key = key
    bar.innerHTML =
      b(
        'note:hint:' + i,
        'bulb',
        o.show?.h ? en('Hide tools', 'Masquer les outils') : en('Tools', 'Outils'),
        o.show?.h ? 'chosen' : ''
      ) +
      b(
        'note:sol:' + i,
        'check',
        o.show?.s ? en('Hide solution', 'Masquer le corrigé') : en('Solution', 'Corrigé'),
        o.show?.s ? 'chosen' : ''
      ) +
      vr +
      btn('note:pin:' + i, '', en('Pin on screen', 'Épingler à l’écran'), 'i pinBtn', pinIcon(false, 20)) +
      btn('note:delete:' + i, 'trash', en('Remove', 'Retirer'))
  }
  const [[L, T], [, B]] = o.pts,
    w = room.clientWidth,
    top = oy + T * scale - bar.offsetHeight - 10
  bar.style.left = clamp(ox + L * scale, 8, w - bar.offsetWidth - 8) + 'px'
  bar.style.top = (top > 8 ? top : Math.min(room.clientHeight - bar.offsetHeight - 8, oy + B * scale + 10)) + 'px'
}
// Where the tools card opens: right of the note as it shows on screen, else left of it, else over it.
function tipPlace(o) {
  const W = room.clientWidth,
    H = room.clientHeight,
    w = Math.round(clamp(W * 0.24, 250, 340))
  let L, T, R
  if (o.pin) {
    L = o.pin.x
    T = o.pin.y
    R = L + o.pin.w
  } else {
    L = ox + o.pts[0][0] * scale
    T = oy + o.pts[0][1] * scale
    R = ox + o.pts[1][0] * scale
  }
  const x = R + 12 + w <= W - 8 ? R + 12 : L - 12 - w >= 8 ? L - 12 - w : W - w - 8
  return { x: Math.round(clamp(x, 8, W - w - 8)), y: Math.round(clamp(T, 8, Math.max(8, H - 160))), w }
}
// Unicode maths of a note (\x01 superscript, \x02 subscript, \x03 end) as HTML.
function richHtml(t) {
  const stack = []
  let out = ''
  for (const ch of String(t)) {
    if (ch === '\x01' || ch === '\x02') {
      const tag = ch === '\x01' ? 'sup' : 'sub'
      stack.push(tag)
      out += '<' + tag + '>'
    } else if (ch === '\x03') {
      const tag = stack.pop()
      if (tag) out += '</' + tag + '>'
    } else out += esc(ch)
  }
  while (stack.length) out += '</' + stack.pop() + '>'
  return out
}
// Drag an element of #pins (the card itself or its resize grip): onMove(dx,dy), onEnd(moved, up event).
function pinDrag(e, onMove, onEnd) {
  if (e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()
  const el = e.currentTarget,
    x0 = e.clientX,
    y0 = e.clientY
  let moved = false
  el.setPointerCapture(e.pointerId)
  el.onpointermove = m => {
    const dx = m.clientX - x0,
      dy = m.clientY - y0
    if (!moved && Math.hypot(dx, dy) < 5) return
    moved = true
    onMove(dx, dy)
  }
  el.onpointerup = el.onpointercancel = u => {
    el.onpointermove = el.onpointerup = el.onpointercancel = null
    onEnd(moved, u)
  }
}
// Tools of an exercise: a small yellow card of its own, fixed on screen like a pinned note. Drag it by its
// head, resize it from its corner, close it with its cross; each tool links to its part of the course.
function tipCard(box, o, i) {
  if (!o.tip) o.tip = tipPlace(o)
  const W = room.clientWidth,
    H = room.clientHeight,
    w = clamp(o.tip.w, 220, Math.max(220, W - 16))
  const card = document.createElement('div')
  card.className = 'tipNote'
  Object.assign(card.style, {
    left: clamp(o.tip.x, 4, Math.max(4, W - w - 4)) + 'px',
    top: clamp(o.tip.y, 4, Math.max(4, H - 60)) + 'px',
    width: w + 'px'
  })
  const num = String(o.from || '').split('#')[1]
  card.innerHTML =
    '<div class="tipHead">' +
    icon('bulb', 18) +
    '<b>' +
    en('Tools', 'Outils') +
    (num ? ' · ' + en('exercise ', 'exercice ') + esc(num) : '') +
    '</b>' +
    btn('note:hint:' + i, 'close', en('Close', 'Fermer'), 'i', '', '', 15) +
    '</div><ul>' +
    o.hints
      .map(h => {
        const ref = noteCourse(o, h)
        return (
          '<li><b>' +
          richHtml(h.t) +
          '</b>' +
          (ref && h.st
            ? '<button type="button" class="tipLink" data-a="course:' +
              esc(ref) +
              '">' +
              en('Course: ', 'Cours : ') +
              richHtml(h.st) +
              '</button>'
            : '') +
          '</li>'
        )
      })
      .join('') +
    '</ul><i class="pinGrip" aria-hidden="true"></i>'
  box.append(card)
  const old = () => JSON.stringify(current())
  card.querySelector('.tipHead').onpointerdown = e => {
    if (e.target.closest('button')) return
    const snap = old(),
      sx = parseFloat(card.style.left),
      sy = parseFloat(card.style.top)
    pinDrag(
      e,
      (dx, dy) => {
        o.tip.x = Math.round(clamp(sx + dx, 4, room.clientWidth - card.offsetWidth - 4))
        o.tip.y = Math.round(clamp(sy + dy, 4, room.clientHeight - 40))
        card.style.left = o.tip.x + 'px'
        card.style.top = o.tip.y + 'px'
      },
      moved => {
        if (moved) commit(snap)
      }
    )
  }
  card.querySelector('.pinGrip').onpointerdown = e => {
    const snap = old(),
      sx = card.offsetLeft,
      w0 = card.offsetWidth
    pinDrag(
      e,
      dx => {
        o.tip.w = Math.round(clamp(w0 + dx, 220, room.clientWidth - sx - 4))
        card.style.width = o.tip.w + 'px'
      },
      moved => {
        if (moved) commit(snap)
      }
    )
  }
}
// Pinned notes: cards fixed on screen above the board, whatever its pan and zoom. Drag a card to move it,
// its corner to resize it; its links open the course. The note keeps its place on the board for the export.
function renderPins() {
  let box = $('#pins')
  if (!box) {
    box = document.createElement('div')
    box.id = 'pins'
    room.insertBefore(box, $('#controls'))
  }
  box.innerHTML = ''
  if (!ready() || !S.pages[S.page]) return
  const items = current().items,
    ratio = Math.min(2, devicePixelRatio || 1)
  items.forEach((o, i) => {
    if (o.type !== 'note' || !o.pin) return
    const L = noteLayout(o),
      w = clamp(o.pin.w, 200, Math.max(200, room.clientWidth - 16)),
      h = (L.H * w) / L.W
    const card = document.createElement('div')
    card.className = 'pinNote'
    Object.assign(card.style, {
      left: clamp(o.pin.x, 4, Math.max(4, room.clientWidth - w - 4)) + 'px',
      top: clamp(o.pin.y, 4, Math.max(4, room.clientHeight - 60)) + 'px',
      width: w + 'px'
    })
    card.innerHTML =
      '<canvas></canvas><div class="pinBar"><span class="pinMove" title="' +
      en('Move', 'Déplacer') +
      '" aria-hidden="true">' +
      icon('pan', 16) +
      '</span>' +
      btn(
        'note:hint:' + i,
        'bulb',
        o.show?.h ? en('Hide tools', 'Masquer les outils') : en('Tools', 'Outils'),
        'i' + (o.show?.h ? ' chosen' : ''),
        '',
        '',
        16
      ) +
      btn(
        'note:sol:' + i,
        'check',
        o.show?.s ? en('Hide solution', 'Masquer le corrigé') : en('Solution', 'Corrigé'),
        'i' + (o.show?.s ? ' chosen' : ''),
        '',
        '',
        16
      ) +
      btn('note:pin:' + i, '', en('Unpin', 'Détacher'), 'i pinBtn', pinIcon(true, 18)) +
      '</div><i class="pinGrip" aria-hidden="true"></i>'
    const cv = card.querySelector('canvas')
    cv.width = Math.round(w * ratio)
    cv.height = Math.round(h * ratio)
    cv.style.height = h + 'px'
    box.append(card)
    pinCards.set(o, { card, cv })
    pinPaint(o)
    // Drag the card (its handle with any tool; the card itself with the other tools, since the pen writes on it),
    // resize it from its grip. Each drag starts from where the card is now.
    const snap = () => JSON.stringify(current())
    const move = e => {
      const old = snap(),
        x = card.offsetLeft,
        y = card.offsetTop
      pinDrag(
        e,
        (dx, dy) => {
          o.pin.x = Math.round(clamp(x + dx, 4, room.clientWidth - card.offsetWidth - 4))
          o.pin.y = Math.round(clamp(y + dy, 4, room.clientHeight - 40))
          card.style.left = o.pin.x + 'px'
          card.style.top = o.pin.y + 'px'
        },
        moved => {
          if (moved) commit(old)
        }
      )
    }
    cv.onpointerdown = card.querySelector('.pinMove').onpointerdown = move
    card.querySelector('.pinGrip').onpointerdown = e => {
      const old = snap(),
        w0 = card.offsetWidth,
        x = card.offsetLeft
      pinDrag(
        e,
        dx => {
          const nw = clamp(w0 + dx, 200, room.clientWidth - x - 4)
          card.style.width = nw + 'px'
          cv.style.height = (nw * L.H) / L.W + 'px'
          o.pin.w = Math.round(nw)
        },
        moved => {
          if (moved) {
            commit(old)
            renderPins()
          }
        }
      )
    }
  })
  items.forEach((o, i) => {
    if (o.type === 'note' && o.show?.h && o.hints?.length) tipCard(box, o, i)
  })
}
// ——— Writing on a pinned exercise: the strokes belong to the note (o.ink, in note units), so they stay on its card
// wherever it is, follow the note once it is unpinned and go into the export with it. ———
const pinCards = new WeakMap()
// Pinned card under the pen, as {o, card, cv}.
function pinUnder(e) {
  const items = current().items
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i],
      c = o.type === 'note' && o.pin && pinCards.get(o)
    if (!c || !c.card.isConnected) continue
    const r = c.card.getBoundingClientRect()
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return { o, ...c }
  }
  return null
}
// Board units → note units for the card as it shows now: note = board × k + (dx, dy); f: note units per screen pixel.
function pinMap(h) {
  const f = noteLayout(h.o).W / h.card.offsetWidth
  return { f, k: scale * f, dx: (ox - h.card.offsetLeft) * f, dy: (oy - h.card.offsetTop) * f }
}
function pinInk(h, g) {
  const m = pinMap(h),
    r = v => Math.round(v * 10) / 10,
    it = {
      ...g,
      pts: g.pts.map(q => [r(q[0] * m.k + m.dx), r(q[1] * m.k + m.dy), ...q.slice(2)]),
      w: Math.round(g.w * m.k * 100) / 100
    }
  delete it.square
  ;(h.o.ink ??= []).push(it)
}
// Both erasers take whole strokes off the card.
function pinErase(d, e) {
  const h = d.pin,
    m = pinMap(h),
    b = pt(e),
    q = [b[0] * m.k + m.dx, b[1] * m.k + m.dy],
    r = (d.small ? SMALL_RUB : radius) * m.f,
    ink = h.o.ink || []
  const left = ink.filter(it => !hits(q, it, r))
  if (left.length === ink.length) return
  h.o.ink = left
  d.changed = true
  pinPaint(h.o)
}
// The round eraser on a note lying on the board (q and r in board units).
function noteInkErase(o, [x, y], r) {
  const [[L, T], [R]] = o.pts,
    k = (R - L) / noteLayout(o).W,
    n = o.ink.length
  o.ink = o.ink.filter(it => !hits([(x - L) / k, (y - T) / k], it, r / k))
  return o.ink.length < n
}
// The card's picture; during a stroke, a copy of it (base) with the stroke on top.
function pinSnapshot(h) {
  const c = document.createElement('canvas')
  c.width = h.cv.width
  c.height = h.cv.height
  c.getContext('2d').drawImage(h.cv, 0, 0)
  return c
}
function pinPaint(o, ghost, base) {
  const c = pinCards.get(o)
  if (!c) return
  const L = noteLayout(o),
    g = c.cv.getContext('2d'),
    sc = c.cv.width / L.W,
    dark = isNight()
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, c.cv.width, c.cv.height)
  g.shaded = dark
  if (base) g.drawImage(base, 0, 0)
  else {
    g.setTransform(sc, 0, 0, sc, 0, 0)
    drawNote(
      g,
      {
        ...o,
        pts: [
          [0, 0],
          [L.W, L.H]
        ]
      },
      dark
    )
  }
  if (ghost) {
    const m = pinMap({ o, ...c })
    g.setTransform(sc * m.k, 0, 0, sc * m.k, sc * m.dx, sc * m.dy)
    draw(g, ghost)
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
}
// ——— Course parts (courses.json), opened from the tools of an exercise ———
let courses = null,
  coursesLoad = null
function loadCourses() {
  coursesLoad ??= fetch('courses.json')
    .then(r => {
      if (!r.ok) throw Error('HTTP ' + r.status)
      return r.json()
    })
    .then(d => (courses = d))
    .catch(e => {
      coursesLoad = null
      throw e
    })
  return coursesLoad
}
// Course HTML comes from the sheets themselves (built by tools/fiches/exercices.cjs); only its maths is rendered here.
function courseHtml(html) {
  const dec = s =>
    s
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
  return String(html)
    .replace(/\\\$/g, '\x00')
    .split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/)
    .map(part => {
      const display = part.startsWith('$$'),
        m = display ? part.slice(2, -2) : part.startsWith('$') && part.length > 1 ? part.slice(1, -1) : null
      if (m == null) return part
      try {
        return katex.renderToString(dec(m), {
          throwOnError: false,
          trust: false,
          maxSize: 8,
          maxExpand: 500,
          displayMode: display
        })
      } catch {
        return esc(m)
      }
    })
    .join('')
    .replace(/\x00/g, '$')
}
async function openCourse(ref) {
  const [key, n] = String(ref).split(':'),
    fromProgram = !!(modal.open && modal.querySelector('.progShell'))
  try {
    await loadCourses()
  } catch {
    return toast(en('The course could not be loaded.', 'Impossible de charger le cours.'))
  }
  const c = courses[key]
  if (!c) return toast(en('Course not found', 'Cours introuvable'))
  const lv = key.split('/')[0]
  dialog(
    c.title,
    '<p class="muted">' +
      esc(bankLevelName(lv)) +
      ' · ' +
      en('course sheet', 'fiche de cours') +
      '</p><nav class="courseNav">' +
      c.parts
        .map(
          p =>
            '<button type="button" data-part="' +
            p.n +
            '" class="' +
            (p.n === +n ? 'chosen' : '') +
            '">' +
            p.n +
            '. ' +
            texHtml(p.title) +
            '</button>'
        )
        .join('') +
      '</nav><div class="courseView">' +
      c.parts
        .map(
          p =>
            '<section class="coursePart' +
            (p.n === +n ? ' target' : '') +
            '" data-n="' +
            p.n +
            '"><h3>' +
            p.n +
            '. ' +
            esc(p.title) +
            '</h3>' +
            courseHtml(p.html) +
            '</section>'
        )
        .join('') +
      '</div>' +
      (fromProgram ? b('program', 'left', en('Back to the curriculum', 'Retour au programme'), 'subtle') : '')
  )
  modal.classList.add('courseModal')
  const show = k => {
    const el = modal.querySelector('.coursePart[data-n="' + k + '"]')
    if (!el) return
    modal.querySelectorAll('.coursePart.target,.courseNav .chosen').forEach(x => x.classList.remove('target', 'chosen'))
    el.classList.add('target')
    modal.querySelector('.courseNav [data-part="' + k + '"]')?.classList.add('chosen')
    el.scrollIntoView({ block: 'start' })
  }
  modal.querySelectorAll('.courseNav [data-part]').forEach(el => (el.onclick = () => show(el.dataset.part)))
  requestAnimationFrame(() => show(n))
}
$('#modal').addEventListener('close', e => e.target.open || e.target.classList.remove('courseModal'))
function placeExercise(id, where) {
  const e = bank?.[id]
  if (!e) return
  modal.close()
  if (where === 'page') {
    const o = exerciseNote(e)
    o.pts = [
      [50, 40],
      [950, Math.round(40 + (o.pts[1][1] / o.pts[1][0]) * 900)]
    ]
    S.pages.push(blank())
    gotoPage(S.pages.length - 1)
    modify(p => p.items.push(o))
    toast(en('Exercise on a new page', 'Exercice sur une nouvelle page'))
    return
  }
  if (placing) dropPlacing()
  startPlacing(exerciseNote(e), true)
}
// ——— Programme window: exercises of a level and search results ———
let programQuery = '',
  openSolutions = new Set(),
  openHints = new Set(),
  openSheets = new Set()
function exerciseCard(e, showLevel) {
  const sol = openSolutions.has(e.id)
  return (
    '<article class="exo"><div class="exoHead">' +
    (showLevel ? '<span class="exoLv">' + esc(bankLevelName(e.lv)) + '</span>' : '') +
    '<b>' +
    esc(e.title) +
    '</b><small>' +
    esc(e.sheet) +
    ' · ' +
    en('Exercise ', 'Exercice ') +
    e.n +
    '</small></div><div class="exoText">' +
    texHtml(e.text) +
    '</div>' +
    (openHints.has(e.id) && e.hints
      ? '<div class="exoHint"><b>' +
        icon('bulb', 16) +
        en('Tools', 'Outils') +
        '</b><ul>' +
        e.hints
          .map(
            h =>
              '<li>' +
              texHtml(h.t) +
              (h.s && h.st
                ? ' <button type="button" class="courseLink" data-a="course:' +
                  esc(e.lv + '/' + (h.f || e.file) + ':' + h.s) +
                  '">→ ' +
                  texHtml(h.st) +
                  '</button>'
                : '') +
              '</li>'
          )
          .join('') +
        '</ul></div>'
      : '') +
    (sol ? '<div class="exoSol"><b>' + en('Solution', 'Corrigé') + '</b><div>' + texHtml(e.sol) + '</div></div>' : '') +
    '<div class="exoActs">' +
    b('prog:place:' + e.id, 'plus', en('Paste on the board', 'Coller au tableau'), 'primary') +
    b('prog:page:' + e.id, 'pages', en('New page', 'Nouvelle page'), 'subtle') +
    (e.hints
      ? b(
          'prog:hint:' + e.id,
          'bulb',
          openHints.has(e.id) ? en('Hide tools', 'Masquer les outils') : en('Tools', 'Outils'),
          'subtle'
        )
      : '') +
    b(
      'prog:sol:' + e.id,
      'check',
      sol ? en('Hide solution', 'Masquer le corrigé') : en('Solution', 'Corrigé'),
      'subtle'
    ) +
    '</div></article>'
  )
}
function levelExercises(level) {
  const lv = Object.keys(bankLevels).find(k => bankLevels[k] === level.id)
  if (!lv) return ''
  if (!bank)
    return (
      '<section class="exoList"><h4>' +
      en('Exercises', 'Exercices') +
      '</h4><small>' +
      en('Loading…', 'Chargement…') +
      '</small></section>'
    )
  const list = bank.filter(e => e.lv === lv),
    sheets = [...new Set(list.map(e => e.sheet))]
  return (
    '<section class="exoList"><h4>' +
    en('Exercises with solutions', 'Exercices corrigés') +
    ' · ' +
    list.length +
    '</h4><small>' +
    en(
      'From the course sheets. Paste a statement on the board, then write on it.',
      'Tirés des fiches de cours. Colle un énoncé au tableau puis écris dessus.'
    ) +
    '</small>' +
    sheets
      .map(
        s =>
          '<details class="exoSheet"' +
          (openSheets.has(s) ? ' open' : '') +
          ' data-sheet="' +
          esc(s) +
          '"><summary>' +
          esc(s) +
          '<small>' +
          list.filter(e => e.sheet === s).length +
          '</small></summary>' +
          (openSheets.has(s)
            ? list
                .filter(e => e.sheet === s)
                .map(e => exerciseCard(e))
                .join('')
            : '') +
          '</details>'
      )
      .join('') +
    '</section>'
  )
}
function searchResults() {
  if (!bank) return '<p class="muted">' + en('Loading the exercises…', 'Chargement des exercices…') + '</p>'
  const found = bankSearch(programQuery),
    shown = found.slice(0, 60)
  if (!found.length)
    return (
      '<div class="exoEmpty">' +
      icon('search', 22) +
      '<p>' +
      en(
        'No exercise matches. Try a shorter word: fraction, Pythagore, sachant, dérivée…',
        'Aucun exercice trouvé. Essaie un mot plus court : fraction, Pythagore, sachant, dérivée…'
      ) +
      '</p></div>'
    )
  const groups = bankOrder.filter(lv => shown.some(e => e.lv === lv))
  return (
    '<p class="exoCount">' +
    found.length +
    ' ' +
    en(found.length > 1 ? 'exercises' : 'exercise', found.length > 1 ? 'exercices' : 'exercice') +
    ' · ' +
    groups
      .map(
        lv =>
          '<a href="#exo-' +
          lv +
          '" data-jump="' +
          lv +
          '">' +
          esc(bankLevelName(lv)) +
          ' (' +
          found.filter(e => e.lv === lv).length +
          ')</a>'
      )
      .join(' · ') +
    '</p>' +
    groups
      .map(
        lv =>
          '<section class="exoGroup" id="exo-' +
          lv +
          '"><h4>' +
          esc(bankLevelName(lv)) +
          '</h4>' +
          shown
            .filter(e => e.lv === lv)
            .map(e => exerciseCard(e))
            .join('') +
          '</section>'
      )
      .join('') +
    (found.length > shown.length
      ? '<p class="muted">' +
        (found.length - shown.length) +
        en(' more: add a word or a level (5e, seconde…).', ' de plus : ajoute un mot ou un niveau (5e, seconde…).') +
        '</p>'
      : '')
  )
}
