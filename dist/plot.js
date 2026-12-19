// Function graphs: GeoGebra-style or LaTeX input, compiled to closures (no eval, CSP-safe),
// drawn on the board as a movable 'graph' item {type:'graph',src,pts:[[left,top],[right,bottom]],xr,color,w}.
const plotFns = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  cot: x => 1 / Math.tan(x),
  sec: x => 1 / Math.cos(x),
  csc: x => 1 / Math.sin(x),
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  asinh: Math.asinh,
  acosh: Math.acosh,
  atanh: Math.atanh,
  sqrt: Math.sqrt,
  racine: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  sign: Math.sign,
  sgn: Math.sign,
  signe: Math.sign,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  exp: Math.exp,
  ln: Math.log,
  lg: Math.log10,
  ld: Math.log2,
  log: (a, b) => (b === undefined ? Math.log10(a) : Math.log(b) / Math.log(a)),
  nroot: (x, n) => plotRoot(x, n),
  root: (x, n) => plotRoot(x, n),
  min: Math.min,
  max: Math.max
}
const plotArity = { log: [1, 2], nroot: [2, 2], root: [2, 2], min: [1, 9], max: [1, 9] }
const plotNames = [...Object.keys(plotFns), 'pi', 'x', 'e'].sort((a, b) => b.length - a.length)
function plotRoot(x, n) {
  return x < 0 && Number.isInteger(n) && n % 2 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n)
}
// Real odd roots of negative numbers, as GeoGebra does: (-8)^(1/3) = -2.
function plotPow(a, b) {
  if (a >= 0 || Number.isInteger(b)) return Math.pow(a, b)
  for (const k of [3, 5, 7, 9]) {
    const n = Math.round(b * k)
    if (Math.abs(b * k - n) < 1e-9) return Math.pow(-a, b) * (n % 2 ? -1 : 1)
  }
  return NaN
}
// Read one LaTeX argument: {…}, […] or a single character, starting at i.
function plotGroup(s, i, open = '{', close = '}') {
  while (s[i] === ' ') i++
  if (s[i] !== open) return open === '{' ? [s[i] ?? '', i + 1] : null
  let depth = 0
  for (let j = i; j < s.length; j++) {
    if (s[j] === open) depth++
    else if (s[j] === close && !--depth) return [s.slice(i + 1, j), j + 1]
  }
  throw Error(en('Unbalanced braces', 'Accolades non fermées'))
}
function plotText(src) {
  let s = String(src ?? '').trim()
  s = s
    .replace(/\\(left|right|displaystyle|big|Big)\b/g, ' ')
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/\\(cdot|times)\b/g, '*')
    .replace(/\\div\b/g, '/')
  s = s.replace(/\\(operatorname|mathrm|text|mathit)\s*\{([^{}]*)\}/g, '$2')
  for (
    let i;
    (i = Math.max(
      s.lastIndexOf('\\frac'),
      s.lastIndexOf('\\dfrac'),
      s.lastIndexOf('\\tfrac'),
      s.lastIndexOf('\\sqrt')
    )) >= 0;
  ) {
    if (s.startsWith('\\sqrt', i)) {
      let j = i + 5,
        n = null,
        arg
      const opt = plotGroup(s, j, '[', ']')
      if (opt) [n, j] = opt
      ;[arg, j] = plotGroup(s, j)
      s = s.slice(0, i) + (n ? 'nroot((' + arg + '),(' + n + '))' : 'sqrt(' + arg + ')') + s.slice(j)
    } else {
      let j = s.indexOf('frac', i) + 4,
        a,
        b
      ;[a, j] = plotGroup(s, j)
      ;[b, j] = plotGroup(s, j)
      s = s.slice(0, i) + '((' + a + ')/(' + b + '))' + s.slice(j)
    }
  }
  s = s
    .replace(/\\(lvert|rvert|vert|mid)\b/g, '|')
    .replace(/\\pi\b/g, 'pi')
    .replace(/\\exponentiale\b/g, 'e')
  s = s.replace(/\\(arcsin|arccos|arctan|sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|ln|log|lg|exp|sgn|max|min)\b/g, ' $1 ')
  s = s.replace(/[{}]/g, m => (m === '{' ? '(' : ')'))
  s = s
    .replace(/[−–]/g, '-')
    .replace(/[×·⋅∙]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
  s = s.replace(/^\s*(?:[a-zA-Z]\w*\s*\(\s*x\s*\)|y)\s*=\s*/, '')
  return s.trim()
}
// extra: names of the scene (sliders, functions) that expressions may use, as written by the user.
function plotTokens(s, extra = []) {
  const out = [],
    stack = [],
    multi = Object.keys(plotArity),
    orig = new Map(extra.map(n => [n.toLowerCase(), n]))
  const names = extra.length
    ? [...new Set([...plotNames, ...orig.keys()])].sort((a, b) => b.length - a.length)
    : plotNames
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (/\s/.test(c)) {
      i++
      continue
    }
    let m = s.slice(i).match(/^(\d+(?:[.,]\d+)?|[.,]\d+)/)
    if (m) {
      let text = m[1]
      if (text.includes(',') && multi.includes(stack.at(-1))) text = text.split(',')[0] || text
      if (!text.startsWith(',')) (out.push({ t: 'num', v: Number(text.replace(',', '.')) }), (i += text.length))
      else {
        out.push({ t: 'op', v: ',' })
        i++
      }
      continue
    }
    m = s.slice(i).match(/^[a-zA-Zàâçéèêëîïôûù]+/)
    if (m) {
      let word = m[0].toLowerCase(),
        k = 0
      while (k < word.length) {
        const name = names.find(n => word.startsWith(n, k))
        if (!name) throw Error(en('Unknown name: ', 'Nom inconnu : ') + word.slice(k))
        out.push({ t: 'id', v: orig.get(name) ?? name })
        k += name.length
      }
      i += word.length
      continue
    }
    if ((c === "'" || c === '′') && out.at(-1)?.t === 'id') {
      out.at(-1).d = (out.at(-1).d || 0) + 1
      i++
      continue
    }
    if ('+-*/^()|,;_!'.includes(c)) {
      const v = c === ';' ? ',' : c
      if (v === '(') stack.push(out.at(-1)?.t === 'id' ? out.at(-1).v : '')
      if (v === ')') stack.pop()
      out.push({ t: 'op', v })
      i++
      continue
    }
    throw Error(en('Unexpected symbol: ', 'Symbole inattendu : ') + c)
  }
  return out
}
const plotCache = new Map()
// Values of the scene's sliders and its compiled functions, read when an expression is evaluated (set by geoResolve).
let plotEnv = { vars: {}, fns: {} },
  plotDepth = 0
