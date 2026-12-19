// Grapher: a small GeoGebra-style window (algebra list + graphics view) opened by the ƒx tool,
// and the interactive preview of the LaTeX dialog. Both use geoMount; geoDraw (plot.js) draws them.
// Three classic scripts, loaded in this order: geo.js (state, view, commands and objects), geo-window.js (the grapher
// window, object menu, models, merge and split of board graphs), geo-calc.js (LaTeX preview and calculator).
// A capture becomes a vector 'graph' item holding the scene {objs, xr, yc, cap}: sharp at any zoom, themed, exported on light paper.
// Objects: fn (f(x) = …, optional domain dom), pt (free, on a curve with on, or computed with calc: root, ext, inter, mid),
// seg, line, vec, circ, poly, xeq, tan (tangent), integ (area under a curve) and num (slider, can be animated).
// Orange by default, like the accent of the app: curves #ef771b, points a deeper #e8590c.
const geoKey = rootKey + 'geo',
  geoCurve = '#ef771b',
  geoPoints = '#e8590c',
  geoPalette = [geoCurve, blue, red, green, '#8e44ad', '#0097a7']
const geoPools = {
  pt: 'ABCDEFGHIJKLMNOPQRSTUVW',
  fn: 'fghpqruvw',
  seg: 'abdijklmnost',
  line: 'abdijklmnost',
  xeq: 'abdijklmnost',
  circ: 'c',
  num: 'abcdkmnpqrstuvwz',
  integ: 'stuvw',
  sum: 'stuvw',
  tan: 'tdlmn',
  vec: 'uvwz',
  poly: 'pqrt',
  angle: 'αβγδθφψ'
}
const geoReserved = new Set(['x', 'y', 'e', 'pi', ...Object.keys(plotFns)])
// Colour of new curves, chosen in the preview of the formula window (blue by default).
const geoSwatches = [geoCurve, blue, red, green, '#8e44ad', ink]
let geoFnColor = readLocal(rootKey + 'fnColor', geoCurve) || geoCurve
// Once: the former default blue becomes orange.
if (readLocal(rootKey + 'geoOrange', 0) < 1) {
  if (geoFnColor === blue) {
    geoFnColor = geoCurve
    writeLocal(rootKey + 'fnColor', geoCurve)
  }
  writeLocal(rootKey + 'geoOrange', 1)
}
let geoState = geoLoad(),
  geoTool = 'move',
  geoCtl = null,
  geoPending = null,
  texScene = null,
  texCtl = null,
  texTool = 'move',
  geoPalOpen = null,
  geoAnimFrame = null,
  geoAnimLast = 0
function geoBlank() {
  return { view: { cx: 0, cy: 0, unit: 46 }, grid: true, objs: [] }
}
function geoLoad() {
  const s = readLocal(geoKey, null)
  if (!(s?.view && Array.isArray(s.objs))) return geoBlank()
  for (const g of s.objs) if (g.color === '#1565c0') g.color = geoPoints
  return s
}
function geoSave() {
  writeLocal(geoKey, geoState)
}
const geoClean = v => +(+v).toPrecision(12)

// Interactive view on a canvas. sc = {view:{cx,cy,unit}, grid, objs}; unit 0 means "fit x from −5.5 to 5.5".
// opt: tool(), add(point spec) → object, pick(point) for construction tools, click(object), changed(final),
// special(tool, px, py) for tools that act on curves, legend.
function geoMount(canvas, sc, opt) {
  const c = canvas.getContext('2d')
  let W = 0,
    H = 0,
    drag = null,
    hl = null
  // view.ry: y unit / x unit, other than 1 once an axis has been stretched (long press on it).
  const unit = () => sc.view.unit,
    uy = () => sc.view.unit * (sc.view.ry || 1)
  const toMath = (px, py) => [sc.view.cx + (px - W / 2) / unit(), sc.view.cy - (py - H / 2) / uy()]
  const toPx = ([x, y]) => [W / 2 + (x - sc.view.cx) * unit(), H / 2 - (y - sc.view.cy) * uy()]
  function draw() {
    const d = devicePixelRatio || 1
    c.setTransform(d, 0, 0, d, 0, 0)
    c.clearRect(0, 0, W, H)
    if (W && H)
      geoDraw(c, 0, 0, W, H, { ...sc.view, grid: sc.grid, objs: sc.objs }, isNight(), {
        k: 1,
        alpha: 1,
        legend: opt.legend !== false,
        hl,
        axis: drag?.axis
      })
  }
  function size() {
    const r = canvas.getBoundingClientRect(),
      d = devicePixelRatio || 1
    W = Math.round(r.width)
    H = Math.round(r.height)
    if (!W || !H) return
    if (!sc.view.unit) sc.view.unit = W / 11
    canvas.width = W * d
    canvas.height = H * d
    draw()
  }
  function pointAt(px, py) {
    const { pts } = geoResolve(sc.objs)
    let best = null,
      bd = 12
    for (const g of sc.objs) {
      if (g.kind !== 'pt' || g.hidden || !pts.has(g.name)) continue
      const [x, y] = toPx(pts.get(g.name)),
        d = Math.hypot(x - px, y - py)
      if (d < bd) {
        bd = d
        best = g
      }
    }
    return best
  }
  function curveAt(px, py) {
    const [x] = toMath(px, py),
      { fns } = geoResolve(sc.objs)
    for (const g of sc.objs) {
      if (g.kind !== 'fn' || g.hidden || !fns.has(g.name)) continue
      const y = fns.get(g.name)(x)
      if (Number.isFinite(y) && Math.abs(toPx([x, y])[1] - py) < 10) return g
    }
    return null
  }
  // Any object under the pen, nearest kinds first: points, then lines and shapes, then curves and areas.
  function objAt(px, py) {
    const p = pointAt(px, py)
    if (p) return p
    const res = geoResolve(sc.objs),
      { pts } = res,
      near = 9,
      P = q => toPx(q)
    const lineDist = (a, b) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        d = Math.hypot(dx, dy)
      return d < 1e-9 ? Infinity : Math.abs((px - a[0]) * dy - (py - a[1]) * dx) / d
    }
    for (const g of [...sc.objs].reverse()) {
      if (g.hidden) continue
      if (g.kind === 'seg' || g.kind === 'vec' || g.kind === 'line') {
        const a = pts.get(g.a),
          b = pts.get(g.b)
        if (a && b && (g.kind === 'line' ? lineDist(P(a), P(b)) : distSegment(px, py, P(a), P(b))) < near) return g
      } else if (g.kind === 'circ') {
        const o = pts.get(g.c),
          r = geoRadius(g, pts)
        if (o && r > 0) {
          const [x, y] = toMath(px, py)
          if (Math.abs(Math.hypot(x - o[0], y - o[1]) - r) * Math.min(unit(), uy()) < near) return g
        }
      } else if (g.kind === 'xeq') {
        if (Number.isFinite(g.k) && Math.abs(P([g.k, 0])[0] - px) < near) return g
      } else if (g.kind === 'tan') {
        const t = geoTangent(g, res)
        if (t && lineDist(P([t.x, t.y]), P([t.x + 1, t.y + t.m])) < near) return g
      } else if (g.kind === 'poly') {
        const q = g.v.map(n => pts.get(n))
        if (q.every(Boolean)) {
          const Q = q.map(P)
          if (Q.some((a, i) => distSegment(px, py, a, Q[(i + 1) % Q.length]) < near)) return g
        }
      }
    }
    const curve = curveAt(px, py)
    if (curve) return curve
    const [x, y] = toMath(px, py)
    for (const g of [...sc.objs].reverse()) {
      if (g.hidden) continue
      if (g.kind === 'poly') {
        const q = g.v.map(n => pts.get(n))
        if (q.every(Boolean)) {
          let inside = false
          for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
            const [xi, yi] = q[i],
              [xj, yj] = q[j]
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
          }
          if (inside) return g
        }
      }
      if (g.kind === 'sum') {
        const S = geoSumOf(g, res)
        if (S?.rects.some(([x0, x1, h]) => x >= x0 && x <= x1 && y >= Math.min(0, h) && y <= Math.max(0, h))) return g
      }
      if (g.kind === 'angle') {
        const A = geoAngleOf(g, pts)
        if (A) {
          const [ox, oy] = P(A.O),
            d = Math.hypot(px - ox, py - oy),
            [mx, my] = toMath(px, py),
            t = (((Math.atan2(my - A.O[1], mx - A.O[0]) - A.a1) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
          if (d < (g.r ? g.r * unit() : 30) + 4 && t <= A.v) return g
        }
      }
      if (g.kind === 'integ') {
        const I = geoIntegralOf(g, res)
        if (I && x >= Math.min(I.a, I.b) && x <= Math.max(I.a, I.b)) {
          const v = I.F(x)
          if (Number.isFinite(v) && y >= Math.min(0, v) && y <= Math.max(0, v)) return g
        }
      }
    }
    return null
  }
  // A point whose coordinates follow one or two sliders (B = (a ; 0), M = (cos(t) ; sin(t))) is dragged through
  // them: each drag step looks for the slider values that bring it nearest to the pen (sampling, then refining).
  function follows(g) {
    if (g.on || g.calc || g.fix || ![g.x, g.y].some(v => typeof v === 'string')) return null
    const scope = geoScope(sc.objs),
      names = new Set()
    for (const v of [g.x, g.y])
      if (typeof v === 'string')
        try {
          for (const t of plotTokens(plotText(v), [...scope.vars, ...scope.fns]))
            if (scope.vars.includes(t.v)) names.add(t.v)
        } catch {
          return null
        }
    const nums = sc.objs.filter(o => o.kind === 'num' && names.has(o.name))
    return nums.length && nums.length <= 2 ? nums : null
  }
  function dragThrough(g, nums, target) {
    const res = geoResolve(sc.objs),
      vars = plotEnv.vars
    const at = () => [geoNumber(g.x, res), geoNumber(g.y, res)]
    const cost = () => {
      const p = at()
      return Number.isFinite(p[0]) && Number.isFinite(p[1])
        ? (p[0] - target[0]) ** 2 + (p[1] - target[1]) ** 2
        : Infinity
    }
    for (let round = 0; round < (nums.length > 1 ? 3 : 1); round++)
      for (const s of nums) {
        const tryV = v => {
          vars[s.name] = v
          return cost()
        }
        let best = s.v,
          bc = tryV(best)
        for (let i = 0; i <= 96; i++) {
          const v = s.min + ((s.max - s.min) * i) / 96,
            c = tryV(v)
          if (c < bc) {
            bc = c
            best = v
          }
        }
        let span = (s.max - s.min) / 96
        for (let i = 0; i < 24; i++) {
          span /= 2
          for (const v of [best - span, best + span])
            if (v >= s.min && v <= s.max) {
              const c = tryV(v)
              if (c < bc) {
                bc = c
                best = v
              }
            }
        }
        const step = s.step || niceStep((s.max - s.min) / 100)
        s.v = geoClean(clamp(Math.round(best / step) * step, s.min, s.max))
        vars[s.name] = s.v
      }
  }
  // Free points snap to the grid when close to it, otherwise round to about one pixel.
  const snapValue = (v, px, u = unit()) => {
    const s = niceStep(48 / u) / 2,
      n = Math.round(v / s) * s
    if (Math.abs(n - v) * u < px) return geoClean(n)
    const q = niceStep(1 / u)
    return geoClean(Math.round(v / q) * q)
  }
  function spot(px, py) {
    const curve = curveAt(px, py),
      [x, y] = toMath(px, py)
    return curve
      ? { kind: 'pt', on: curve.name, x: snapValue(x, 6) }
      : { kind: 'pt', x: snapValue(x, 8), y: snapValue(y, 8, uy()) }
  }
  function zoom(f, px = W / 2, py = H / 2) {
    const [x, y] = toMath(px, py),
      u = clamp(unit() * f, 1.2, 8000)
    sc.view.unit = u
    sc.view.cx = geoClean(x - (px - W / 2) / u)
    sc.view.cy = geoClean(y + (py - H / 2) / uy())
    draw()
    opt.changed?.(false)
  }
  // Axis under the pen ('x' or 'y'), where it is drawn (at the edge when the origin is out of view).
  const axisAnchor = () => {
    const [x, y] = toPx([0, 0])
    return [clamp(x, 0, W), clamp(y, 0, H)]
  }
  function axisAt(px, py) {
    const [x, y] = axisAnchor(),
      dx = Math.abs(px - x),
      dy = Math.abs(py - y)
    return dy < 9 && dy <= dx ? 'x' : dx < 9 ? 'y' : null
  }
  // Stretch from the long press: the axis line stays where it is, the scale of the other direction is kept.
  function stretch(px, py) {
    const d = drag,
      [col, row] = d.row
    if (d.axis === 'y') {
      sc.view.ry = geoClean(clamp(d.ry * Math.exp((d.y - py) / 140), 0.02, 50))
      sc.view.cy = geoClean(d.at[1] - (H / 2 - row) / uy())
    } else {
      const u = clamp(d.unit * Math.exp((px - d.x) / 140), 1.2, 8000)
      sc.view.ry = geoClean(clamp((d.ry * d.unit) / u, 0.02, 50))
      sc.view.unit = u
      sc.view.cx = geoClean(d.at[0] - (col - W / 2) / u)
    }
    if (Math.abs(sc.view.ry - 1) < 0.02) delete sc.view.ry
    draw()
    opt.changed?.(false)
  }
  // Same buttons as the board: the pen's side button (right click) erases whole objects, the middle click moves.
  const erase = (px, py) => {
    const g = objAt(px, py)
    if (g) {
      opt.erase(g)
      if (hl === g.name) hl = null
      draw()
    }
  }
  canvas.onpointerdown = e => {
    if (e.button > 2 && e.button !== 5) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    canvas.focus({ preventScroll: true })
    const px = e.offsetX,
      py = e.offsetY,
      tool = opt.tool()
    opt.menu?.(null)
    if (e.button !== 0) {
      const act = e.button === 5 || e.buttons & 32 ? 'erase' : e.button === 2 ? barrelAct : middleAct
      if (opt.erase && ['rubStroke', 'rubSmall', 'rub', 'erase'].includes(act)) {
        drag = { erase: true }
        canvas.style.cursor = 'cell'
        erase(px, py)
        return
      }
      drag = { pan: true, x: px, y: py }
      return
    }
    // A long press on an object opens its options (colour, thickness, line style).
    const held = !opt.menu ? null : tool === 'move' ? objAt(px, py) : tool === 'point' ? pointAt(px, py) : null
    const press = held
      ? {
          timer: setTimeout(() => {
            if (drag?.press === press) {
              drag = null
              hl = held.name
              draw()
              opt.menu(held, px, py)
            }
          }, 500),
          x: px,
          y: py
        }
      : null
    if (opt.special && (tool === 'tangent' || tool === 'special')) {
      opt.special(tool, px, py)
      draw()
      return
    }
    const hit = pointAt(px, py)
    if (tool === 'move' || tool === 'point') {
      // Computed points follow their curves: a click selects them, they cannot be dragged.
      if (hit) {
        const nums = follows(hit)
        drag = {
          pt: hit,
          nums,
          moved: false,
          x0: px,
          y0: py,
          fixed: !nums && (!!hit.calc || !!hit.fix || typeof hit.x === 'string' || typeof hit.y === 'string'),
          press
        }
        hl = hit.name
        draw()
        return
      }
      if (tool === 'point' && !held) {
        const g = opt.add?.(spot(px, py))
        if (g) {
          drag = { pt: g, moved: true }
          hl = g.name
          draw()
          opt.changed?.(false)
        }
        return
      }
      // A long press on an axis (away from the objects) stretches it: drag up or down for the y-axis, sideways for the x-axis.
      const ax = !held && axisAt(px, py)
      if (ax) {
        const p = {
          x: px,
          y: py,
          timer: setTimeout(() => {
            if (drag?.press === p) {
              drag = {
                axis: ax,
                x: px,
                y: py,
                unit: unit(),
                ry: sc.view.ry || 1,
                at: toMath(...axisAnchor()),
                row: axisAnchor()
              }
              canvas.style.cursor = ax === 'y' ? 'ns-resize' : 'ew-resize'
              draw()
            }
          }, 450)
        }
        drag = { pan: true, x: px, y: py, press: p, still: true }
        return
      }
      drag = { pan: true, x: px, y: py, press, still: !!held }
      return
    }
    const g = hit || opt.add?.(spot(px, py))
    if (g) {
      opt.pick?.(g)
      draw()
    }
  }
  canvas.onpointermove = e => {
    const px = e.offsetX,
      py = e.offsetY
    if (!drag) {
      canvas.style.cursor = pointAt(px, py) ? 'grab' : opt.tool() === 'move' ? 'default' : 'crosshair'
      return
    }
    if (drag.press && Math.hypot(px - drag.press.x, py - drag.press.y) > 6) {
      clearTimeout(drag.press.timer)
      drag.press = null
    }
    if (drag.erase) {
      erase(px, py)
      return
    }
    if (drag.axis) {
      stretch(px, py)
      return
    }
    if (drag.still && drag.press) return
    if (drag.pan) {
      sc.view.cx = geoClean(sc.view.cx - (px - drag.x) / unit())
      sc.view.cy = geoClean(sc.view.cy + (py - drag.y) / uy())
      drag.x = px
      drag.y = py
      drag.moved = true
      canvas.style.cursor = 'grabbing'
      draw()
      return
    }
    const g = drag.pt,
      [x, y] = toMath(px, py)
    if (drag.fixed || (!drag.moved && Math.hypot(px - drag.x0, py - drag.y0) < 3)) return
    drag.moved = true
    if (drag.nums) dragThrough(g, drag.nums, [x, y])
    else if (g.on) g.x = snapValue(x, 6)
    else {
      g.x = snapValue(x, 8)
      g.y = snapValue(y, 8, uy())
    }
    draw()
    opt.changed?.(false)
  }
  canvas.onpointerup = canvas.onpointercancel = e => {
    if (!drag) return
    const d = drag
    drag = null
    if (d.press) clearTimeout(d.press.timer)
    if (d.erase) {
      canvas.style.cursor = ''
      opt.changed?.(true)
      return
    }
    if (d.pt && !d.moved) opt.click?.(d.pt)
    if (!opt.keepHl) hl = null
    draw()
    opt.changed?.(true)
  }
  canvas.oncontextmenu = e => e.preventDefault()
  // Double click on an axis: the same unit on both axes again.
  canvas.ondblclick = e => {
    if (!axisAt(e.offsetX, e.offsetY) || (sc.view.ry || 1) === 1) return
    const [, y] = toMath(...axisAnchor())
    delete sc.view.ry
    sc.view.cy = geoClean(y + (axisAnchor()[1] - H / 2) / uy())
    draw()
    opt.changed?.(true)
  }
  canvas.onwheel = e => {
    e.preventDefault()
    zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY)
  }
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  size()
  return {
    draw,
    zoom,
    size: () => [W, H],
    pointAt,
    curveAt,
    objAt,
    toPx,
    spot,
    get hl() {
      return hl
    },
    highlight(n) {
      hl = n
      draw()
    },
    destroy() {
      ro.disconnect()
      canvas.onpointerdown = canvas.onpointermove = canvas.onwheel = null
    }
  }
}
// Board item from a scene shown at W×H pixels: same view and look, at most 80% of the board width so the text stays readable.
function geoItem(sc, W, H) {
  const { cx, cy, unit, ry } = sc.view,
    view = room.getBoundingClientRect()
  const w = Math.round(Math.min(W, 0.8 * view.width) / scale),
    h = Math.round((w * H) / W)
  const objs = JSON.parse(JSON.stringify(sc.objs)).map(g => {
    delete g.anim
    delete g.dir
    return g
  })
  return {
    type: 'graph',
    objs,
    xr: [geoClean(cx - W / 2 / unit), geoClean(cx + W / 2 / unit)],
    yc: geoClean(cy),
    ...(ry && ry !== 1 ? { ry } : {}),
    grid: sc.grid !== false,
    cap: { w: W },
    pts: [
      [0, 0],
      [w, h]
    ],
    color: ink,
    w: 0
  }
}
// Runs fn when the dialog really closes. The close event comes after close(): when a window closes and another
// opens at once, the late event finds the dialog open again and is ignored.
function onModalClose(fn, dialog = $('#modal')) {
  const done = () => {
    if (dialog.open) return
    dialog.removeEventListener('close', done)
    fn()
  }
  dialog.addEventListener('close', done)
}
function geoCleanup() {
  cancelAnimationFrame(geoAnimFrame)
  geoAnimFrame = null
  geoAnimLast = 0
  if (geoState.objs.some(g => g.anim)) {
    for (const g of geoState.objs) delete g.anim
    geoSave()
  }
  geoCtl?.destroy()
  texCtl?.destroy()
  geoCtl = texCtl = texScene = geoPending = null
  geoPalOpen = null
}