function plotCallFn(name, d, v) {
  const F = plotEnv.fns[name]
  if (!F || plotDepth > 24) return NaN
  plotDepth++
  try {
    return d ? plotDerive(F, v, d) : F(v)
  } finally {
    plotDepth--
  }
}
// Numerical derivative (central differences), d-th order.
function plotDerive(F, x, d = 1) {
  const h = (d > 1 ? 1e-3 : 1e-5) * Math.max(1, Math.abs(x))
  return d > 1 ? (plotDerive(F, x + h, d - 1) - plotDerive(F, x - h, d - 1)) / (2 * h) : (F(x + h) - F(x - h)) / (2 * h)
}
// scope {vars, fns}: names of sliders and functions an expression may use, as in f(x) = a x² or g(x) = f′(x) + 1.
function plotCompile(src, scope) {
  const vars = scope?.vars || [],
    fns = scope?.fns || []
  const key = String(src ?? '') + (vars.length || fns.length ? '\u0000' + vars.join(',') + '|' + fns.join(',') : '')
  if (plotCache.has(key)) return plotCache.get(key)
  const text = plotText(String(src ?? ''))
  if (!text) throw Error(en('Type a function of x.', 'Écris une fonction de x.'))
  const command = text.match(/\\[a-zA-Z]+/)
  if (command) throw Error(en('Unknown LaTeX command: ', 'Commande LaTeX inconnue : ') + command[0])
  if (text.includes('='))
    throw Error(en('Write only the expression, as in x^2 - 3.', 'Écris seulement l’expression, comme x^2 - 3.'))
  const tk = plotTokens(text, [...vars, ...fns])
  let p = 0,
    usesX = false,
    usesVar = false,
    absDepth = 0
  const is = v => tk[p]?.t === 'op' && tk[p].v === v
  const expect = v => {
    if (!is(v)) throw Error(en('Missing ', 'Il manque « ') + v + en('', ' »'))
    p++
  }
  const starts = () => {
    const t = tk[p]
    return !!t && (t.t !== 'op' || t.v === '(' || (t.v === '|' && !absDepth))
  }
  function expr() {
    let a = term()
    while (is('+') || is('-')) {
      const o = tk[p++].v,
        l = a,
        b = term()
      a = o === '+' ? x => l(x) + b(x) : x => l(x) - b(x)
    }
    return a
  }
  function term() {
    let a = unary()
    for (;;) {
      if (is('*') || is('/')) {
        const o = tk[p++].v,
          l = a,
          b = unary()
        a = o === '*' ? x => l(x) * b(x) : x => l(x) / b(x)
      } else if (starts()) {
        const l = a,
          b = power()
        a = x => l(x) * b(x)
      } else return a
    }
  }
  function unary() {
    if (is('-')) {
      p++
      const a = unary()
      return x => -a(x)
    }
    if (is('+')) {
      p++
      return unary()
    }
    return power()
  }
  function power() {
    const a = primary()
    if (is('^')) {
      p++
      const b = unary()
      return x => plotPow(a(x), b(x))
    }
    return a
  }
  // Argument of a function written without brackets: sin x, sin 2x, \ln x.
  function bare() {
    let a = power()
    while (starts() && !(tk[p].t === 'id' && plotFns[tk[p].v])) {
      const l = a,
        b = power()
      a = x => l(x) * b(x)
    }
    return a
  }
  function primary() {
    const t = tk[p]
    if (!t) throw Error(en('Incomplete expression', 'Expression incomplète'))
    if (t.t === 'num') {
      p++
      return () => t.v
    }
    if (is('(')) {
      p++
      const a = expr()
      expect(')')
      return a
    }
    if (is('|')) {
      p++
      absDepth++
      const a = expr()
      absDepth--
      expect('|')
      return x => Math.abs(a(x))
    }
    if (t.t !== 'id') throw Error(en('Unexpected symbol: ', 'Symbole inattendu : ') + t.v)
    p++
    if (t.v === 'x') {
      usesX = true
      return x => x
    }
    if (t.v === 'pi') return () => Math.PI
    if (t.v === 'e') return () => Math.E
    if (vars.includes(t.v)) {
      usesVar = true
      const n = t.v
      return () => plotEnv.vars[n] ?? NaN
    }
    if (fns.includes(t.v)) {
      usesVar = true
      const n = t.v,
        d = t.d || 0
      let arg
      if (is('(')) {
        p++
        arg = expr()
        expect(')')
      } else arg = bare()
      return x => plotCallFn(n, d, arg(x))
    }
    const fn = plotFns[t.v]
    let base = null,
      exponent = null,
      args
    if (is('_')) {
      p++
      base = primary()
    }
    if (is('^')) {
      p++
      exponent = unary()
    }
    if (is('(')) {
      p++
      args = [expr()]
      while (is(',')) {
        p++
        args.push(expr())
      }
      expect(')')
    } else args = [bare()]
    if (base) args.unshift(base)
    const [lo, hi] = plotArity[t.v] || [1, 1]
    if (args.length < lo || args.length > hi)
      throw Error(t.v + en(': wrong number of arguments', ' : nombre d’arguments incorrect'))
    const call =
      args.length === 1
        ? (
            a => x =>
              fn(a(x))
          )(args[0])
        : x => fn(...args.map(a => a(x)))
    return exponent ? x => plotPow(call(x), exponent(x)) : call
  }
  const f = expr()
  if (p < tk.length) throw Error(en('Unexpected symbol: ', 'Symbole inattendu : ') + tk[p].v)
  const out = { f, usesX, usesVar, text }
  if (plotCache.size > 200) plotCache.clear()
  plotCache.set(key, out)
  return out
}
function plotTry(src, scope) {
  try {
    return plotCompile(src, scope)
  } catch {
    return null
  }
}
// Rewrite the names of an expression (renamed or merged objects); the result parses to the same function.
function plotRename(src, map, scope) {
  try {
    const tk = plotTokens(plotText(src), [...scope.vars, ...scope.fns])
    if (!tk.some(t => t.t === 'id' && t.v in map)) return src
    return tk
      .map(t => (t.t === 'id' ? (map[t.v] ?? t.v) + "'".repeat(t.d || 0) : t.t === 'num' ? String(t.v) : t.v))
      .join(' ')
      .replace(/ ?\^ ?/g, '^')
      .replace(/(\w|') \(/g, '$1(')
      .replace(/\( /g, '(')
      .replace(/ \)/g, ')')
      .replace(/ ,/g, ',')
  } catch {
    return src
  }
}
// \int_{a}^{b} f(x)\,dx, typed or read from handwriting (spaces, \limits, "s =" before it, a value after it) → {f, a, b}.
function texIntegral(src) {
  let s = String(src ?? '')
    .replace(/\\(limits|displaystyle|left|right)\b/g, ' ')
    .trim()
    .replace(/^[A-Za-z]\w*\s*=\s*/, '')
  const m = s.match(/^\\int\s*/)
  if (!m) return null
  let i = m[0].length,
    lo = null,
    hi = null
  const bound = () => {
    while (s[i] === ' ') i++
    if (s[i] === '{') {
      const [g, j] = plotGroup(s, i)
      i = j
      return g
    }
    const t = s.slice(i).match(/^-?\d+(?:[.,]\d+)?|^\\[a-zA-Z]+|^./)
    if (!t) return null
    i += t[0].length
    return t[0]
  }
  try {
    for (let k = 0; k < 2; k++) {
      while (s[i] === ' ') i++
      if (s[i] === '_') {
        i++
        lo = bound()
      } else if (s[i] === '^') {
        i++
        hi = bound()
      }
    }
  } catch {
    return null
  }
  if (lo == null || hi == null) return null
  let body = s.slice(i).replace(/=.*$/, '')
  const d = body.match(/(?:\\[,;:! ]|\s)*(?:\\(?:mathrm|text|operatorname)\s*\{\s*d\s*\}|d)\s*([a-zA-Z])\s*$/)
  if (!d) return null
  body = body.slice(0, d.index).trim()
  if (d[1] !== 'x') body = body.replace(new RegExp('(?<![\\\\a-zA-Z])' + d[1] + '(?![a-zA-Z])', 'g'), 'x')
  const num = t => {
    const r = plotTry(t)
    return r && !r.usesX ? r.f(0) : NaN
  }
  const a = num(lo),
    b = num(hi),
    f = plotTidy(plotText(body))
  if (!Number.isFinite(a) || !Number.isFinite(b) || !plotTry(f)?.usesX) return null
  return { f, a: +a.toPrecision(12), b: +b.toPrecision(12) }
}
// Simpson's rule; NaN when the function is not defined on the whole interval.
function geoIntegral(F, a, b, n = 600) {
  if (a === b) return 0
  const h = (b - a) / n
  let sum = F(a) + F(b)
  for (let k = 1; k < n; k++) sum += (k % 2 ? 4 : 2) * F(a + k * h)
  const v = (sum * h) / 3
  return Number.isFinite(v) ? v : NaN
}
// Zeros of h on [a, b]: sign changes refined by bisection. The jumps of 1/x-like functions are not zeros.
function geoRoots(h, a, b, n = 400) {
  const out = []
  let px = a,
    py = h(a)
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n,
      y = h(x)
    if (Number.isFinite(py) && Number.isFinite(y) && (py === 0 || py * y < 0)) {
      let lo = px,
        hi = py === 0 ? px : x,
        flo = py
      for (let k = 0; k < 60 && py !== 0; k++) {
        const m = (lo + hi) / 2,
          fm = h(m)
        if (!Number.isFinite(fm)) break
        if (flo * fm <= 0) hi = m
        else {
          lo = m
          flo = fm
        }
      }
      const r = (lo + hi) / 2,
        v = h(r)
      if (
        Math.abs(v) < 1e-6 * (1 + Math.abs(py) + Math.abs(y)) &&
        !out.some(q => Math.abs(q - r) < 1e-7 * (1 + Math.abs(r)))
      )
        out.push(r)
    }
    px = x
    py = y
  }
  return out
}
const geoNear = (h, near, span) => {
  const r = geoRoots(h, near - span, near + span, 120)
  return r.length ? r.reduce((a, b) => (Math.abs(b - near) < Math.abs(a - near) ? b : a)) : null
}
// Plain text from LaTeX keeps defensive brackets: ((1)/(x)) → 1/x, x^(2) → x^2, sqrt((x)) → sqrt(x). The result still parses the same.
function plotTidy(text) {
  let s = String(text)
  for (let n = 0; n < 6; n++) {
    const t = s.replace(/\(\(([^()]+)\)\/\(([^()]+)\)\)/g, (m, a, b, i, all) => {
      const top =
        (/[+-]/.test(a) ? '(' + a + ')' : a) + '/' + (/^(\d+(\.\d+)?|[a-z]+)(\^\d+)?$/i.test(b) ? b : '(' + b + ')')
      const before = all[i - 1],
        after = all[i + m.length]
      return (before === undefined || '+-*/(,'.includes(before)) && (after === undefined || '+-*),'.includes(after))
        ? top
        : '(' + top + ')'
    })
    if (t === s) break
    s = t
  }
  return s
    .replace(/\^\((\d+)\)/g, '^$1')
    .replace(/sqrt\(\(([^()]+)\)\)/g, 'sqrt($1)')
    .replace(/^\((\d+)\)/, '$1')
}
// Readable label: x^2 → x², sqrt → √, * → ·
function plotLabel(text) {
  return plotTidy(text)
    .replace(/\^2(?![\d.])/g, '²')
    .replace(/\^3(?![\d.])/g, '³')
    .replace(/\*/g, '·')
    .replace(/sqrt/g, '√')
    .replace(/pi/g, 'π')
    .replace(/-/g, '−')
}
const plotDefault = { w: 440, h: 330, xr: [-5.5, 5.5] }
// Box of a board graph item and its view: x range, yc = value of y at the vertical centre (0 for older graphs).
function graphFrame(o) {
  const [L, T] = o.pts[0],
    [R, B] = o.pts[1],
    W = R - L,
    H = B - T,
    xr = o.xr || plotDefault.xr,
    unit = W / (xr[1] - xr[0]),
    yc = o.yc || 0,
    ry = o.ry || 1
  return {
    L,
    T,
    R,
    B,
    W,
    H,
    xr,
    unit,
    yc,
    ry,
    X: v => L + (v - xr[0]) * unit,
    Y: v => T + H / 2 - (v - yc) * unit * ry
  }
}
// Scene of a board graph: older graphs hold one function in src, grapher captures hold their objects.
function graphScene(o) {
  const f = graphFrame(o)
  return {
    cx: (f.xr[0] + f.xr[1]) / 2,
    cy: f.yc,
    unit: f.unit,
    ry: f.ry,
    grid: o.grid !== false,
    objs: o.objs || [{ kind: 'fn', src: o.src, color: o.color, w: o.w }]
  }
}
// Captures keep the look of the grapher window, scaled by k = item width / window width.
function graphStyle(o) {
  return o.cap ? { k: (o.pts[1][0] - o.pts[0][0]) / o.cap.w, alpha: 1, legend: true } : { alpha: 0.94, legend: true }
}
// Curve of a function across the view, in pixels relative to the box, split at discontinuities (sign, 1/x, tan…).
// f: the function; id: its name, definition and the scene's values (cache key); dom: optional domain [a, b].
const pathCache = new Map()
function geoPaths(f, id, sc, W, H, dom) {
  const key =
    id + '|' + W + '|' + H + '|' + sc.cx + '|' + sc.cy + '|' + sc.unit + '|' + (sc.ry || 1) + '|' + (dom || '')
  if (pathCache.has(key)) return pathCache.get(key)
  const paths = [],
    left = sc.cx - W / 2 / sc.unit
  let x0 = left,
    x1 = sc.cx + W / 2 / sc.unit
  if (dom) {
    x0 = Math.max(x0, dom[0])
    x1 = Math.min(x1, dom[1])
  }
  if (f && W > 0 && H > 0 && x1 > x0) {
    const { unit } = sc,
      uy = unit * (sc.ry || 1),
      n = Math.max(2, Math.min(1600, Math.ceil((x1 - x0) * unit * 1.2)))
    const Y = v => H / 2 - (v - sc.cy) * uy
    const jump = (a, ya, b, yb) => {
      for (let k = 0; k < 16; k++) {
        const m = (a + b) / 2,
          ym = f(m)
        if (!Number.isFinite(ym)) return true
        if (Math.abs(ym - ya) > Math.abs(yb - ym)) {
          b = m
          yb = ym
        } else {
          a = m
          ya = ym
        }
      }
      return Math.abs(yb - ya) * uy > 2.5
    }
    let cur = null,
      prev = null
    for (let i = 0; i <= n; i++) {
      const xv = x0 + ((x1 - x0) * i) / n,
        yv = f(xv)
      if (!Number.isFinite(yv)) {
        cur = prev = null
        continue
      }
      const py = Y(yv)
      if (prev && Math.abs(py - prev.py) > 4 && jump(prev.x, prev.y, xv, yv)) cur = null
      if (!cur) {
        cur = []
        paths.push(cur)
      }
      cur.push([(xv - left) * unit, clamp(py, -H, 2 * H)])
      prev = { x: xv, y: yv, py }
    }
  }
  if (pathCache.size > 400) pathCache.clear()
  pathCache.set(key, paths)
  return paths
}
function graphCurve(o) {
  const { W, H } = graphFrame(o),
    sc = graphScene(o),
    res = geoResolve(sc.objs)
  return sc.objs
    .filter(g => g.kind === 'fn' && !g.hidden)
    .flatMap(g => geoPaths(res.fnOf.get(g), geoFnId(g, res), sc, W, H, res.dom.get(g)))
}
const geoFnId = (g, res) => (g.name || '') + '=' + g.src + '|' + res.sig
function niceStep(min) {
  const p = Math.pow(10, Math.floor(Math.log10(min)))
  for (const m of [1, 2, 5, 10]) if (m * p >= min) return m * p
  return 10 * p
}
function tickText(v) {
  const s = String(Math.round(v * 1000) / 1000)
  return (fr ? s.replace('.', ',') : s).replace('-', '−')
}
function geoNum(v, d = 2) {
  let s = String(Math.round(v * 10 ** d) / 10 ** d)
  if (s === '-0') s = '0'
  return (fr ? s.replace('.', ',') : s).replace('-', '−')
}
// Positions of the points: free points hold x and y, points on a curve hold x and follow f, computed points
// (roots, extrema, intersections, midpoints) follow what they come from. Also sets plotEnv, so the scene's
// functions see its sliders and one another while it is drawn.
const geoScope = objs => ({
  vars: objs.filter(g => g.kind === 'num').map(g => g.name),
  fns: objs.filter(g => g.kind === 'fn' && g.name).map(g => g.name)
})
function geoResolve(objs) {
  const scope = geoScope(objs),
    vars = {},
    fns = new Map(),
    fnOf = new Map(),
    dom = new Map(),
    pts = new Map()
  for (const g of objs) if (g.kind === 'num') vars[g.name] = g.v
  plotEnv = { vars, fns: {} }
  const res = { fns, fnOf, dom, pts, vars, scope, sig: '' }
  for (const g of objs)
    if (g.kind === 'fn') {
      const c = plotTry(g.src, scope)
      if (!c) continue
      let f = c.f
      if (g.dom) {
        const d = g.dom.map(v => geoNumber(v, res))
        if (d.every(Number.isFinite)) {
          dom.set(g, d)
          f = x => (x >= d[0] - 1e-12 && x <= d[1] + 1e-12 ? c.f(x) : NaN)
        }
      }
      fnOf.set(g, f)
      if (g.name) {
        fns.set(g.name, f)
        plotEnv.fns[g.name] = f
      }
    }
  for (const g of objs)
    if (g.kind === 'pt') {
      if (g.calc) {
        const p = geoCalcPoint(g, res)
        if (p) pts.set(g.name, p)
        continue
      }
      // A free point may follow sliders: its coordinates are then expressions ("a", "cos(t)").
      if (!g.on) {
        const x = geoNumber(g.x, res),
          y = geoNumber(g.y, res)
        if (Number.isFinite(x) && Number.isFinite(y)) pts.set(g.name, [x, y])
        continue
      }
      const y = fns.get(g.on)?.(g.x)
      if (Number.isFinite(y)) pts.set(g.name, [g.x, y])
    }
  res.sig =
    JSON.stringify(vars) +
    '|' +
    objs
      .filter(g => g.kind === 'fn')
      .map(g => g.name + '=' + g.src + (g.dom || ''))
      .join(';')
  return res
}
// A number of the scene: a value, or an expression of its sliders ("a", "2a + 1").
function geoNumber(v, res) {
  if (typeof v === 'number') return v
  const r = plotTry(String(v ?? ''), res.scope)
  return r && !r.usesX ? r.f(0) : NaN
}
// Each computed point keeps the solution nearest to its last position, so it follows an animated slider.
function geoCalcPoint(g, res) {
  if (g.calc === 'mid') {
    const a = res.pts.get(g.a),
      b = res.pts.get(g.b)
    return a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : null
  }
  const F = res.fns.get(g.f),
    G = res.fns.get(g.g)
  if (!F || (g.calc === 'inter' && !G)) return null
  const h = g.calc === 'root' ? F : g.calc === 'ext' ? x => plotDerive(F, x, 1) : x => F(x) - G(x)
  const x = geoNear(h, g.near ?? 0, g.span || 1)
  if (x == null) return null
  g.near = +x.toPrecision(12)
  const y = F(x)
  return Number.isFinite(y) ? [x, Math.abs(y) < 1e-10 ? 0 : y] : null
}
// Tangent {f, p: point on f} or {f, x: abscissa}: point of contact and slope.
function geoTangent(g, res) {
  const F = res.fns.get(g.f)
  if (!F) return null
  const x = g.p != null ? res.pts.get(g.p)?.[0] : geoNumber(g.x, res),
    y = F(x),
    m = plotDerive(F, x, 1)
  return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(m) ? { x, y, m: Math.abs(m) < 1e-9 ? 0 : m } : null
}
function geoIntegralOf(g, res) {
  const F = res.fns.get(g.f),
    a = geoNumber(g.a, res),
    b = geoNumber(g.b, res)
  return F && Number.isFinite(a) && Number.isFinite(b) ? { F, a, b, v: geoIntegral(F, a, b) } : null
}
// Riemann sum {f, a, b, n, at: 'left'|'right'|'mid'|'up'|'low'}: rectangles [x0, x1, height] and their total.
// n may follow a slider; it is rounded to a whole number from 1 to 500.
function geoSumOf(g, res) {
  const F = res.fns.get(g.f),
    a = geoNumber(g.a, res),
    b = geoNumber(g.b, res),
    n = Math.round(clamp(geoNumber(g.n, res), 1, 500))
  if (!F || ![a, b, n].every(Number.isFinite) || a === b) return null
  const h = (b - a) / n,
    rects = [],
    pick = g.at === 'up' ? Math.max : Math.min
  let v = 0
  for (let i = 0; i < n; i++) {
    const x0 = a + i * h
    let y
    if (g.at === 'up' || g.at === 'low') {
      y = NaN
      for (let j = 0; j <= 12; j++) {
        const t = F(x0 + (h * j) / 12)
        if (Number.isFinite(t)) y = Number.isNaN(y) ? t : pick(y, t)
      }
    } else y = F(x0 + h * (g.at === 'right' ? 1 : g.at === 'mid' ? 0.5 : 0))
    if (!Number.isFinite(y)) continue
    rects.push([x0, x0 + h, y])
    v += y * h
  }
  return { rects, v, n }
}
// Oriented angle {a, o, b} from OA to OB, counter-clockwise, in [0, 2π).
function geoAngleOf(g, pts) {
  const A = pts.get(g.a),
    O = pts.get(g.o),
    B = pts.get(g.b)
  if (!A || !O || !B) return null
  const a1 = Math.atan2(A[1] - O[1], A[0] - O[0]),
    v = (((Math.atan2(B[1] - O[1], B[0] - O[0]) - a1) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  return { O, a1, v }
}
// Caption of an object: its text with each {expression} of the sliders and functions replaced by its value.
function geoCaption(g, res) {
  return String(g.cap).replace(/\{([^}]+)\}/g, (m, e) => {
    const r = plotTry(e, res.scope),
      v = r && !r.usesX ? r.f(0) : NaN
    return Number.isFinite(v) ? geoNum(v, 2) : '?'
  })
}
function geoRadius(g, pts) {
  const c = pts.get(g.c),
    p = g.p != null ? pts.get(g.p) : null
  return c ? (p ? Math.hypot(p[0] - c[0], p[1] - c[1]) : g.r) : NaN
}
// Draw a scene {cx,cy,unit,ry,grid,objs} in the box L,T,W,H (ry: y unit / x unit, 1 unless an axis was stretched).
// st.k: grapher look at scale k; st.hl: highlighted object.
function geoDraw(c, L, T, W, H, sc, dark, st = {}) {
  const { cx, cy, unit } = sc,
    uy = unit * (sc.ry || 1),
    k = st.k
  const X = v => L + W / 2 + (v - cx) * unit,
    Y = v => T + H / 2 - (v - cy) * uy
  const xmin = cx - W / 2 / unit,
    xmax = cx + W / 2 / unit,
    ymin = cy - H / 2 / uy,
    ymax = cy + H / 2 / uy
  const grid = dark ? '#363636' : '#e1e7eb',
    minor = dark ? '#242424' : '#f1f4f6',
    axis = dark ? '#f2f2f2' : '#1d2330',
    label = dark ? '#b9b9b9' : '#5b6470',
    paper = dark ? '#191919' : '#ffffff'
  const step = niceStep((k ? 48 * k : 30) / unit),
    stepY = uy === unit ? step : niceStep((k ? 48 * k : 30) / uy),
    fs = k ? 12 * k : clamp(unit * step * 0.36, 10, 26)
  const tone = col => (dark && col === ink ? '#ffffff' : col)
  c.save()
  c.globalAlpha = st.alpha ?? 0.94
  c.fillStyle = paper
  c.fillRect(L, T, W, H)
  c.globalAlpha = 1
  c.beginPath()
  c.rect(L, T, W, H)
  c.clip()
  const lines = (s, sy, style, lw) => {
    c.lineWidth = lw
    c.strokeStyle = style
    c.beginPath()
    for (let i = Math.ceil(xmin / s); i * s <= xmax; i++) {
      const x = X(i * s)
      c.moveTo(x, T)
      c.lineTo(x, T + H)
    }
    for (let i = Math.ceil(ymin / sy); i * sy <= ymax; i++) {
      const y = Y(i * sy)
      c.moveTo(L, y)
      c.lineTo(L + W, y)
    }
    c.stroke()
  }
  if (sc.grid !== false) {
    if (k) {
      const sub = s => {
        const m = Math.round(s / Math.pow(10, Math.floor(Math.log10(s) + 1e-9)))
        return s / (m === 2 ? 4 : 5)
      }
      lines(sub(step), sub(stepY), minor, Math.max(0.5, 0.8 * k))
    }
    lines(step, stepY, grid, k ? Math.max(0.7, k) : 1)
  }
  const ox = clamp(X(0), L, L + W),
    oy = clamp(Y(0), T, T + H),
    a = Math.max(6 * (k || 1), fs * 0.45)
  c.strokeStyle = c.fillStyle = axis
  c.lineWidth = k ? 1.5 * k : Math.max(1.4, fs * 0.1)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(L, oy)
  c.lineTo(L + W - 2, oy)
  c.moveTo(L + W - 2 - a, oy - a * 0.6)
  c.lineTo(L + W - 2, oy)
  c.lineTo(L + W - 2 - a, oy + a * 0.6)
  c.moveTo(ox, T + H)
  c.lineTo(ox, T + 2)
  c.moveTo(ox - a * 0.6, T + 2 + a)
  c.lineTo(ox, T + 2)
  c.lineTo(ox + a * 0.6, T + 2 + a)
  c.stroke()
  // Axis being stretched (long press in the grapher).
  if (st.axis) {
    c.save()
    c.strokeStyle = accent
    c.globalAlpha = 0.55
    c.lineWidth = 6
    c.beginPath()
    if (st.axis === 'x') {
      c.moveTo(L, oy)
      c.lineTo(L + W, oy)
    } else {
      c.moveTo(ox, T)
      c.lineTo(ox, T + H)
    }
    c.stroke()
    c.restore()
  }
  // st.bare: axes without numbers (small previews).
  if (!st.bare) {
    c.font = '500 ' + fs + 'px DM'
    c.fillStyle = label
    c.textBaseline = 'top'
    c.textAlign = 'center'
    const every = step * unit < fs * 2.4 ? 2 : 1,
      everyY = stepY * uy < fs * 2.4 ? 2 : 1
    for (let i = Math.ceil(xmin / step); i * step <= xmax; i++) {
      const v = i * step
      if (!i || i % every) continue
      const x = X(v)
      if (x < L + fs || x > L + W - fs * 1.4) continue
      c.fillText(tickText(v), x, Math.min(oy + 4 * (k || 1), T + H - fs - 2))
    }
    c.textAlign = 'right'
    c.textBaseline = 'middle'
    for (let i = Math.ceil(ymin / stepY); i * stepY <= ymax; i++) {
      const v = i * stepY
      if (!i || i % everyY) continue
      const y = Y(v)
      if (y < T + fs * 1.4 || y > T + H - fs) continue
      c.fillText(tickText(v), Math.max(ox - 5 * (k || 1), L + fs * 1.6), y)
    }
    c.textAlign = 'left'
    c.textBaseline = 'top'
    c.fillText('0', ox + 4 * (k || 1), Math.min(oy + 4 * (k || 1), T + H - fs - 2))
    c.font = '600 ' + fs * 1.05 + 'px DM'
    c.fillStyle = axis
    c.textBaseline = 'bottom'
    c.fillText('x', L + W - fs * 0.9, oy - 5 * (k || 1))
    c.textBaseline = 'top'
    c.fillText('y', ox + 6 * (k || 1), T + 3)
  }
  const res = geoResolve(sc.objs),
    { pts } = res,
    lw = g => (g.w || (g.kind === 'fn' ? 2.6 : 2)) * (k || 1),
    P = ([x, y]) => [X(x), Y(y)]
  const glow = g => {
    if (st.hl && st.hl === g.name) {
      c.save()
      c.globalAlpha = dark ? 0.3 : 0.2
      c.strokeStyle = dark ? '#ffffff' : '#3b4252'
      c.lineWidth = lw(g) + 7 * (k || 1)
      c.stroke()
      c.restore()
    }
  }
  const colorOf = n => tone(sc.objs.find(o => o.name === n)?.color || geoCurve),
    sep = fr ? ' ; ' : ', '
  // Line style of an object: o.dash 'dash' or 'dot', solid otherwise.
  const dashed = g =>
    c.setLineDash(g.dash === 'dash' ? [9 * (k || 1), 6 * (k || 1)] : g.dash === 'dot' ? [0.1, lw(g) * 2.4 + 2] : [])
  const tag = (text, x, y, col, base = 'bottom') => {
    c.font = '700 ' + fs * 1.02 + 'px DM'
    c.textAlign = 'center'
    c.textBaseline = base
    c.lineJoin = 'round'
    c.lineWidth = 3 * (k || 1)
    c.strokeStyle = paper
    c.strokeText(text, x, y)
    c.fillStyle = col
    c.fillText(text, x, y)
  }
  const clampY = y => clamp(y, T - H, T + 2 * H)
  // Areas first, under the curves: integrals, then polygons.
  for (const g of sc.objs) {
    if (g.hidden || g.kind !== 'integ') continue
    const I = geoIntegralOf(g, res)
    if (!I) continue
    const lo = Math.min(I.a, I.b),
      hi = Math.max(I.a, I.b),
      n = clamp(Math.ceil((hi - lo) * unit), 2, 900),
      col = colorOf(g.f)
    c.beginPath()
    c.moveTo(X(lo), Y(0))
    for (let i = 0; i <= n; i++) {
      const x = lo + ((hi - lo) * i) / n,
        y = I.F(x)
      c.lineTo(X(x), Number.isFinite(y) ? clampY(Y(y)) : Y(0))
    }
    c.lineTo(X(hi), Y(0))
    c.closePath()
    c.save()
    c.globalAlpha = 0.26
    c.fillStyle = col
    c.fill()
    c.globalAlpha = 0.8
    c.strokeStyle = col
    c.lineWidth = 1.2 * (k || 1)
    c.setLineDash([4 * (k || 1), 3 * (k || 1)])
    c.beginPath()
    for (const x of [lo, hi]) {
      const y = I.F(x)
      c.moveTo(X(x), Y(0))
      c.lineTo(X(x), Number.isFinite(y) ? clampY(Y(y)) : Y(0))
    }
    c.stroke()
    c.restore()
    if (g.quiet) continue
    const mid = (lo + hi) / 2,
      ym = I.F(mid)
    tag(
      (g.name ? g.name + ' ' : '') + (Number.isFinite(I.v) ? '≈ ' + geoNum(I.v, 3) : en('not defined', 'non définie')),
      X(mid),
      clamp((Y(0) + (Number.isFinite(ym) ? Y(ym) : Y(0))) / 2, T + fs * 1.6, T + H - fs * 0.4),
      col,
      'middle'
    )
  }
  for (const g of sc.objs) {
    if (g.hidden || g.kind !== 'sum') continue
    const S = geoSumOf(g, res)
    if (!S) continue
    const col = tone(g.color || blue),
      y0 = Y(0)
    c.save()
    c.beginPath()
    for (const [x0, x1, y] of S.rects) {
      const yy = clampY(Y(y))
      c.rect(X(x0), Math.min(y0, yy), X(x1) - X(x0), Math.abs(yy - y0))
    }
    c.globalAlpha = 0.22
    c.fillStyle = col
    c.fill()
    c.globalAlpha = 0.85
    c.strokeStyle = col
    c.lineWidth = (S.n > 80 ? 0.6 : 1.1) * (k || 1)
    c.stroke()
    c.restore()
    if (g.quiet) continue
    // An upper or left sum is labelled above its rectangles, a lower sum inside them, just above the axis.
    const a = geoNumber(g.a, res),
      b = geoNumber(g.b, res),
      top = Math.min(...S.rects.map(r => Y(r[2])), y0)
    tag(
      (g.name ? g.name + ' ' : '') + '≈ ' + geoNum(S.v, 3),
      (X(a) + X(b)) / 2,
      clamp(g.at === 'low' ? y0 - fs * 0.9 : top - 6 * (k || 1), T + fs * 1.4, T + H - fs * 0.4),
      col
    )
  }
  for (const g of sc.objs) {
    if (g.hidden || g.kind !== 'poly') continue
    const q = g.v.map(n => pts.get(n))
    if (q.some(p => !p)) continue
    c.beginPath()
    q.forEach((p, i) => {
      const [x, y] = P(p)
      i ? c.lineTo(x, y) : c.moveTo(x, y)
    })
    c.closePath()
    const col = tone(g.color || '#8e44ad')
    c.save()
    c.globalAlpha = 0.16
    c.fillStyle = col
    c.fill()
    c.restore()
    glow(g)
    c.strokeStyle = col
    c.lineWidth = lw(g)
    dashed(g)
    c.stroke()
    c.setLineDash([])
  }
  for (const g of sc.objs) {
    if (g.hidden || g.kind !== 'angle') continue
    const A = geoAngleOf(g, pts)
    if (!A) continue
    const [x, y] = P(A.O),
      r = g.r ? g.r * unit : 30 * (k || 1),
      col = tone(g.color || geoCurve),
      right = Math.abs(A.v - Math.PI / 2) < 1e-6 || Math.abs(A.v - (3 * Math.PI) / 2) < 1e-6
    // On screen the sides follow the stretch of the axes: their directions are taken in pixels.
    const dirOf = t => {
        const dx = Math.cos(t) * unit,
          dy = Math.sin(t) * uy,
          d = Math.hypot(dx, dy)
        return [dx / d, -dy / d]
      },
      u = dirOf(A.a1),
      w = dirOf(A.a1 + A.v)
    c.save()
    c.beginPath()
    c.moveTo(x, y)
    if (right) {
      const s = r * 0.55
      c.lineTo(x + u[0] * s, y + u[1] * s)
      c.lineTo(x + (u[0] + w[0]) * s, y + (u[1] + w[1]) * s)
      c.lineTo(x + w[0] * s, y + w[1] * s)
    } else {
      const a = Math.atan2(-u[1], u[0])
      let b = Math.atan2(-w[1], w[0])
      while (b < a) b += 2 * Math.PI
      c.arc(x, y, r, -a, -b, true)
    }
    c.closePath()
    c.globalAlpha = 0.2
    c.fillStyle = col
    c.fill()
    c.globalAlpha = 1
    glow(g)
    c.strokeStyle = col
    c.lineWidth = 1.6 * (k || 1)
    c.stroke()
    c.restore()
    if (g.lab === 'none') continue
    const m = dirOf(A.a1 + A.v / 2),
      R = r + fs * 1.1
    tag(
      g.cap ? geoCaption(g, res) : (g.name ? g.name + ' = ' : '') + geoNum((A.v * 180) / Math.PI, 1) + '°',
      x + m[0] * R,
      y + m[1] * R,
      col,
      'middle'
    )
  }
  for (const g of sc.objs) {
    if (g.hidden || ['fn', 'pt', 'num', 'integ', 'poly', 'sum', 'angle'].includes(g.kind)) continue
    c.beginPath()
    let head = null
    if (g.kind === 'xeq') {
      if (!Number.isFinite(g.k)) continue
      const x = X(g.k)
      c.moveTo(x, T)
      c.lineTo(x, T + H)
    } else if (g.kind === 'seg' || g.kind === 'line' || g.kind === 'vec') {
      const p = pts.get(g.a),
        q = pts.get(g.b)
      if (!p || !q) continue
      let [x1, y1] = P(p),
        [x2, y2] = P(q),
        d = Math.hypot(x2 - x1, y2 - y1)
      if (d < 1e-9) continue
      if (g.kind === 'line') {
        const t = (W + H + 2 * Math.hypot(x1 - L - W / 2, y1 - T - H / 2)) / d
        ;[x1, y1, x2, y2] = [x1 - (x2 - x1) * t, y1 - (y2 - y1) * t, x1 + (x2 - x1) * (t + 1), y1 + (y2 - y1) * (t + 1)]
      }
      if (g.kind === 'vec') {
        const a = Math.min(d * 0.45, 11 * (k || 1)),
          ux = (x2 - x1) / d,
          uy = (y2 - y1) / d
        head = [
          x2,
          y2,
          x2 - ux * a - uy * a * 0.55,
          y2 - uy * a + ux * a * 0.55,
          x2 - ux * a + uy * a * 0.55,
          y2 - uy * a - ux * a * 0.55
        ]
        x2 -= ux * a * 0.7
        y2 -= uy * a * 0.7
      }
      c.moveTo(x1, y1)
      c.lineTo(x2, y2)
    } else if (g.kind === 'circ') {
      const o = pts.get(g.c),
        r = geoRadius(g, pts)
      if (!o || !(r > 0)) continue
      c.ellipse(X(o[0]), Y(o[1]), r * unit, r * uy, 0, 0, Math.PI * 2)
    } else if (g.kind === 'tan') {
      const t = geoTangent(g, res)
      if (!t) continue
      const span = (W + H) / Math.min(unit, uy),
        y = x => t.y + t.m * (x - t.x)
      c.moveTo(X(t.x - span), Y(y(t.x - span)))
      c.lineTo(X(t.x + span), Y(y(t.x + span)))
    } else continue
    const col = tone(g.color || (g.kind === 'tan' ? colorOf(g.f) : ink))
    glow(g)
    c.strokeStyle = col
    c.lineWidth = lw(g)
    dashed(g)
    c.stroke()
    c.setLineDash([])
    if (head) {
      c.beginPath()
      c.moveTo(head[0], head[1])
      c.lineTo(head[2], head[3])
      c.lineTo(head[4], head[5])
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
  }
  for (const g of sc.objs) {
    if (g.hidden || g.kind !== 'fn') continue
    c.beginPath()
    for (const path of geoPaths(res.fnOf.get(g), geoFnId(g, res), sc, W, H, res.dom.get(g)))
      path.forEach(([x, y], i) => (i ? c.lineTo(L + x, T + y) : c.moveTo(L + x, T + y)))
    glow(g)
    c.strokeStyle = tone(g.color || geoCurve)
    c.lineWidth = lw(g)
    dashed(g)
    c.stroke()
    c.setLineDash([])
  }
  const pr0 = k ? 4.6 * k : Math.max(4, fs * 0.34)
  for (const g of sc.objs) {
    if (g.hidden || g.kind !== 'pt') continue
    const p = pts.get(g.name)
    if (!p) continue
    const [x, y] = P(p),
      col = tone(g.color || geoPoints),
      pr = pr0 * (g.w ? g.w / 2 : 1)
    if (st.hl === g.name) {
      c.save()
      c.globalAlpha = dark ? 0.35 : 0.22
      c.fillStyle = dark ? '#ffffff' : '#3b4252'
      c.beginPath()
      c.arc(x, y, pr * 2.2, 0, Math.PI * 2)
      c.fill()
      c.restore()
    }
    c.beginPath()
    c.arc(x, y, pr, 0, Math.PI * 2)
    c.fillStyle = col
    c.fill()
    c.lineWidth = Math.max(1, pr * 0.3)
    c.strokeStyle = paper
    c.stroke()
    if (g.lab === 'none') continue
    const text = g.cap
      ? geoCaption(g, res)
      : (g.name || '') +
        (g.lab === 'c' || (g.calc && g.calc !== 'mid') ? ' (' + geoNum(p[0]) + sep + geoNum(p[1]) + ')' : '')
    c.font = '600 ' + fs * 1.02 + 'px DM'
    c.textAlign = 'left'
    c.textBaseline = 'bottom'
    c.lineJoin = 'round'
    c.lineWidth = 3 * (k || 1)
    c.strokeStyle = paper
    c.strokeText(text, x + pr + 2, y - pr)
    c.fillStyle = col
    c.fillText(text, x + pr + 2, y - pr)
  }
  // Captions of lines and shapes: middle of a segment, second point of a line, contact of a tangent, centre of a polygon.
  for (const g of sc.objs) {
    if (g.hidden || !g.cap || ['pt', 'angle', 'fn', 'num'].includes(g.kind)) continue
    let at = null
    if (g.kind === 'seg' || g.kind === 'vec') {
      const a = pts.get(g.a),
        b = pts.get(g.b)
      if (a && b) at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    } else if (g.kind === 'line') at = pts.get(g.b)
    else if (g.kind === 'tan') {
      const t = geoTangent(g, res)
      if (t) at = [t.x, t.y]
    } else if (g.kind === 'poly') {
      const q = g.v.map(n => pts.get(n))
      if (q.every(Boolean))
        at = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]
    } else if (g.kind === 'circ') {
      const o = pts.get(g.c),
        r = geoRadius(g, pts)
      if (o && r > 0) at = [o[0], o[1] + r]
    }
    if (!at) continue
    const [x, y] = P(at),
      col = tone(g.color || ink)
    tag(
      geoCaption(g, res),
      x,
      y - (g.kind === 'poly' ? -fs * 0.5 : 7 * (k || 1)),
      col,
      g.kind === 'poly' ? 'middle' : 'bottom'
    )
  }
  if (st.legend) {
    const rows = sc.objs
      .filter(g => !g.hidden && (g.kind === 'fn' || g.kind === 'num'))
      .map(g => {
        if (g.kind === 'num') return { text: g.name + ' = ' + geoNum(g.v), color: tone(g.color || ink) }
        const r = plotTry(g.src, res.scope)
        return (
          r && { text: (g.name ? g.name + '(x)' : 'y') + ' = ' + plotLabel(r.text), color: tone(g.color || geoCurve) }
        )
      })
      .filter(Boolean)
    if (rows.length) {
      const lf = k ? 13 * k : fs * 1.1,
        pad = k ? 6 * k : 6,
        lh = lf * 1.35
      c.font = '700 ' + lf + 'px DM'
      c.textBaseline = 'top'
      c.textAlign = 'left'
      const tw = Math.max(...rows.map(r => c.measureText(r.text).width))
      c.globalAlpha = 0.9
      c.fillStyle = paper
      c.fillRect(L + pad, T + pad, tw + 2 * pad, rows.length * lh + pad * 1.2)
      c.globalAlpha = 1
      rows.forEach((r, i) => {
        c.fillStyle = r.color
        c.fillText(r.text, L + 2 * pad, T + pad * 1.6 + i * lh)
      })
    }
  }
  c.restore()
  c.save()
  c.strokeStyle = grid
  c.lineWidth = k ? 1.2 * k : 1.2
  c.strokeRect(L, T, W, H)
  c.restore()
}
function drawGraph(c, o, dark) {
  const { L, T, W, H } = graphFrame(o)
  geoDraw(c, L, T, W, H, graphScene(o), dark, graphStyle(o))
}
// Older graphs are hit on their curve; grapher scenes only on their frame, so annotations on top can be erased.
function graphHit([x, y], o, r) {
  const { L, T, R, B } = graphFrame(o)
  if (o.objs) {
    const e = r + 3
    return x >= L - e && x <= R + e && y >= T - e && y <= B + e && (x < L + e || x > R - e || y < T + e || y > B - e)
  }
  const d = r + (o.w || 2.6)
  for (const path of graphCurve(o))
    for (let i = 1; i < path.length; i++)
      if (distSegment(x, y, [L + path[i - 1][0], T + path[i - 1][1]], [L + path[i][0], T + path[i][1]]) <= d)
        return true
  return false
}
function movableAt([x, y]) {
  const items = current().items
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i]
    if (
      (o.type === 'graph' || o.type === 'image' || o.type === 'note') &&
      !o.pin &&
      x >= o.pts[0][0] &&
      x <= o.pts[1][0] &&
      y >= o.pts[0][1] &&
      y <= o.pts[1][1]
    )
      return o
  }
  return null
}