// ——— Names, parsing and edits of the grapher's objects ———
function geoName(kind, objs = geoState.objs) {
  const used = new Set(objs.map(g => g.name)),
    pool = geoPools[kind] || geoPools.seg
  for (const ch of pool) if (!used.has(ch)) return ch
  for (let i = 1; ; i++) for (const ch of pool) if (!used.has(ch + '_' + i)) return ch + '_' + i
}
const geoScopeNow = () => geoScope(geoState.objs)
function geoConst(s, scope = geoScopeNow()) {
  const r = plotCompile(s, scope)
  if (r.usesX) throw Error(en('A number is expected here: ', 'Un nombre est attendu ici : ') + s)
  const v = r.f(0)
  if (!Number.isFinite(v)) throw Error(en('This number is not defined: ', 'Ce nombre n’est pas défini : ') + s)
  return geoClean(v)
}
// A bound that may follow a slider: kept as an expression when it uses one ("a", "2a+1"), else a number.
function geoBound(s, scope = geoScopeNow()) {
  const r = plotCompile(s, scope)
  if (r.usesX) throw Error(en('A number is expected here: ', 'Un nombre est attendu ici : ') + s)
  return r.usesVar ? String(s).trim() : geoConst(s, scope)
}
// "1,5 ; 2" or "1.5, 2". A French decimal comma without ";" is read when it cannot be ambiguous.
function geoArgs(s, n) {
  const parts = (s.includes(';') ? s.split(';') : s.split(',')).map(t => t.trim())
  if (parts.length === n) return parts
  if (n === 2 && parts.length === 3 && /^[A-Za-z]/.test(parts[0])) return [parts[0], parts[1] + '.' + parts[2]]
  if (n === 2 && parts.length === 4) return [parts[0] + '.' + parts[1], parts[2] + '.' + parts[3]]
  throw Error(
    en('Separate the values with a comma, as in (1.5, 2).', 'Sépare les valeurs par un point-virgule, comme (1,5 ; 2).')
  )
}
// Arguments of a command: split on ";" (or on "," when there is none), outside brackets.
function geoSplit(s) {
  const sep = /;/.test(s) ? ';' : ',',
    out = []
  let depth = 0,
    cur = ''
  for (const ch of s) {
    if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch)) depth--
    if (ch === sep && !depth) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  out.push(cur.trim())
  return out
}
function geoFn(name, src, scope = geoScopeNow()) {
  plotCompile(src, scope)
  return { kind: 'fn', name, src: /\\/.test(src) ? plotTidy(plotText(src)) : src.trim() }
}
function geoSlider(name, v, lo, hi, step) {
  lo ??= Math.min(-5, Math.floor(v))
  hi ??= Math.max(5, Math.ceil(v))
  return { kind: 'num', name, v, min: lo, max: hi, step: step || niceStep((hi - lo) / 100), plain: true }
}
function geoViewRange() {
  const W = geoCtl?.size()[0] || 640,
    { cx, unit } = geoState.view
  return [cx - W / 2 / unit, cx + W / 2 / unit]
}
// Roots, extrema or intersections seen in the graphics view, as points that keep following the curves.
function geoFound(calc, f, g, name) {
  const res = geoResolve(geoState.objs),
    F = res.fns.get(f),
    G = g != null ? res.fns.get(g) : null
  if (!F) throw Error(en('Unknown function: ', 'Fonction inconnue : ') + f)
  if (calc === 'inter' && !G) throw Error(en('Unknown function: ', 'Fonction inconnue : ') + g)
  const [a, b] = geoViewRange(),
    h = calc === 'root' ? F : calc === 'ext' ? x => plotDerive(F, x, 1) : x => F(x) - G(x)
  const xs = geoRoots(h, a, b, 800).slice(0, 8)
  if (!xs.length)
    throw Error(
      calc === 'root'
        ? en('No root in the visible part of the graph.', 'Aucune racine dans la partie visible du graphique.')
        : calc === 'ext'
          ? en('No extremum in the visible part of the graph.', 'Aucun extremum dans la partie visible du graphique.')
          : en(
              'No intersection in the visible part of the graph.',
              'Aucune intersection dans la partie visible du graphique.'
            )
    )
  const span = Math.max((b - a) / 40, 1e-6)
  return xs.map((x, i) => ({
    kind: 'pt',
    name: i ? null : name,
    calc,
    f,
    ...(g != null ? { g } : {}),
    near: geoClean(x),
    span
  }))
}
const geoFold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
// GeoGebra-style commands, in French or English. Returns null when s is not one of them.
function geoCommand(s, name, scope) {
  const m = s.match(/^([A-Za-zÀ-ÿ]+)\s*\((.*)\)$/)
  if (!m) return null
  const cmd = geoFold(m[1]),
    body = m[2],
    two = () => geoArgs(body, 2),
    args = () => geoSplit(body)
  const isFn = n => scope.fns.includes(n),
    isPt = n => geoState.objs.some(g => g.kind === 'pt' && g.name === n)
  const needFn = n => {
    if (!isFn(n)) throw Error(en('Unknown function: ', 'Fonction inconnue : ') + n)
    return n
  }
  switch (cmd) {
    case 'segment': {
      const [a, b] = two()
      return { kind: 'seg', name, a, b }
    }
    case 'droite':
    case 'line': {
      const [a, b] = two()
      return { kind: 'line', name, a, b }
    }
    case 'cercle':
    case 'circle': {
      const [a, b] = two()
      return /^[A-Za-z]\w*$/.test(b) && !geoReserved.has(b.toLowerCase()) && !scope.vars.includes(b)
        ? { kind: 'circ', name, c: a, p: b }
        : { kind: 'circ', name, c: a, r: geoConst(b, scope) }
    }
    case 'point': {
      const [a, b] = two()
      return { kind: 'pt', name, on: a, x: geoConst(b, scope) }
    }
    case 'vecteur':
    case 'vector': {
      const [a, b] = two()
      return { kind: 'vec', name, a, b }
    }
    case 'milieu':
    case 'midpoint': {
      const [a, b] = two()
      return { kind: 'pt', name, calc: 'mid', a, b }
    }
    case 'polygone':
    case 'polygon': {
      const v = args()
      if (v.length < 3)
        throw Error(en('A polygon needs at least three points.', 'Un polygone demande au moins trois points.'))
      return { kind: 'poly', name, v }
    }
    case 'curseur':
    case 'slider': {
      const [lo, hi, step] = args().map(t => (t ? geoConst(t, scope) : undefined))
      if (!(hi > lo))
        throw Error(en('Write Slider(min, max), with min < max.', 'Écris Curseur(min ; max), avec min < max.'))
      return { ...geoSlider(name, clamp(1, lo, hi), lo, hi, step), plain: false }
    }
    case 'derivee':
    case 'derivative': {
      const [f] = args()
      return { kind: 'fn', name, src: needFn(f) + "'(x)" }
    }
    case 'fonction':
    case 'function': {
      const [e, a, b] = args()
      if (!plotTry(e, scope)?.usesX)
        throw Error(
          en(
            'Write a function of x, as in Function(x^2, 0, 3).',
            'Écris une fonction de x, comme Fonction(x^2 ; 0 ; 3).'
          )
        )
      return {
        kind: 'fn',
        name,
        src: /\\/.test(e) ? plotTidy(plotText(e)) : e,
        dom: [geoBound(a, scope), geoBound(b, scope)]
      }
    }
    case 'integrale':
    case 'integral': {
      const [f, a, b] = args()
      if (b == null) throw Error(en('Write Integral(f, a, b).', 'Écris Intégrale(f ; a ; b).'))
      const out = { kind: 'integ', name, f, a: geoBound(a, scope), b: geoBound(b, scope) }
      if (isFn(f)) return out
      if (!plotTry(f, scope)?.usesX) throw Error(en('Unknown function: ', 'Fonction inconnue : ') + f)
      const fn = geoFn(null, f, scope)
      out.f = fn
      return [fn, out]
    }
    case 'tangente':
    case 'tangent': {
      const [u, v] = args(),
        [f, at] = isFn(v) ? [v, u] : [u, v]
      needFn(f)
      return isPt(at) ? { kind: 'tan', name, f, p: at } : { kind: 'tan', name, f, x: geoBound(at, scope) }
    }
    case 'angle': {
      const [a, o, b] = args()
      if (b == null)
        throw Error(
          en('Write Angle(A, O, B): the angle at O from A to B.', 'Écris Angle(A ; O ; B) : l’angle en O de A vers B.')
        )
      return { kind: 'angle', name, a, o, b }
    }
    case 'sommegauche':
    case 'leftsum':
    case 'sommedroite':
    case 'rightsum':
    case 'sommesup':
    case 'uppersum':
    case 'sommeinf':
    case 'lowersum':
    case 'sommemilieu':
    case 'midsum': {
      const [f, a, b, n] = args()
      if (n == null) throw Error(en('Write LeftSum(f, a, b, n).', 'Écris SommeGauche(f ; a ; b ; n).'))
      const at = /gauche|left/.test(cmd)
        ? 'left'
        : /droite|right/.test(cmd)
          ? 'right'
          : /sup|upper/.test(cmd)
            ? 'up'
            : /inf|lower/.test(cmd)
              ? 'low'
              : 'mid'
      return {
        kind: 'sum',
        name,
        f: needFn(f),
        a: geoBound(a, scope),
        b: geoBound(b, scope),
        n: geoBound(n, scope),
        at
      }
    }
    case 'racine':
    case 'racines':
    case 'zero':
    case 'zeros':
    case 'root':
    case 'roots':
      return geoFound('root', needFn(args()[0]), null, name)
    case 'extremum':
    case 'extremums':
    case 'extrema':
      return geoFound('ext', needFn(args()[0]), null, name)
    case 'intersection':
    case 'intersect': {
      const [f, g] = args()
      return geoFound('inter', needFn(f), needFn(g), name)
    }
  }
  return null
}
// One object, or a list when a command makes several (an integral of a new expression, all the roots…).
function geoParse(raw) {
  let s = String(raw ?? '')
      .trim()
      .replace(/[−–]/g, '-'),
    name = null,
    m
  if (!s) throw Error(en('Type for example f(x) = x^2.', 'Écris par exemple f(x) = x^2.'))
  geoResolve(geoState.objs)
  const scope = geoScopeNow()
  const I = texIntegral(s)
  if (I) {
    const fn = geoFn(null, I.f, scope)
    return [fn, { kind: 'integ', name: /^([A-Za-z]\w*)\s*=/.exec(s)?.[1] || null, f: fn, a: I.a, b: I.b }]
  }
  if ((m = s.match(/^([A-Za-z]\w*)\s*\(\s*x\s*\)\s*=\s*(.+)$/))) {
    const cmd = geoCommand(m[2].trim(), m[1], scope)
    if (cmd && !Array.isArray(cmd) && cmd.kind === 'fn') return cmd
    return geoFn(m[1], m[2], scope)
  }
  if ((m = s.match(/^y\s*=\s*(.+)$/))) return geoFn(null, m[1], scope)
  if ((m = s.match(/^x\s*=\s*(.+)$/))) return { kind: 'xeq', k: geoConst(m[1], scope) }
  if ((m = s.match(/^([A-Za-zα-ω]\w*)\s*[=:]\s*(.+)$/))) {
    name = m[1]
    s = m[2].trim()
  }
  if ((m = s.match(/^\((.*)\)$/)) && /[,;]/.test(m[1])) {
    const [x, y] = geoArgs(m[1], 2).map(t => geoBound(t, scope))
    return { kind: 'pt', name, x, y }
  }
  const cmd = geoCommand(s, name, scope)
  if (cmd) return cmd
  const r = plotTry(s, scope)
  if (r?.usesX) return geoFn(name, s, scope)
  if (r) {
    const v = geoClean(r.f(0))
    if (!Number.isFinite(v)) throw Error(en('This number is not defined: ', 'Ce nombre n’est pas défini : ') + s)
    return geoSlider(name, v)
  }
  try {
    plotCompile(s, scope)
  } catch (e) {
    throw Error(
      e.message +
        en(
          '. Examples: f(x) = x^2, a = 2 (slider), A = (1, 2), Segment(A, B).',
          '. Exemples : f(x) = x^2, a = 2 (curseur), A = (1 ; 2), Segment(A, B).'
        ),
      { cause: e }
    )
  }
}
// Rename references (points, curves, sliders) in objs, expressions included.
function geoRenameRefs(objs, map, scope) {
  if (!Object.keys(map).length) return
  for (const g of objs) {
    for (const key of g.kind === 'angle' ? ['a', 'o', 'b'] : ['a', 'b', 'c', 'p', 'on', 'f', 'g'])
      if (typeof g[key] === 'string' && g[key] in map) g[key] = map[g[key]]
    if (g.cap) g.cap = String(g.cap).replace(/\{([^}]+)\}/g, (m, e) => '{' + plotRename(e, map, scope) + '}')
    if (Array.isArray(g.v)) g.v = g.v.map(n => map[n] ?? n)
    if (g.kind === 'fn') g.src = plotRename(g.src, map, scope)
    if (g.kind === 'pt' && !g.on && !g.calc)
      for (const key of ['x', 'y']) if (typeof g[key] === 'string') g[key] = plotRename(g[key], map, scope)
    if (g.kind === 'integ' || g.kind === 'tan' || g.kind === 'sum')
      for (const key of ['a', 'b', 'x', 'n']) if (typeof g[key] === 'string') g[key] = plotRename(g[key], map, scope)
    if (Array.isArray(g.dom)) g.dom = g.dom.map(v => (typeof v === 'string' ? plotRename(v, map, scope) : v))
  }
}
function geoNextColor(objs) {
  const used = objs.filter(g => g.kind === 'fn').map(g => g.color),
    pal = [geoFnColor, ...geoPalette.filter(c => c !== geoFnColor)]
  return pal.find(c => !used.includes(c)) || pal[used.length % pal.length]
}
// Several objects in a row: a later one may point at an earlier one (o.f = the function object).
function geoPutAll(list, self = null) {
  const out = []
  for (const [i, o] of [].concat(list).entries()) {
    for (const key of ['f', 'g', 'on']) if (o[key] && typeof o[key] === 'object') o[key] = o[key].name
    // As in GeoGebra, typing a name that exists redefines that object (a = 3 moves the slider a).
    const same = !self && !i && o.name ? geoState.objs.find(g => g.name === o.name) : null
    out.push(geoPut(o, i ? null : self || same))
  }
  return out
}
// Add obj, or replace self with it. References must name existing points (or a function for a point on a curve).
function geoPut(obj, self = null) {
  const objs = geoState.objs,
    others = objs.filter(g => g !== self),
    kind = n => others.find(g => g.name === n)?.kind
  if (obj.name) {
    if (!/^[A-Za-zα-ω]\w*$/.test(obj.name) || geoReserved.has(obj.name.toLowerCase()))
      throw Error(en('This name is reserved: ', 'Ce nom est réservé : ') + obj.name)
    if (kind(obj.name)) throw Error(en('This name is already used: ', 'Ce nom est déjà pris : ') + obj.name)
  } else obj.name = self && self.kind === obj.kind ? self.name : geoName(obj.kind, others)
  const needPt = n => {
    if (kind(n) !== 'pt') throw Error(en('Unknown point: ', 'Point inconnu : ') + n)
  }
  const needFn = n => {
    if (kind(n) !== 'fn') throw Error(en('Unknown function: ', 'Fonction inconnue : ') + n)
  }
  if (obj.kind === 'seg' || obj.kind === 'line' || obj.kind === 'vec' || obj.calc === 'mid') {
    needPt(obj.a)
    needPt(obj.b)
    if (obj.a === obj.b) throw Error(en('Choose two different points.', 'Choisis deux points différents.'))
  }
  if (obj.kind === 'circ') {
    needPt(obj.c)
    if (obj.p != null) needPt(obj.p)
    else if (!(obj.r > 0)) throw Error(en('The radius must be positive.', 'Le rayon doit être positif.'))
  }
  if (obj.kind === 'poly') {
    obj.v.forEach(needPt)
    if (new Set(obj.v).size < 3)
      throw Error(en('A polygon needs three different points.', 'Un polygone demande trois points différents.'))
  }
  if (obj.kind === 'pt' && obj.on && kind(obj.on) !== 'fn')
    throw Error(en('Unknown function: ', 'Fonction inconnue : ') + obj.on)
  if (obj.kind === 'pt' && obj.calc && obj.calc !== 'mid') {
    needFn(obj.f)
    if (obj.calc === 'inter') needFn(obj.g)
  }
  if (obj.kind === 'integ' || obj.kind === 'tan' || obj.kind === 'sum') {
    needFn(obj.f)
    if (obj.p != null) needPt(obj.p)
  }
  if (obj.kind === 'angle') {
    ;[obj.a, obj.o, obj.b].forEach(needPt)
    if (obj.a === obj.o || obj.b === obj.o)
      throw Error(en('Choose three points, the vertex in the middle.', 'Choisis trois points, le sommet au milieu.'))
  }
  if (obj.kind === 'num') {
    if (!Number.isFinite(obj.v)) throw Error(en('This number is not defined.', 'Ce nombre n’est pas défini.'))
    // Typing "a = 3" on a slider keeps its range, widened if needed.
    if (obj.plain && self?.kind === 'num') {
      obj.min = self.min
      obj.max = self.max
      obj.step = self.step
    }
    delete obj.plain
    obj.min = Math.min(obj.min, obj.v)
    obj.max = Math.max(obj.max, obj.v)
    if (!(obj.max > obj.min)) throw Error(en('The slider needs min < max.', 'Le curseur demande min < max.'))
  }
  if (self && self.kind === obj.kind) ((obj.color = self.color), (obj.hidden = self.hidden))
  const fnColor = n => objs.find(g => g.name === n)?.color
  obj.color ||=
    obj.kind === 'fn'
      ? geoNextColor(objs)
      : obj.kind === 'pt'
        ? (obj.on ? fnColor(obj.on) : obj.calc && obj.calc !== 'mid' ? fnColor(obj.f) : geoPoints) || geoPoints
        : obj.kind === 'tan'
          ? fnColor(obj.f) || ink
          : obj.kind === 'poly'
            ? '#8e44ad'
            : obj.kind === 'sum'
              ? blue
              : obj.kind === 'angle'
                ? geoCurve
                : ink
  if (self) {
    if (self.name !== obj.name)
      geoRenameRefs(
        objs.filter(g => g !== self),
        { [self.name]: obj.name },
        geoScope(objs)
      )
    objs[objs.indexOf(self)] = obj
  } else objs.push(obj)
  geoPrune()
  geoSave()
  return obj
}
// Drop objects whose points or curve no longer exist (after a deletion or a change of kind).
function geoPrune() {
  for (let n = -1; n !== geoState.objs.length;) {
    n = geoState.objs.length
    const kind = new Map(geoState.objs.map(g => [g.name, g.kind])),
      pt = v => kind.get(v) === 'pt',
      fn = v => kind.get(v) === 'fn'
    geoState.objs = geoState.objs.filter(g => {
      if (g.kind === 'pt')
        return g.calc === 'mid'
          ? pt(g.a) && pt(g.b)
          : g.calc
            ? fn(g.f) && (g.calc !== 'inter' || fn(g.g))
            : !g.on || fn(g.on)
      if (g.kind === 'seg' || g.kind === 'line' || g.kind === 'vec') return pt(g.a) && pt(g.b)
      if (g.kind === 'circ') return pt(g.c) && (g.p == null || pt(g.p))
      if (g.kind === 'integ' || g.kind === 'tan' || g.kind === 'sum') return fn(g.f) && (g.p == null || pt(g.p))
      if (g.kind === 'angle') return pt(g.a) && pt(g.o) && pt(g.b)
      if (g.kind === 'poly') return g.v.every(pt)
      return true
    })
  }
}
function geoDefinition(g) {
  const sep = fr ? ' ; ' : ', ',
    n = v => (typeof v === 'string' ? v : geoNum(v, 4))
  if (g.kind === 'fn')
    return (
      g.name +
      '(x) = ' +
      (g.dom ? en('Function', 'Fonction') + '(' + g.src + sep + n(g.dom[0]) + sep + n(g.dom[1]) + ')' : g.src)
    )
  if (g.kind === 'num') return g.name + ' = ' + geoNum(g.v, 4)
  if (g.kind === 'xeq') return 'x = ' + n(g.k)
  if (g.kind === 'pt') {
    if (g.calc === 'mid') return g.name + ' = ' + en('Midpoint', 'Milieu') + '(' + g.a + ', ' + g.b + ')'
    if (g.calc)
      return (
        g.name +
        ' = ' +
        { root: en('Root', 'Racine'), ext: 'Extremum', inter: 'Intersection' }[g.calc] +
        '(' +
        g.f +
        (g.g ? ', ' + g.g : '') +
        ')'
      )
    return g.name + ' = ' + (g.on ? 'Point(' + g.on + sep + n(g.x) + ')' : '(' + n(g.x) + sep + n(g.y) + ')')
  }
  if (g.kind === 'seg') return g.name + ' = Segment(' + g.a + ', ' + g.b + ')'
  if (g.kind === 'line') return g.name + ' = ' + en('Line', 'Droite') + '(' + g.a + ', ' + g.b + ')'
  if (g.kind === 'vec') return g.name + ' = ' + en('Vector', 'Vecteur') + '(' + g.a + ', ' + g.b + ')'
  if (g.kind === 'poly') return g.name + ' = ' + en('Polygon', 'Polygone') + '(' + g.v.join(', ') + ')'
  if (g.kind === 'integ')
    return g.name + ' = ' + en('Integral', 'Intégrale') + '(' + g.f + sep + n(g.a) + sep + n(g.b) + ')'
  if (g.kind === 'tan') return g.name + ' = ' + en('Tangent', 'Tangente') + '(' + (g.p ?? n(g.x)) + sep + g.f + ')'
  if (g.kind === 'angle') return g.name + ' = Angle(' + g.a + ', ' + g.o + ', ' + g.b + ')'
  if (g.kind === 'sum')
    return (
      g.name +
      ' = ' +
      (fr
        ? { left: 'SommeGauche', right: 'SommeDroite', up: 'SommeSup', low: 'SommeInf', mid: 'SommeMilieu' }
        : { left: 'LeftSum', right: 'RightSum', up: 'UpperSum', low: 'LowerSum', mid: 'MidSum' })[g.at] +
      '(' +
      g.f +
      sep +
      n(g.a) +
      sep +
      n(g.b) +
      sep +
      n(g.n) +
      ')'
    )
  return g.name + ' = ' + en('Circle', 'Cercle') + '(' + g.c + (g.p != null ? ', ' + g.p : sep + n(g.r)) + ')'
}
// Readable value under the definition: coordinates, length, equations, areas.
function geoValue(g, res) {
  const { pts } = res,
    sep = fr ? ' ; ' : ', ',
    sum = (a, b) => (b === 0 ? a : a + (b < 0 ? ' − ' : ' + ') + geoNum(Math.abs(b)))
  const sq = (v, a) => (Math.abs(a) < 1e-9 ? v + '²' : '(' + v + (a > 0 ? ' − ' : ' + ') + geoNum(Math.abs(a)) + ')²')
  const lineEq = (m, p) => {
    const mx =
      Math.abs(m) < 1e-12 ? '' : Math.abs(m - 1) < 1e-12 ? 'x' : Math.abs(m + 1) < 1e-12 ? '−x' : geoNum(m) + 'x'
    return 'y = ' + (mx ? sum(mx, Math.abs(p) < 1e-12 ? 0 : p) : geoNum(p))
  }
  if (g.kind === 'pt') {
    const p = pts.get(g.name)
    return p
      ? g.on || g.calc || typeof g.x === 'string' || typeof g.y === 'string'
        ? '(' + geoNum(p[0]) + sep + geoNum(p[1]) + ')'
        : ''
      : en('not defined here', 'non défini ici')
  }
  if (g.kind === 'seg' || g.kind === 'line' || g.kind === 'vec') {
    const a = pts.get(g.a),
      b = pts.get(g.b)
    if (!a || !b) return ''
    if (g.kind === 'seg') return en('length ', 'longueur ') + geoNum(Math.hypot(b[0] - a[0], b[1] - a[1]))
    if (g.kind === 'vec')
      return (
        '(' +
        geoNum(b[0] - a[0]) +
        sep +
        geoNum(b[1] - a[1]) +
        ') · ' +
        en('norm ', 'norme ') +
        geoNum(Math.hypot(b[0] - a[0], b[1] - a[1]))
      )
    if (Math.abs(b[0] - a[0]) < 1e-12) return 'x = ' + geoNum(a[0])
    const m = (b[1] - a[1]) / (b[0] - a[0])
    return lineEq(m, a[1] - m * a[0])
  }
  if (g.kind === 'circ') {
    const o = pts.get(g.c),
      r = geoRadius(g, pts)
    if (!o || !(r > 0)) return ''
    return sq('x', o[0]) + ' + ' + sq('y', o[1]) + ' = ' + geoNum(r * r) + (fr ? ' · rayon ' : ' · radius ') + geoNum(r)
  }
  if (g.kind === 'poly') {
    const q = g.v.map(n => pts.get(n))
    if (q.some(p => !p)) return ''
    let A = 0,
      P = 0
    q.forEach((p, i) => {
      const r = q[(i + 1) % q.length]
      A += p[0] * r[1] - r[0] * p[1]
      P += Math.hypot(r[0] - p[0], r[1] - p[1])
    })
    return en('area ', 'aire ') + geoNum(Math.abs(A) / 2) + ' · ' + en('perimeter ', 'périmètre ') + geoNum(P)
  }
  if (g.kind === 'integ') {
    const I = geoIntegralOf(g, res)
    return I
      ? Number.isFinite(I.v)
        ? '≈ ' + geoNum(I.v, 4) + en(' (signed area)', ' (aire algébrique)')
        : en('not defined on this interval', 'non définie sur cet intervalle')
      : ''
  }
  if (g.kind === 'tan') {
    const t = geoTangent(g, res)
    return t ? lineEq(t.m, t.y - t.m * t.x) : en('not defined here', 'non définie ici')
  }
  if (g.kind === 'angle') {
    const A = geoAngleOf(g, pts)
    return A ? geoNum((A.v * 180) / Math.PI, 2) + '° · ' + geoNum(A.v, 4) + ' rad' : ''
  }
  if (g.kind === 'sum') {
    const S = geoSumOf(g, res)
    return S
      ? '≈ ' + geoNum(S.v, 4) + ' (n = ' + S.n + ')'
      : en('not defined on this interval', 'non définie sur cet intervalle')
  }
  return ''
}
