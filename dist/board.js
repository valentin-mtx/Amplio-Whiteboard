const $ = q => document.querySelector(q),
  esc = s =>
    String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
const en = (a, b) => (fr ? b : a)
// Blue of the pen palette (penBlue): dark on the light theme, the lighter blue on the dark one (shade, pen.js).
const blue = '#317bf0',
  penBlue = '#1f4fbf',
  red = '#ed3939',
  green = '#16a165',
  ink = '#000000',
  colors = [ink, red, green, penBlue]
const accent = '#ef771b'
const clamp = (v, l, h) => Math.max(l, Math.min(v, h))
const num = n => String(n).replace('-', '−')
const pair = (a, b) => '(' + num(a) + (fr ? ' ; ' : ', ') + num(b) + ')'
const sign = n => (n < 0 ? ' − ' + num(-n) : ' + ' + num(n))
function art(p) {
  if (p.kind === 'blank') return ''
  if (p.kind === 'resource') return resourceArt(p)
  const { h, k } = p,
    a = p.a ?? 1
  const path = (d, c, w = 3, other = '') =>
    '<path d="' +
    d +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" fill="none" stroke-linecap="round" stroke-linejoin="round" ' +
    other +
    '/>'
  const note = (x, y, t, size = 40, c = ink, bold = false, other = '') =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    c +
    '" font-family="Note" font-weight="' +
    (bold ? 700 : 400) +
    '" ' +
    other +
    '>' +
    t +
    '</text>'
  const t = (n, c) => '<tspan fill="' + c + '">' + n + '</tspan>'
  const title = (x, y, txt, w) =>
    '<g transform="rotate(-1 ' +
    x +
    ' ' +
    y +
    ')">' +
    path('M' + x + ' ' + (y - 8) + 'q' + w / 2 + ' -5 ' + w + ' -2', '#ffd2a8', 22, 'style="stroke-linecap:butt"') +
    note(x + 4, y, txt, 55, ink, true) +
    '</g>'
  const eq = (x, y) =>
    note(
      x,
      y,
      'f(x) = ' + (a === 1 ? '' : a === -1 ? '−' : num(a)) + '(x' + t(sign(-h), blue) + ')²' + t(sign(k), red),
      49,
      ink,
      true
    )
  if (p.kind === 'practice') {
    return (
      title(90, 110, en('Your turn', 'À toi de jouer'), fr ? 271 : 202) +
      eq(100, 212) +
      note(100, 302, en('1.   Find the vertex.', '1.   Trouve le sommet.')) +
      note(100, 386, en('2.   Sketch the parabola.', '2.   Trace la parabole.')) +
      note(100, 470, en('3.   What is the axis of symmetry ?', '3.   Quel est son axe de symétrie ?'))
    )
  }
  if (p.kind === 'review') {
    return (
      title(120, 115, en('Key ideas', 'À retenir'), 198) +
      note(125, 215, 'f(x) = a(x − ' + t('h', blue) + ')² + ' + t('k', red), 50, ink, true) +
      note(125, 310, en('Vertex', 'Sommet') + '  →  (' + t('h', blue) + (fr ? ' ;  ' : ',  ') + t('k', red) + ')', 43) +
      note(125, 392, en('Axis of symmetry', 'Axe de symétrie') + '  →  x = ' + t('h', blue), 43) +
      note(125, 474, en('a &gt; 0    opens upward', 'a &gt; 0    ouverte vers le haut'), 40, green) +
      note(125, 550, en('a &lt; 0    opens downward', 'a &lt; 0    ouverte vers le bas'), 40, green)
    )
  }
  let out = ''
  let cx = clamp(h, -5, 5),
    cy = clamp(k, -5, 5)
  const midX = Math.round(cx * 0.5),
    midY = Math.round(cy * 0.35) + 1
  const unit = 42,
    x0 = 744 - unit * midX,
    y0 = 325 + unit * midY
  const X = x => x0 + x * unit,
    Y = y => y0 - y * unit
  const vertexX = X(h),
    vertexY = Y(k)
  if (p.kind === 'example') {
    out += title(40, 119, en('Vertex form', 'Forme canonique'), fr ? 352 : 260)
    out += eq(45, 221)
    const step = (y, n, c, s) =>
      path('M71 ' + (y - 21) + 'c-26 -6 -37 37 -9 40 28 3 35 -37 8 -41l-6 1', c, 2.7) +
      note(64, y + 10, n, 35, c, true, 'text-anchor="middle"') +
      note(106, y + 11, s, 38, ink)
    out += step(
      315,
      1,
      blue,
      h === 0
        ? en('No horizontal shift', 'Pas de décalage en x')
        : en('Shift ' + (h < 0 ? 'left' : 'right') + ' by ', 'Décaler de ') +
            t(Math.abs(h), blue) +
            (fr ? (h < 0 ? ' à gauche' : ' à droite') : '')
    )
    out += step(
      392,
      2,
      red,
      k === 0
        ? en('No vertical shift', 'Pas de décalage en y')
        : en('Shift ' + (k < 0 ? 'down' : 'up') + ' by ', 'Décaler de ') +
            t(Math.abs(k), red) +
            (fr ? (k < 0 ? ' vers le bas' : ' vers le haut') : '')
    )
    out +=
      '<g transform="rotate(-1 225 510)">' +
      path('M47 475 Q234 470 407 476 L405 555 Q264 558 44 554 L47 472', accent, 3) +
      note(
        74,
        527,
        en('Vertex', 'Sommet') + '  =  (' + t(num(h), blue) + (fr ? ' ;  ' : ',  ') + t(num(k), red) + ')',
        43,
        ink,
        true
      ) +
      '</g>'
  } else
    out +=
      title(38, 155, en('Parabola', 'Parabole'), 188) +
      eq(40, 264) +
      note(48, 365, en('Vertex', 'Sommet') + '  ' + pair(h, k), 41, green) +
      note(48, 448, en('Axis', 'Axe') + '   x = ' + num(h), 40)
  const L = 534,
    R = 954,
    T = 115,
    B = 535
  out += '<rect x="534" y="115" width="420" height="420" fill="white" opacity=".92"/>'
  for (let i = 0; i <= 10; i++)
    out += path('M' + (L + i * unit) + ' ' + T + 'V' + B + ' M' + L + ' ' + (T + i * unit) + 'H' + R, '#dce4e9', 1.25)
  out += path(
    'M' +
      (L - 12) +
      ' ' +
      y0 +
      'H' +
      (R + 16) +
      'l-12 -6m12 6-12 6 M' +
      x0 +
      ' ' +
      (B + 11) +
      'V' +
      (T - 18) +
      'l-6 12m6-12 6 12',
    ink,
    2.4
  )
  out += note(R + 23, y0 + 7, 'x', 30, ink, true) + note(x0 - 8, T - 31, 'y', 30, ink, true)
  let numbers = ''
  for (let i = -9; i <= 9; i++) {
    if (X(i) >= L && X(i) <= R) {
      out += path('M' + X(i) + ' ' + (y0 - 4) + 'v8', ink, 1.7)
      if (i !== 0)
        numbers += note(
          X(i),
          y0 + (i === h && k < 0 ? -11 : 27),
          num(i),
          24,
          i === h ? blue : ink,
          i === h,
          'text-anchor="middle"'
        )
    }
    if (Y(i) >= T && Y(i) <= B) {
      out += path('M' + (x0 - 4) + ' ' + Y(i) + 'h8', ink, 1.7)
      if (i !== 0) {
        let right = h > 0 && i !== k && a * (i - k) > 0 && Math.sqrt((i - k) / a) > h
        numbers += note(
          x0 + (right ? 12 : -12),
          Y(i) + 7,
          num(i),
          24,
          i === k ? red : ink,
          i === k,
          right ? 'text-anchor="start"' : 'text-anchor="end"'
        )
      }
    }
  }
  numbers += note(x0 - 18, y0 + 26, '0', 23)
  let d = 'M' + vertexX + ' ' + y0 + 'V' + vertexY + 'H' + x0
  out += path(d, accent, 2.4, 'stroke-dasharray="7 7"')
  let delta = Math.sqrt(Math.abs(((a > 0 ? midY + 5 : midY - 5) - k) / a))
  let x1 = Math.max(midX - 5, h - delta),
    x2 = Math.min(midX + 5, h + delta)
  const f = x => a * (x - h) ** 2 + k
  out += path(
    'M' +
      X(x1) +
      ' ' +
      Y(f(x1)) +
      'Q' +
      X((x1 + x2) / 2) +
      ' ' +
      Y(k + a * (x1 - h) * (x2 - h)) +
      ' ' +
      X(x2) +
      ' ' +
      Y(f(x2)),
    accent,
    5.4
  )
  out += '<g style="paint-order:stroke;stroke:white;stroke-width:3px;stroke-linejoin:round">' + numbers + '</g>'
  out +=
    '<circle cx="' + vertexX + '" cy="' + vertexY + '" r="8" fill="' + accent + '" stroke="white" stroke-width="2"/>'
  const dir = h < 0 ? -1 : 1,
    up = a > 0 ? 1 : -1
  out +=
    '<g transform="translate(' +
    vertexX +
    ' ' +
    vertexY +
    ')"><g transform="scale(' +
    dir +
    ' ' +
    up +
    ')">' +
    path('M76 40Q35 47 11 12l2 15M11 12l15 4', accent, 2.8) +
    '</g>' +
    note(
      dir * 85,
      up * 42 + 8,
      pair(h, k),
      31,
      accent,
      true,
      'style="paint-order:stroke;stroke:white;stroke-width:4px" text-anchor="' + (dir > 0 ? 'start' : 'end') + '"'
    ) +
    '</g>'
  return out
}
const room = $('#room'),
  sheet = $('#sheet'),
  base = $('#base'),
  canvas = $('#canvas'),
  ctx = canvas.getContext('2d'),
  flash = $('#flash'),
  fctx = flash.getContext('2d')
let pxRatio = 1,
  zoom = 1,
  tx = 0,
  ty = 0,
  scale = 1,
  ox,
  oy,
  tool = 'pen',
  color = ink,
  width = 3,
  pressure = true,
  ignoreTouch = false,
  drag = null,
  ghost = null,
  spaceKey = false
const current = () => S.pages[S.page]
// Undo snapshot of the current page as JSON. It is computed while the app is idle after each change, so a
// stroke starts without serialising the whole page; any repaint outside a gesture marks it out of date.
let pageJSON = null,
  snapIdle = null
const idle = (f, ms) =>
  window.requestIdleCallback ? requestIdleCallback(f, { timeout: ms }) : setTimeout(f, Math.min(ms, 200))
function pageSnap() {
  return (pageJSON ??= JSON.stringify(current()))
}
function pageChanged() {
  pageJSON = null
  snapIdle ??= idle(() => {
    snapIdle = null
    if (!drag && ready() && S.pages[S.page]) pageSnap()
  }, 2000)
}
// Pan and zoom only move the sheet: the canvases keep their buffers unless the room itself changes size.
function layout(light = false) {
  let w = room.clientWidth,
    h = room.clientHeight,
    mobile = w < 691 && innerWidth <= 690
  let aw = w - (mobile ? 16 : 100),
    ah = h - (mobile ? 235 : h < 520 ? 88 : 128)
  scale = Math.max(0.15, Math.min(aw / 1000, ah / 650)) * zoom
  ox = (w + (mobile ? 0 : 64) - scale * 1000) / 2 + tx
  oy = (h - scale * 650) / 2 + ty
  Object.assign(sheet.style, {
    left: ox + 'px',
    top: oy + 'px',
    width: scale * 1000 + 'px',
    height: scale * 650 + 'px'
  })
  let ratio = Math.min(2, window.devicePixelRatio || 1),
    W = Math.round(w * ratio),
    H = Math.round(h * ratio)
  pxRatio = ratio
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = flash.width = W
    canvas.height = flash.height = H
  }
  const box = { left: -ox + 'px', top: -oy + 'px', width: w + 'px', height: h + 'px' }
  Object.assign(canvas.style, box)
  Object.assign(flash.style, box)
  if (!light) {
    canvas.style.cursor = boardCursor()
    hoverWant = null
  }
  // With the laser, pinned cards let the pen through: the dot and its trail show above them.
  room.classList.toggle('laserOn', tool === 'laser')
  // With the writing tools, the pen writes on pinned cards (their bar and corners still answer).
  room.classList.toggle('inkOn', ['pen', 'marker', 'erase', ...shapeKinds].includes(tool))
  ctx.setTransform(scale * ratio, 0, 0, scale * ratio, ox * ratio, oy * ratio)
  paint()
  drawFlash()
  if (!light && typeof renderPins === 'function') renderPins()
  textPlace()
}
let layoutFrame = null,
  textEditing = null,
  textStyle = null
function requestLayout() {
  layoutFrame ??= requestAnimationFrame(() => {
    layoutFrame = null
    layout(true)
  })
}
// Page background as drawn on screen: dark colours in the dark theme, except imported PDF pages (inverted in CSS).
function themedArt(p) {
  let drawing = art(p)
  if (isNight() && p.kind !== 'resource') {
    for (let c of colors) drawing = drawing.replaceAll(c, shade(c))
    drawing = drawing
      .replaceAll('#ffd2a8', '#80451d')
      .replaceAll('#dce4e9', '#424242')
      .replaceAll('fill="white"', 'fill="#191919"')
      .replaceAll('stroke="white"', 'stroke="#191919"')
      .replaceAll('stroke:white', 'stroke:#191919')
  }
  return drawing
}
function renderBoard() {
  if (textEditing && textEditing.page !== current()) textCommit()
  selection = null
  lastPen = null
  if (placing) {
    placing = null
    canvas.style.cursor = boardCursor()
    $('#splitBtn')?.remove()
  }
  const p = current()
  room.className = p.paper || 'dots'
  base.innerHTML = themedArt(p)
  layout()
  if (p.kind === 'resource' && !sheets.has(p.image))
    loadSheet(p.image)
      .then(() => {
        if (current().image === p.image) base.innerHTML = art(p)
      })
      .catch(() => toast(en('Missing local page', 'Page locale introuvable')))
}
const under = document.createElement('canvas')
function cacheInk() {
  under.width = canvas.width
  under.height = canvas.height
  under.getContext('2d').drawImage(canvas, 0, 0)
}
let paintFrame
function requestPaint() {
  if (!paintFrame)
    paintFrame = requestAnimationFrame(() => {
      paintFrame = null
      paint()
    })
}
// The installed app loads its scripts from the cache one by one: a frame can come before app.js defines the lesson.
const ready = () => typeof S !== 'undefined'
function paint() {
  if (!ready()) return
  if (!drag) pageChanged()
  ctx.save()
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.restore()
  const fromCache = drag?.cached && under.width === canvas.width && under.height === canvas.height
  if (fromCache) {
    ctx.save()
    ctx.resetTransform()
    ctx.drawImage(under, 0, 0)
    ctx.restore()
  } else {
    const moving = drag?.t === 'move' ? drag : null
    for (let item of current().items) {
      if (moving && selection?.set.has(item)) {
        ctx.save()
        ctx.translate(moving.dx, moving.dy)
        draw(ctx, item)
        ctx.restore()
      } else draw(ctx, item)
    }
  }
  if (selection) outlineSelection()
  if (drag?.t === 'latex' || drag?.t === 'select') {
    const [x, y] = drag.start,
      [u, v] = drag.end || drag.start
    if (drag.t === 'latex' || drag.end) zone(x, y, u, v)
  }
  if (placing) {
    const t = mergeTarget()
    if (t) {
      const [[L, T], [R, B]] = t.pts,
        m = 6 / scale
      ctx.save()
      ctx.strokeStyle = accent
      ctx.lineWidth = 3 / scale
      ctx.setLineDash([9 / scale, 6 / scale])
      ctx.strokeRect(L - m, T - m, R - L + 2 * m, B - T + 2 * m)
      ctx.fillStyle = accent
      ctx.font = '700 ' + 15 / scale + 'px DM'
      ctx.textBaseline = 'bottom'
      ctx.fillText(en('Release to merge the graphs', 'Relâche pour fusionner les graphes'), L, T - m - 4 / scale)
      ctx.restore()
    }
  }
  if (ghost && drag?.pin) pinPaint(drag.pin.o, ghost, (drag.pinBase ??= pinSnapshot(drag.pin)))
  else if (ghost) {
    if (fromCache && ghost.type === 'pen' && drag.t === 'pen') drawInk()
    else draw(ctx, ghost)
  }
  selBar()
  noteBar()
}
// Boxes being drawn (LaTeX, selection): a neutral grey veil like the chosen tool on the left, not orange.
function zone(x, y, u, v, dash = true) {
  const c = isNight() ? '255,255,255' : '0,0,0'
  ctx.save()
  ctx.fillStyle = 'rgba(' + c + ',' + (isNight() ? 0.09 : 0.06) + ')'
  ctx.fillRect(x, y, u - x, v - y)
  ctx.strokeStyle = 'rgba(' + c + ',.42)'
  ctx.lineWidth = 1.5 / scale
  if (dash) ctx.setLineDash([6 / scale, 4 / scale])
  ctx.strokeRect(x, y, u - x, v - y)
  ctx.restore()
}
// Stroke being drawn: its settled part is baked into the cached ink once, in chunks, so each frame only fills the
// last segments whatever the length of the stroke. (Drawing the browser's predicted points was tried and removed:
// the guessed tip wobbled visibly.) Settled segments lie at
// least INK_TAIL points behind the pen, where later samples no longer change their width.
const INK_TAIL = 6,
  INK_CHUNK = 24
function drawInk() {
  const g = ghost,
    pts = g.pts,
    n = pts.length,
    fill = shade(g.color)
  ctx.save()
  ctx.fillStyle = fill
  if (n < 2) {
    ctx.fill(inkPath({ pts: pts, w: g.w }))
    ctx.restore()
    return
  }
  const r = inkRadii({ pts: pts, w: g.w }),
    b = (drag.bake ??= { i: 1, st: { x: pts[0][0], y: pts[0][1], r: r[0] } }),
    settled = g.pts.length - INK_TAIL
  if (settled - b.i >= INK_CHUNK) {
    const part = new Path2D()
    inkSegments(part, pts, r, b.i, settled, b.st)
    b.i = settled
    const u = under.getContext('2d')
    u.save()
    u.setTransform(ctx.getTransform())
    u.fillStyle = fill
    u.fill(part)
    u.restore()
    ctx.fill(part)
  }
  const tail = new Path2D()
  inkSegments(tail, pts, r, b.i, n, { ...b.st })
  ctx.fill(tail)
  ctx.restore()
}
function draw(c, obj) {
  const { pts, color, type, w, text } = obj
  const [x, y] = pts[0],
    [u, v] = pts.at(-1)
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.lineWidth = w
  c.strokeStyle = c.fillStyle = c === ctx || c.shaded ? shade(color) : color
  c.beginPath()
  if (type === 'graph') {
    c.restore()
    return drawGraph(c, obj, (c === ctx || c.shaded) && isNight())
  }
  if (type === 'image') {
    c.restore()
    return drawPicture(c, obj)
  }
  // A pinned note shows in its card above the board; it keeps its board place for the export and the miniatures.
  if (type === 'note') {
    c.restore()
    if (obj.pin && c === ctx) return
    return drawNote(c, obj, (c === ctx || c.shaded) && isNight(), c === ctx)
  }
  // Dashed or dotted lines (o.dash): a stroke of the pen is then traced at its width instead of filled.
  if (obj.dash && type !== 'marker' && type !== 'rub' && type !== 'text') {
    c.setLineDash(obj.dash === 'dot' ? [0.1, w * 2 + 3] : [w * 3 + 5, w * 2 + 5])
    c.lineCap = obj.dash === 'dot' ? 'round' : 'butt'
  }
  if (type === 'pen' && !obj.dash) {
    c.fill(inkPath(obj))
    c.restore()
    return
  }
  if (type === 'pen') {
    c.moveTo(x, y)
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i]
      c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    }
    c.lineTo(u, v)
    c.stroke()
    c.restore()
    return
  }
  if (type === 'rub') c.globalCompositeOperation = 'destination-out'
  if (type === 'rub' && obj.square) sweepSquare(c, pts, w)
  else if (type === 'text') {
    if (obj === textEditing?.o) {
      c.restore()
      return
    }
    c.font = textFont(obj)
    const lh = textLead(obj)
    String(text)
      .split('\n')
      .forEach((l, i) => c.fillText(l, x, y + i * lh))
  } else if (type === 'rect') c.strokeRect(x, y, u - x, v - y)
  else if (type === 'circle') {
    c.ellipse((u + x) / 2, (v + y) / 2, Math.abs(u - x) / 2, Math.abs(v - y) / 2, 0, 0, 7)
    c.stroke()
  } else if (type === 'line') {
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  } else if (type === 'tri' || type === 'rtri') {
    const k = shapeCorners(obj)
    c.moveTo(...k[0])
    c.lineTo(...k[1])
    c.lineTo(...k[2])
    c.closePath()
    c.stroke()
    if (type === 'rtri') {
      // Right-angle mark at the starting corner, solid and thinner.
      const s = Math.min(12 + w * 1.5, 0.3 * Math.min(Math.abs(u - x), Math.abs(v - y))),
        dx = Math.sign(u - x) || 1,
        dy = Math.sign(v - y) || 1
      if (s > 2) {
        c.setLineDash([])
        c.lineWidth = Math.max(1, w * 0.6)
        c.beginPath()
        c.moveTo(x + dx * s, y)
        c.lineTo(x + dx * s, y + dy * s)
        c.lineTo(x, y + dy * s)
        c.stroke()
      }
    }
  } else if (pts.length < 2) {
    c.arc(x, y, w / 2, 0, 2 * Math.PI)
    c.fill()
  } else if (type === 'marker') {
    c.globalAlpha = 0.42
    c.globalCompositeOperation = 'multiply'
    c.fill(markerPath(obj))
  } else if (type === 'rub') {
    c.moveTo(x, y)
    for (const q of pts) c.lineTo(...q.slice(0, 2))
    c.stroke()
  } else {
    let prev = pts[0]
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1],
        b = pts[i],
        m = i === pts.length - 1 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      c.beginPath()
      c.moveTo(prev[0], prev[1])
      c.lineWidth = w * (a[2] || 1)
      c.quadraticCurveTo(a[0], a[1], m[0], m[1])
      c.stroke()
      prev = m
    }
  }
  c.restore()
}
const pt = e => {
  let b = room.getBoundingClientRect()
  return [
    Math.round(((e.clientX - b.left - ox) / scale) * 10) / 10,
    Math.round(((e.clientY - b.top - oy) / scale) * 10) / 10,
    pressure && e.pointerType === 'pen' ? pressureFactor(e.pressure) : 1
  ]
}
canvas.oncontextmenu = e => e.preventDefault()
// Two fingers pan and zoom the board on touch screens (iPad, touch laptops), even when touch drawing is off:
// the board point under the fingers' midpoint stays under it. A stroke started by the first finger is dropped.
const touches = new Map()
let pinch = null
function roomPoint(e) {
  const b = room.getBoundingClientRect()
  return [e.clientX - b.left, e.clientY - b.top]
}
function pinchState() {
  const [a, b] = [...touches.values()],
    m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return { m, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }
}
function touchDown(e) {
  touches.set(e.pointerId, roomPoint(e))
  if (touches.size < 2) return ignoreTouch || performance.now() < penActive
  if (drag && touches.has(drag.id)) {
    ghost = null
    drag = null
    hideCursor()
  }
  canvas.setPointerCapture(e.pointerId)
  const { m, d } = pinchState()
  pinch = { m, d, zoom, board: [(m[0] - ox) / scale, (m[1] - oy) / scale] }
  paint()
  return true
}
function touchMove(e) {
  if (!touches.has(e.pointerId)) return false
  touches.set(e.pointerId, roomPoint(e))
  if (!pinch || touches.size < 2) return touches.size > 1 || ignoreTouch
  const { m, d } = pinchState(),
    w = room.clientWidth,
    h = room.clientHeight,
    side = w < 691 && innerWidth <= 690 ? 0 : 64
  const z = clamp((pinch.zoom * d) / pinch.d, 0.5, 4),
    k = (scale / zoom) * z
  tx = m[0] - pinch.board[0] * k - (w + side - k * 1000) / 2
  ty = m[1] - pinch.board[1] * k - (h - k * 650) / 2
  zoom = z
  requestLayout()
  return true
}
function touchUp(e) {
  if (!touches.delete(e.pointerId)) return false
  if (pinch && touches.size < 2) {
    pinch = null
    controls()
    return true
  }
  return false
}
canvas.onpointerdown = e => {
  if (e.pointerType === 'touch' && touchDown(e)) return
  if (drag || (e.pointerType === 'touch' && (ignoreTouch || performance.now() < penActive))) return
  if (e.pointerType === 'pen') penActive = performance.now() + 700
  if (hold) hold.used = true
  if (!$('#pop').hidden) {
    hidePop()
    return
  }
  if (placing) {
    e.preventDefault()
    if (e.button === 0) dropPlacing()
    else if (e.button === 2) cancelPlacing()
    return
  }
  if (noteMenu) {
    noteMenu = null
    noteBar()
  }
  // A click on the board while typing a text puts the text down (and nothing else).
  if (textEditing) {
    e.preventDefault()
    textCommit()
    return
  }
  if (selection) {
    if (e.button === 0 && !spaceKey && inSelection(pt(e))) {
      e.preventDefault()
      canvas.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, start: pt(e), t: 'move', dx: 0, dy: 0, old: pageSnap() }
      paint()
      return
    }
    clearSelection()
    if (e.button === 0 && !spaceKey && tool !== 'select') return
  }
  // Pen barrel button (right click) and middle click do what the tablet settings say (a small square eraser and
  // move by default); the pen's eraser end always erases.
  let t = spaceKey
    ? 'pan'
    : e.button === 5 || e.buttons & 32
      ? 'erase'
      : e.button === 2 || e.buttons & 2
        ? barrelAct
        : e.button === 1 || e.buttons & 4
          ? middleAct
          : tool
  if (t === 'swap' || t === 'undo') {
    e.preventDefault()
    action(t)
    return
  }
  if (t === 'text') {
    e.preventDefault()
    return textStart(pt(e), e.pointerType === 'pen')
  }
  if (t === 'erase' && mode === 'area') t = 'rub'
  // The barrel button's stroke eraser takes whole strokes, whatever the eraser menu says.
  if (t === 'rubStroke') t = 'erase'
  const small = t === 'rubSmall'
  if (small) t = 'rub'
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  drag = { filter: {}, id: e.pointerId, x: e.clientX, y: e.clientY, start: pt(e), tx, ty, t, small, old: pageSnap() }
  // Writing or erasing over a pinned exercise: the strokes go to its card (pinInk), not to the board beneath it.
  if (['pen', 'marker', 'erase', 'rub', ...shapeKinds].includes(t)) drag.pin = pinUnder(e)
  if (e.pointerType === 'pen') penCursor(e, t)
  // A tap on a note's pin or on a course link of its tools acts on it instead of drawing a dot.
  if (
    !drag.pin &&
    e.button === 0 &&
    ['pen', 'marker', 'select', 'pan', 'laser', ...shapeKinds].includes(t) &&
    !(t === 'pen' && e.pointerType === 'pen' && joinable(e))
  ) {
    const h = noteHitAt(drag.start)
    if (h) drag.noteTap = { hit: h, time: performance.now() }
  }
  if (!['erase', 'pan', 'laser'].includes(t)) {
    cacheInk()
    drag.cached = true
  }
  const held = !drag.pin && e.button === 0 && !['erase', 'rub', 'latex'].includes(t) && movableAt(pt(e))
  if (held) drag.press = { graph: held, x: e.clientX, y: e.clientY, timer: setTimeout(() => pickUp(e.pointerId), 480) }
  if (t === 'select') {
    // Select tool: a tap picks the item under the pen, a box picks what it holds, a long press the whole word.
    const hit = itemAt(drag.start)
    drag.hit = hit
    if (hit && !held)
      drag.press = {
        x: e.clientX,
        y: e.clientY,
        timer: setTimeout(() => {
          if (drag?.id === e.pointerId && drag.t === 'select') {
            drag = null
            selectItems(wordAround(hit))
          }
        }, 480)
      }
    paint()
    return
  }
  const stitch = !drag.pin && t === 'pen' && e.pointerType === 'pen' && joinable(e)
  if (t === 'erase' || t === 'rub') cursor(e)
  if (drag.pin && (t === 'erase' || t === 'rub')) pinErase(drag, e)
  else if (t === 'erase') eraseAt(pt(e))
  else if (t === 'laser') point(pt(e), 'start', e.timeStamp)
  else if (stitch) {
    current().items.pop()
    undo.pop()
    ghost = lastPen.item
    drag.old = lastPen.old
    ghost.pts.push(penSample(drag.filter, pt(e), e.timeStamp, smooth, scale))
  } else if (t !== 'pan' && t !== 'latex') {
    // Highlighter: its width follows the handwriting under the pen when it can be measured.
    const line = t === 'marker' && markerAuto && !drag.pin ? markerAutoWidth(pt(e)) : null
    if (line) drag.line = line
    ghost = {
      pts: [t === 'pen' || t === 'marker' ? penSample(drag.filter, pt(e), e.timeStamp, smooth, scale) : pt(e)],
      color: t === 'marker' ? markerHue : color,
      w: t === 'rub' ? (2 * (small ? SMALL_RUB : radius)) / scale : t === 'marker' ? (line?.w ?? markerWidth) : width,
      type: t,
      square: t === 'rub'
    }
  }
  lastPen = null
  paint()
}
// Laser: the dot follows the pen (also when it hovers); pressing draws a short glowing trail, smoothed like the
// ink (penSample), that fades within half a second. The trail lives on its own canvas (#flash) above the ink.
function point(p, drawing, time = performance.now()) {
  const dot = $('#laser')
  dot.style.setProperty('--beam', laserHue)
  Object.assign(dot.style, { display: 'block', left: p[0] * scale - 7 + 'px', top: p[1] * scale - 7 + 'px' })
  if (drawing && laserTrail) laserPoint(p, laserHue, drawing === 'start', time)
}
const trails = [],
  LASER_HOLD = 140,
  LASER_FADE = 320
let flashFrame = null
// The trail follows a ball dragged on a string (lazy brush): it only moves once the pen is LASER_BALL screen
// pixels away, then trails behind it, so the shaking of the hand never reaches the line.
const LASER_BALL = 9
function laserPoint(p, hue, start, time) {
  const last = trails.at(-1),
    now = performance.now()
  if (start || !last || last.done || last.hue !== hue) trails.push({ hue, pts: [], ball: null })
  const tr = trails.at(-1)
  if (!tr.ball) {
    tr.ball = [p[0], p[1]]
    tr.pts.push([p[0], p[1], now])
  } else {
    const dx = p[0] - tr.ball[0],
      dy = p[1] - tr.ball[1],
      d = Math.hypot(dx, dy),
      r = LASER_BALL / scale
    if (d > r) {
      tr.ball[0] += (dx * (d - r)) / d
      tr.ball[1] += (dy * (d - r)) / d
      const q = tr.pts.at(-1)
      if (!q || Math.hypot(tr.ball[0] - q[0], tr.ball[1] - q[1]) * scale >= 1.5)
        tr.pts.push([tr.ball[0], tr.ball[1], now])
    }
  }
  if (!flashFrame) flashFrame = requestAnimationFrame(drawFlash)
}
function laserEnd() {
  const last = trails.at(-1)
  if (last) last.done = true
}
function drawFlash() {
  cancelAnimationFrame(flashFrame)
  flashFrame = null
  const now = performance.now(),
    life = LASER_HOLD + LASER_FADE
  fctx.save()
  fctx.resetTransform()
  fctx.clearRect(0, 0, flash.width, flash.height)
  fctx.restore()
  for (let i = trails.length - 1; i >= 0; i--) {
    const tr = trails[i]
    while (tr.pts.length && now - tr.pts[0][2] > life) tr.pts.shift()
    if (!tr.pts.length && tr.done) trails.splice(i, 1)
  }
  if (!trails.length) return
  fctx.setTransform(scale * pxRatio, 0, 0, scale * pxRatio, ox * pxRatio, oy * pxRatio)
  // The tail thins out as it ages: one filled band of capsules per layer (glow, then white core), like the ink.
  for (const tr of trails) {
    const q = tr.pts
    if (!q.length) continue
    const age = q.map(s => clamp(1 - (now - s[2] - LASER_HOLD) / LASER_FADE, 0, 1))
    for (const [width, col, glow] of [
      [7, tr.hue, 14],
      [2.4, '#ffffff', 0]
    ]) {
      const r = age.map(a => (width / 2 / scale) * (0.2 + 0.8 * a)),
        band = new Path2D()
      if (q.length === 1) band.arc(q[0][0], q[0][1], r[0], 0, 2 * Math.PI)
      else inkSegments(band, q, r, 1, q.length, { x: q[0][0], y: q[0][1], r: r[0] })
      fctx.fillStyle = col
      fctx.shadowColor = tr.hue
      fctx.shadowBlur = glow * pxRatio
      fctx.fill(band)
    }
  }
  fctx.shadowBlur = 0
  flashFrame = requestAnimationFrame(drawFlash)
}
canvas.onpointermove = e => {
  if (e.pointerType === 'touch' && touchMove(e)) return
  lastBoardPoint = pt(e)
  if (placing) {
    if (placing.pointer === e.pointerId && e.buttons) placing.moved += Math.hypot(e.movementX || 0, e.movementY || 0)
    centerPlacing(lastBoardPoint)
    return
  }
  if (drag?.press && Math.hypot(e.clientX - drag.press.x, e.clientY - drag.press.y) > 7) {
    clearTimeout(drag.press.timer)
    drag.press = null
  }
  if (penCur && drag?.id === e.pointerId) penCursorMove(e)
  cursor(e)
  if (!drag) {
    const want = noteHitAt(lastBoardPoint) ? 'pointer' : selection && inSelection(lastBoardPoint) ? 'move' : null
    if (want !== hoverWant) {
      hoverWant = want
      canvas.style.cursor = want || boardCursor()
    }
  }
  if (!drag && tool === 'laser' && e.pointerType !== 'touch' && !spaceKey) point(lastBoardPoint)
  if (!drag || drag.id !== e.pointerId) return
  if (drag.t === 'move') {
    const p = pt(e)
    drag.dx = p[0] - drag.start[0]
    drag.dy = p[1] - drag.start[1]
    requestPaint()
    return
  }
  if (drag.t === 'latex' || drag.t === 'select') {
    drag.end = pt(e)
    requestPaint()
    return
  }
  if (drag.t === 'pan') {
    tx = drag.tx + e.clientX - drag.x
    ty = drag.ty + e.clientY - drag.y
    requestLayout()
    return
  }
  if (drag.t === 'laser') {
    let list = e.getCoalescedEvents?.()
    if (!list?.length) list = [e]
    for (const m of list) point(pt(m), true, m.timeStamp)
    return
  }
  let events = e.getCoalescedEvents?.()
  if (!events?.length) events = [e]
  for (const m of events) {
    const p = pt(m)
    if (drag.pin && (drag.t === 'erase' || drag.t === 'rub')) pinErase(drag, m)
    else if (drag.t === 'erase') eraseAt(p)
    else if (shapeKinds.includes(drag.t)) ghost.pts[1] = drag.t === 'line' ? straighten(drag.start, p, m.shiftKey) : p
    else {
      let q = drag.t === 'pen' || drag.t === 'marker' ? penSample(drag.filter, p, m.timeStamp, smooth, scale) : p
      if (q) ghost.pts.push(q)
      if (m.pointerType === 'pen') drag.light = m.pressure
    }
  }
  requestPaint()
}
function finish(e) {
  if (e.pointerType === 'touch' && touchUp(e)) return
  // A note held by a long press is put down on release; its bar (tools, solution, pin) then shows above it.
  if (placing && placing.pointer === e.pointerId) {
    penCursorOff()
    const it = placing.item
    placing.pointer = null
    if (it.type === 'note') noteMenu = it
    if (placing.moved > 12 || it.type === 'note') dropPlacing()
    return
  }
  if (drag?.press) {
    clearTimeout(drag.press.timer)
    drag.press = null
  }
  if (!drag || drag.id !== e.pointerId) return
  penCursorOff()
  if (
    drag.noteTap &&
    e.type === 'pointerup' &&
    Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 &&
    performance.now() - drag.noteTap.time < 700
  ) {
    const h = drag.noteTap.hit
    if (drag.t === 'laser') laserEnd()
    ghost = null
    drag = null
    hideCursor()
    paint()
    noteTap(h)
    return
  }
  if (drag.t === 'move') {
    const { dx, dy, old } = drag
    drag = null
    if (e.type === 'pointerup' && (dx || dy) && selection) {
      for (const o of selection.items)
        o.pts = o.pts.map(q => [Math.round((q[0] + dx) * 10) / 10, Math.round((q[1] + dy) * 10) / 10, ...q.slice(2)])
      commit(old)
      refreshMiniatures(true)
    }
    paint()
    return
  }
  if (drag.t === 'select') {
    const { start, end, hit } = drag,
      q = end || start
    drag = null
    const items =
      e.type !== 'pointerup'
        ? []
        : Math.hypot(q[0] - start[0], q[1] - start[1]) * scale < 6
          ? hit
            ? [hit]
            : []
          : itemsIn(start, q)
    if (items.length) selectItems(items)
    else paint()
    return
  }
  if (drag.t === 'latex') {
    let start = drag.start
    drag = null
    paint()
    if (e.type === 'pointerup') formulaBox(start, pt(e))
    return
  }
  if (e.type === 'pointerup') {
    if (drag.t === 'erase') eraseAt(pt(e))
    if (drag.t === 'rub' && ghost) ghost.pts.push(pt(e))
    if (drag.t === 'line') ghost.pts[1] = straighten(drag.start, pt(e), e.shiftKey)
    if (shapeKinds.includes(drag.t) && drag.t !== 'line') ghost.pts[1] = pt(e)
  }
  // A tap with a shape tool picks the shape or stroke under it (colour, thickness, dashes) instead of drawing.
  if (ghost && shapeKinds.includes(ghost.type)) {
    const a = ghost.pts[0],
      q = ghost.pts.at(-1)
    if (Math.hypot(q[0] - a[0], q[1] - a[1]) * scale < 6) {
      const hit = e.type === 'pointerup' && !drag.pin ? itemAt(drag.start) : null,
        on = drag.pin
      ghost = null
      drag = null
      hideCursor()
      if (on) pinPaint(on.o)
      if (hit) selectItems([hit])
      else paint()
      return
    }
  }
  if (ghost && e.type === 'pointerup' && (ghost.type === 'pen' || ghost.type === 'marker')) {
    const q = pt(e),
      last = ghost.pts.at(-1)
    q[2] = last[2]
    if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.35) ghost.pts.push(q)
    if (ghost.type === 'marker') ghost.pts = straightMarker(ghost.pts, scale)
    // A level highlight close to the measured line of writing sits on its middle.
    const ln = drag.line,
      g = ghost.pts
    if (
      ghost.type === 'marker' &&
      ln?.y != null &&
      g.length === 2 &&
      g[0][1] === g[1][1] &&
      Math.abs(g[0][1] - ln.y) < ln.w * 0.4
    )
      ghost.pts = g.map(q => [q[0], Math.round(ln.y * 10) / 10, q[2]])
  }
  if (drag.t === 'laser') laserEnd()
  if (!drag.pin && ghost?.type === 'pen' && e.pointerType === 'pen' && e.type === 'pointerup')
    lastPen = {
      item: ghost,
      old: drag.old,
      time: performance.now(),
      x: e.clientX,
      y: e.clientY,
      light: drag.light ?? e.pressure
    }
  if (ghost) {
    if (drag.pin) pinInk(drag.pin, ghost)
    else current().items.push(ghost)
    ghost = null
    drag.changed = true
  }
  if (drag.changed) commit(drag.old)
  if (tool !== 'laser') $('#laser').style.display = 'none'
  const changed = drag.changed,
    on = drag.pin
  drag = null
  hideCursor()
  paint()
  if (on) pinPaint(on.o)
  if (changed) idle(() => refreshMiniatures(true), 600)
}
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = finish
// Mouse wheel: zoom by steps, as before. Pinch on a touchpad (sent as Ctrl + wheel): smooth zoom. Two-finger
// scrolling on a touchpad (small or sideways deltas, as on a Mac): moves the board.
canvas.onwheel = e => {
  e.preventDefault()
  if (placing) return scalePlacing(e.deltaY < 0 ? 1.1 : 1 / 1.1)
  if (drag) return
  const pad = e.deltaMode === 0 && (e.deltaX !== 0 || (Math.abs(e.deltaY) < 40 && !Number.isInteger(e.deltaY)))
  if (e.ctrlKey) {
    const by = zoom * (Math.exp(-clamp(e.deltaY, -60, 60) * 0.01) - 1)
    if (Math.abs(by) > 1e-4) changeZoom(by, e.offsetX, e.offsetY)
    return
  }
  if (pad) {
    tx -= e.deltaX
    ty -= e.deltaY
    requestLayout()
    return
  }
  changeZoom(e.deltaY < 0 ? 0.1 : -0.1, e.offsetX, e.offsetY)
}
function changeZoom(by, x = room.clientWidth / 2, y = room.clientHeight / 2) {
  let z = by ? clamp(zoom + by, 0.5, 4) : 1
  tx = by ? tx + (x - room.clientWidth / 2 - (innerWidth > 690 ? 32 : 0) - tx) * (1 - z / zoom) : 0
  ty = by ? ty + (y - room.clientHeight / 2 - ty) * (1 - z / zoom) : 0
  zoom = z
  layout()
  controls()
}
// Ctrl+A selects every drawn item of the page, square eraser masks included so erased parts stay erased.
let selection = null
function itemBox(o) {
  if (o.type === 'text') return textBox(o)
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity
  for (const [u, v] of o.pts) {
    l = Math.min(l, u)
    t = Math.min(t, v)
    r = Math.max(r, u)
    b = Math.max(b, v)
  }
  const pad = o.type === 'pen' ? o.w * 0.75 : o.w / 2
  return [l - pad, t - pad, r + pad, b + pad]
}
function selectionBox() {
  const boxes = selection ? selection.items.filter(o => o.type !== 'rub').map(itemBox) : []
  if (!boxes.length) return null
  const m = 8 / scale
  return [
    Math.min(...boxes.map(q => q[0])) - m,
    Math.min(...boxes.map(q => q[1])) - m,
    Math.max(...boxes.map(q => q[2])) + m,
    Math.max(...boxes.map(q => q[3])) + m
  ]
}
function inSelection([x, y]) {
  const r = selectionBox()
  return !!r && x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]
}
function outlineSelection() {
  const r = selectionBox()
  if (!r) return
  const dx = drag?.t === 'move' ? drag.dx : 0,
    dy = drag?.t === 'move' ? drag.dy : 0
  ctx.save()
  ctx.translate(dx, dy)
  zone(r[0], r[1], r[2], r[3])
  ctx.restore()
}
function selectAll() {
  const items = current().items.filter(o => !o.pin)
  if (!items.some(o => o.type !== 'rub'))
    return toast(en('Nothing is drawn on this page yet.', 'Rien n’est encore dessiné sur cette page.'))
  selection = { items: items.slice(), set: new Set(items) }
  hideCursor()
  layout()
  toast(
    en(
      'Drawing selected · drag to move, Delete to erase, Esc to cancel',
      'Dessin sélectionné · glisse pour déplacer, Suppr pour effacer, Échap pour quitter'
    )
  )
}
function clearSelection() {
  selection = null
  layout()
}
// Partial selection (Select tool): the same moves as Ctrl+A, plus colour and size from the bar above it.
const shapeKinds = ['line', 'rect', 'circle', 'tri', 'rtri'],
  wordKinds = ['pen', 'marker', 'text', ...shapeKinds]
function itemAt(p) {
  const items = current().items,
    r = 7 / scale
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i]
    if (o.type === 'rub' || o.pin) continue
    if (
      ['graph', 'image', 'note'].includes(o.type)
        ? p[0] >= o.pts[0][0] && p[0] <= o.pts[1][0] && p[1] >= o.pts[0][1] && p[1] <= o.pts[1][1]
        : hits(p, o, r)
    )
      return o
  }
  return null
}
function itemsIn(a, b) {
  const L = Math.min(a[0], b[0]),
    R = Math.max(a[0], b[0]),
    T = Math.min(a[1], b[1]),
    B = Math.max(a[1], b[1]),
    inside = ([x, y]) => x >= L && x <= R && y >= T && y <= B
  return current().items.filter(o => {
    if (o.pin) return false
    if (['pen', 'marker', 'rub'].includes(o.type)) return o.pts.filter(inside).length * 2 >= o.pts.length
    const [l, t, r, d] = ['graph', 'image', 'note'].includes(o.type)
      ? [o.pts[0][0], o.pts[0][1], o.pts[1][0], o.pts[1][1]]
      : itemBox(o)
    return inside([(l + r) / 2, (t + d) / 2])
  })
}
// Long press: the strokes touching the one under the pen, step by step, so a handwritten word comes whole.
function wordAround(o) {
  if (!wordKinds.includes(o.type)) return [o]
  const pool = current().items.filter(i => wordKinds.includes(i.type)),
    box = new Map(pool.map(i => [i, itemBox(i)])),
    out = [o],
    seen = new Set(out)
  for (let k = 0; k < out.length; k++) {
    const a = box.get(out[k])
    for (const i of pool)
      if (!seen.has(i)) {
        const b = box.get(i)
        if (b[0] <= a[2] + 10 && b[2] >= a[0] - 10 && b[1] <= a[3] + 6 && b[3] >= a[1] - 6) {
          seen.add(i)
          out.push(i)
        }
      }
  }
  return current().items.filter(i => seen.has(i))
}
function selectItems(items) {
  // Square eraser masks over the chosen strokes go with them, so erased parts stay erased.
  const set = new Set(items),
    boxes = items.map(itemBox)
  for (const m of current().items)
    if (
      m.type === 'rub' &&
      !set.has(m) &&
      m.pts.some(([x, y]) => boxes.some(b => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]))
    )
      set.add(m)
  selection = { items: current().items.filter(o => set.has(o)), set }
  hideCursor()
  layout()
}
function selBar() {
  let bar = $('#selBar')
  const r = selection && drag?.t !== 'move' && selectionBox()
  if (!r) {
    bar?.remove()
    return
  }
  // Shapes alone get thickness and line style; handwriting also keeps its size.
  const kinds = selection.items.filter(o => o.type !== 'rub'),
    lines = kinds.filter(o => o.type === 'pen' || shapeKinds.includes(o.type)),
    onlyShapes = kinds.every(o => shapeKinds.includes(o.type))
  const dash = lines.length && lines.every(o => o.dash === lines[0].dash) ? lines[0].dash || 'solid' : '',
    key = [onlyShapes, lines.length > 0, dash, fr, isNight()].join()
  if (!bar) {
    bar = document.createElement('div')
    bar.id = 'selBar'
    bar.className = 'float'
    room.append(bar)
  }
  if (bar.dataset.key !== key) {
    bar.dataset.key = key
    const line = (d, sw) =>
      '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="M3 11h16" stroke="currentColor" stroke-width="' +
      sw +
      '" stroke-linecap="' +
      (d === 'dot' ? 'round' : 'butt') +
      '"' +
      (d === 'dash' ? ' stroke-dasharray="5 3"' : d === 'dot' ? ' stroke-dasharray=".1 4.6"' : '') +
      '/></svg>'
    bar.innerHTML =
      colors
        .map((c, i) =>
          btn(
            'sel:color:' + i,
            '',
            [
              isNight() ? en('White', 'Blanc') : en('Black', 'Noir'),
              en('Red', 'Rouge'),
              en('Green', 'Vert'),
              en('Blue', 'Bleu')
            ][i],
            'dot',
            '<b style="--swatch:' + shade(c) + '"></b>'
          )
        )
        .join('') +
      vr +
      (onlyShapes
        ? ''
        : btn(
            'sel:smaller',
            '',
            en('Smaller', 'Plus petit') + (lines.length ? '' : ' (S)'),
            'i',
            '<span class="small">A</span>'
          ) +
          btn(
            'sel:bigger',
            '',
            en('Bigger', 'Plus grand') + (lines.length ? '' : ' (D)'),
            'i',
            '<span class="big">A</span>'
          ) +
          vr) +
      (lines.length
        ? btn('sel:thin', '', en('Thinner line', 'Trait plus fin') + ' (S)', 'i', line('solid', 1.4)) +
          btn('sel:thick', '', en('Thicker line', 'Trait plus épais') + ' (D)', 'i', line('solid', 4.2)) +
          vr +
          [
            ['solid', en('Solid', 'Continu')],
            ['dash', en('Dashed', 'Tirets')],
            ['dot', en('Dotted', 'Pointillés')]
          ]
            .map(([d, n]) => btn('sel:dash:' + d, '', n, 'i' + (dash === d ? ' chosen' : ''), line(d, 2.4)))
            .join('') +
          vr
        : '') +
      btn('sel:delete', 'trash', en('Delete', 'Supprimer') + ' (Suppr)')
  }
  const w = room.clientWidth,
    top = oy + r[1] * scale - bar.offsetHeight - 10
  bar.style.left = clamp(ox + r[0] * scale, 8, w - bar.offsetWidth - 8) + 'px'
  bar.style.top = (top > 8 ? top : Math.min(room.clientHeight - bar.offsetHeight - 8, oy + r[3] * scale + 10)) + 'px'
}
function selectionAction(a) {
  if (!selection) return
  const [, op, n] = a.split(':')
  if (op === 'delete') return deleteSelection()
  const old = pageSnap(),
    items = selection.items
  const strokes = items.filter(o => o.type === 'pen' || shapeKinds.includes(o.type))
  if (op === 'color') {
    for (const o of items) if (!['rub', 'graph', 'image', 'note'].includes(o.type)) o.color = colors[+n]
  } else if (op === 'thin' || op === 'thick') {
    const f = op === 'thick' ? 1.25 : 1 / 1.25
    for (const o of strokes) o.w = clamp(Math.round(o.w * f * 100) / 100, 0.5, 40)
  } else if (op === 'dash') {
    for (const o of strokes) {
      if (n === 'solid') delete o.dash
      else o.dash = n
    }
  } else {
    const f = op === 'bigger' ? 1.15 : 1 / 1.15,
      b = selectionBox(),
      cx = (b[0] + b[2]) / 2,
      cy = (b[1] + b[3]) / 2,
      r = v => Math.round(v * 10) / 10
    for (const o of items) {
      o.pts = o.pts.map(q => [r(cx + (q[0] - cx) * f), r(cy + (q[1] - cy) * f), ...q.slice(2)])
      if (o.type === 'text') o.w = Math.max(-7, Math.round((((23 + 2 * o.w) * f - 23) / 2) * 100) / 100)
      else if (!['graph', 'image', 'note'].includes(o.type)) o.w = Math.max(0.3, Math.round(o.w * f * 100) / 100)
    }
  }
  if (old !== JSON.stringify(current())) {
    commit(old)
    refreshMiniatures(true)
  }
  paint()
}
// A very light pen can lose contact for a few milliseconds: a stroke that starts right where the last light one
// ended, almost at once, continues it (one thin line and one undo step) instead of leaving a row of dots.
let lastPen = null,
  hoverWant = null
function joinable(e) {
  const l = lastPen
  return (
    !!l &&
    l.light < 0.35 &&
    performance.now() - l.time < 150 &&
    Math.hypot(e.clientX - l.x, e.clientY - l.y) < 14 &&
    current().items.at(-1) === l.item &&
    undo.at(-1) === l.old
  )
}
function deleteSelection() {
  const set = selection.set
  modify(p => {
    p.items = p.items.filter(o => !set.has(o))
  })
}

// Graph placement: the graph follows the pen, the wheel (or S/D, +/-) resizes it, a click places it.
let placing = null,
  lastBoardPoint = null
function startPlacing(item, isNew) {
  hidePop()
  closeTools()
  if (selection) clearSelection()
  const p = current()
  placing = { item, isNew, old: JSON.stringify(p), orig: item.pts.map(q => q.slice()), moved: 0, pointer: null }
  if (isNew) {
    p.items.push(item)
    const view = room.getBoundingClientRect()
    centerPlacing(lastBoardPoint || [(view.width / 2 - ox) / scale, (view.height / 2 - oy) / scale])
  }
  canvas.style.cursor = 'move'
  paint()
  const parts = !isNew && item.type === 'graph' && graphSplit(item)
  if (parts) {
    const b = document.createElement('button')
    b.type = 'button'
    b.id = 'splitBtn'
    b.className = 'float'
    b.dataset.a = 'splitGraph'
    b.innerHTML =
      icon('swap', 17) +
      '<span>' +
      en('Split into ' + parts.length + ' graphs', 'Séparer en ' + parts.length + ' graphes') +
      '</span>'
    room.append(b)
  }
  toast(
    en(
      'Move it · wheel or S / D to resize · click to place · Delete removes · Esc cancels',
      'Déplace · molette ou S / D pour la taille · clic pour poser · Suppr retire · Échap annule'
    )
  )
}
// A merged graph held by a long press can come apart again: each piece as it was before the merge, side by side.
function splitPlacing() {
  if (!placing) return
  const { item, old, orig } = placing,
    parts = graphSplit({ ...item, pts: orig })
  if (!parts) return
  const items = current().items
  placing = null
  canvas.style.cursor = boardCursor()
  $('#splitBtn')?.remove()
  items.splice(items.indexOf(item), 1, ...parts)
  commit(old)
  paint()
  refreshMiniatures(true)
  toast(en('Graphs split · Ctrl+Z to undo', 'Graphes séparés · Ctrl+Z pour annuler'))
}
function centerPlacing([x, y]) {
  const o = placing.item,
    w = o.pts[1][0] - o.pts[0][0],
    h = o.pts[1][1] - o.pts[0][1],
    r = v => Math.round(v * 10) / 10
  o.pts = [
    [r(x - w / 2), r(y - h / 2)],
    [r(x + w / 2), r(y + h / 2)]
  ]
  requestPaint()
}
function scalePlacing(f) {
  const o = placing.item,
    [L, T] = o.pts[0],
    [R, B] = o.pts[1],
    w = clamp((R - L) * f, 140, 3200),
    h = (w * (B - T)) / (R - L)
  const r = v => Math.round(v * 10) / 10,
    cx = (L + R) / 2,
    cy = (T + B) / 2
  o.pts = [
    [r(cx - w / 2), r(cy - h / 2)],
    [r(cx + w / 2), r(cy + h / 2)]
  ]
  requestPaint()
}
// A graph dropped with its centre on another graph joins it: one view, all the curves, distinct colours.
function mergeTarget() {
  const o = placing?.item
  if (o?.type !== 'graph') return null
  const x = (o.pts[0][0] + o.pts[1][0]) / 2,
    y = (o.pts[0][1] + o.pts[1][1]) / 2,
    items = current().items
  for (let i = items.length - 1; i >= 0; i--) {
    const g = items[i]
    if (g !== o && g.type === 'graph' && x >= g.pts[0][0] && x <= g.pts[1][0] && y >= g.pts[0][1] && y <= g.pts[1][1])
      return g
  }
  return null
}
function dropPlacing() {
  const target = mergeTarget()
  if (target) {
    const items = current().items,
      o = placing.item
    graphMerge(target, o)
    items.splice(items.indexOf(o), 1)
    toast(
      en(
        'Graphs merged · long press to move, Ctrl+Z to undo',
        'Graphes fusionnés · appui long pour déplacer, Ctrl+Z pour annuler'
      )
    )
  }
  const { old } = placing
  placing = null
  canvas.style.cursor = boardCursor()
  $('#splitBtn')?.remove()
  if (old !== JSON.stringify(current())) commit(old)
  paint()
  refreshMiniatures(true)
}
function cancelPlacing() {
  const { item, isNew, orig } = placing,
    items = current().items
  placing = null
  canvas.style.cursor = boardCursor()
  $('#splitBtn')?.remove()
  if (isNew) items.splice(items.indexOf(item), 1)
  else item.pts = orig
  paint()
}
// Long press on a graph: drop the stroke just started and pick the graph up.
function pickUp(id) {
  if (!drag?.press || drag.id !== id) return
  const g = drag.press.graph
  ghost = null
  drag = null
  startPlacing(g, false)
  placing.pointer = id
}
function removePlacing() {
  const { item, isNew, old } = placing,
    items = current().items
  placing = null
  canvas.style.cursor = boardCursor()
  $('#splitBtn')?.remove()
  items.splice(items.indexOf(item), 1)
  if (!isNew) commit(old)
  paint()
  refreshMiniatures(true)
}
// Pasted images (Ctrl+V): the picture itself stays in IndexedDB under 'pic:<ref>', the board item keeps the key.
const pictures = new Map(),
  pictureLoads = new Map()
function loadPicture(ref) {
  if (pictures.has(ref)) return Promise.resolve(pictures.get(ref))
  if (!pictureLoads.has(ref))
    pictureLoads.set(
      ref,
      depot('pic:' + ref).then(async data => {
        if (!data?.startsWith('data:image/')) throw Error('Missing image')
        const img = new Image()
        img.src = data
        await img.decode()
        pictures.set(ref, img)
        return img
      })
    )
  return pictureLoads.get(ref)
}
function drawPicture(c, o) {
  const [L, T] = o.pts[0],
    [R, B] = o.pts[1],
    img = pictures.get(o.ref)
  if (img) {
    c.drawImage(img, L, T, R - L, B - T)
    return
  }
  c.save()
  c.fillStyle = '#8883'
  c.fillRect(L, T, R - L, B - T)
  c.restore()
  if (!pictureLoads.has(o.ref))
    loadPicture(o.ref)
      .then(() => {
        requestPaint()
        refreshMiniatures()
      })
      .catch(() => {})
}
async function pictureItem(file) {
  const url = await new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })
  const raw = new Image()
  raw.src = url
  await raw.decode()
  const k = Math.min(1, 2000 / Math.max(raw.naturalWidth, raw.naturalHeight))
  let data = url
  if (k < 1 || url.length > 2.5e6 || !/^data:image\/(png|jpeg|gif|webp)/.test(url)) {
    const c = document.createElement('canvas')
    c.width = Math.round(raw.naturalWidth * k)
    c.height = Math.round(raw.naturalHeight * k)
    c.getContext('2d').drawImage(raw, 0, 0, c.width, c.height)
    data = c.toDataURL('image/png')
    if (data.length > 2.5e6) data = c.toDataURL('image/jpeg', 0.9)
  }
  const ref = Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
  await depot('pic:' + ref, 'put', data)
  const img = new Image()
  img.src = data
  await img.decode()
  pictures.set(ref, img)
  const view = room.getBoundingClientRect(),
    f = Math.min(1, (0.6 * view.width) / img.naturalWidth, (0.6 * view.height) / img.naturalHeight)
  return {
    type: 'image',
    ref,
    pts: [
      [0, 0],
      [Math.round((img.naturalWidth * f) / scale), Math.round((img.naturalHeight * f) / scale)]
    ],
    color: ink,
    w: 0
  }
}
document.addEventListener('paste', async e => {
  if (modal.open || e.target.closest?.('input,textarea,[contenteditable]')) return
  const file = [...(e.clipboardData?.items || [])]
    .find(i => i.kind === 'file' && i.type.startsWith('image/'))
    ?.getAsFile()
  if (!file) return
  e.preventDefault()
  try {
    const item = await pictureItem(file)
    if (placing) dropPlacing()
    startPlacing(item, true)
  } catch {
    toast(en('This image cannot be pasted.', 'Impossible de coller cette image.'))
  }
})

// ——— Text typed straight on the board ———
// A text item {type:'text', pts:[[x, baseline y]], text (lines split by \n), color, w (size step), bold, italic,
// font 'sans'|'hand'|'serif'}. Texts written before these styles are bold sans.
const TEXT_FACES = {
  sans: 'DM, Arial, sans-serif',
  hand: 'Note, "Comic Sans MS", cursive',
  serif: 'Georgia, "Times New Roman", serif'
}
const textSize = o => (23 + o.w * 2) * (o.font === 'hand' ? 1.3 : 1)
const textFont = (o, k = 1) =>
  (o.italic ? 'italic ' : '') +
  (o.bold === false ? '400 ' : '700 ') +
  textSize(o) * k +
  'px ' +
  TEXT_FACES[o.font || 'sans']
const textLead = o => textSize(o) * 1.25
function textBox(o) {
  const [x, y] = o.pts[0],
    lines = String(o.text).split('\n'),
    lh = textLead(o)
  ctx.save()
  ctx.font = textFont(o)
  const m = ctx.measureText('Hg'),
    w = Math.max(0, ...lines.map(l => ctx.measureText(l).width))
  ctx.restore()
  return [
    x,
    y - (m.fontBoundingBoxAscent ?? textSize(o) * 0.8),
    x + w,
    y + (lines.length - 1) * lh + (m.fontBoundingBoxDescent ?? textSize(o) * 0.25)
  ]
}
// Last style chosen, for the next text (read on first use: workspace.js loads after this file).
const textStyleNow = () => (textStyle ??= readLocal(rootKey + 'textStyle', { bold: true, italic: false, font: 'sans' }))
function textStyleSet(part) {
  textStyle = { ...textStyleNow(), ...part }
  writeLocal(rootKey + 'textStyle', textStyle)
}
// A tap with the text tool opens a box right there, or reopens the text under the pen; its bar follows below.
// pen: started with the pen, the text opens with the handwriting pad and without the on-screen keyboard.
function textStart(p, pen = false) {
  const r = 6 / scale,
    hit = current().items.findLast(o => {
      if (o.type !== 'text' || o.pin) return false
      const b = textBox(o)
      return p[0] >= b[0] - r && p[0] <= b[2] + r && p[1] >= b[1] - r && p[1] <= b[3] + r
    })
  const st = textStyleNow(),
    o = hit || {
      type: 'text',
      pts: [[p[0], p[1]]],
      text: '',
      color,
      w: st.w ?? width,
      bold: st.bold !== false,
      ...(st.italic ? { italic: true } : {}),
      ...(st.font && st.font !== 'sans' ? { font: st.font } : {})
    }
  if (!hit) {
    // The tap marks the middle of the first line.
    ctx.save()
    ctx.font = textFont(o)
    const m = ctx.measureText('Hg')
    ctx.restore()
    o.pts = [
      [p[0], Math.round((p[1] + ((m.fontBoundingBoxAscent ?? 20) - (m.fontBoundingBoxDescent ?? 6)) / 2) * 10) / 10]
    ]
  }
  textEditing = { o, fresh: !hit, page: current(), old: pageSnap(), before: hit ? JSON.stringify(hit) : '' }
  const ta = document.createElement('textarea')
  ta.id = 'textEdit'
  ta.spellcheck = false
  ta.value = o.text
  ta.setAttribute('aria-label', en('Text on the board', 'Texte au tableau'))
  ta.oninput = () => {
    o.text = ta.value
    textPlace()
  }
  ta.onkeydown = e => {
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      textCancel()
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      textCommit()
    }
  }
  ta.onblur = () =>
    setTimeout(() => {
      if (textEditing?.ta === ta && document.activeElement !== ta && document.hasFocus()) textCommit()
    }, 0)
  const bar = document.createElement('div')
  bar.id = 'textBar'
  bar.className = 'float'
  bar.onpointerdown = e => {
    if (!e.target.closest('input')) e.preventDefault()
  }
  textEditing.ta = ta
  textEditing.bar = bar
  room.append(ta, bar)
  textBarFill()
  paint()
  textPlace()
  if (pen) ta.inputMode = 'none'
  ta.focus()
  ta.setSelectionRange(ta.value.length, ta.value.length)
  if (pen) textPad()
}
// Handwriting pad below the text bar: each reading picked goes in at the caret, after a space.
function textPad() {
  const t = textEditing
  if (!t) return
  inkPad({
    host: room,
    anchor: t.bar,
    math: false,
    pick: s => {
      if (textEditing !== t) return false
      const ta = t.ta,
        before = ta.value.slice(0, ta.selectionStart)
      ta.setRangeText((before && !/\s$/.test(before) ? ' ' : '') + s, ta.selectionStart, ta.selectionEnd, 'end')
      t.o.text = ta.value
      textPlace()
      ta.focus()
    }
  })
  textBarFill()
}
function textBarFill() {
  const t = textEditing
  if (!t) return
  const o = t.o,
    face = f =>
      btn(
        'txt:font:' + f,
        '',
        {
          sans: en('Sans serif', 'Sans empattement'),
          hand: en('Handwriting', 'Manuscrite'),
          serif: en('Serif', 'Avec empattement')
        }[f],
        'i face' + ((o.font || 'sans') === f ? ' chosen' : ''),
        '<span style="font-family:' + TEXT_FACES[f].replaceAll('"', "'") + '">Aa</span>'
      )
  t.bar.innerHTML =
    btn('txt:bold', '', en('Bold', 'Gras'), 'i' + (o.bold !== false ? ' chosen' : ''), '<b class="tB">B</b>') +
    btn('txt:italic', '', en('Italic', 'Italique'), 'i' + (o.italic ? ' chosen' : ''), '<i class="tI">I</i>') +
    vr +
    face('sans') +
    face('hand') +
    face('serif') +
    vr +
    btn('txt:smaller', '', en('Smaller', 'Plus petit'), 'i', '<span class="small">A</span>') +
    btn('txt:bigger', '', en('Bigger', 'Plus grand'), 'i', '<span class="big">A</span>') +
    vr +
    colors
      .map((c, i) =>
        btn(
          'txt:color:' + i,
          '',
          [
            isNight() ? en('White', 'Blanc') : en('Black', 'Noir'),
            en('Red', 'Rouge'),
            en('Green', 'Vert'),
            en('Blue', 'Bleu')
          ][i],
          'dot' + (o.color === c ? ' chosen' : ''),
          '<b style="--swatch:' + shade(c) + '"></b>'
        )
      )
      .join('') +
    vr +
    ['²', '√', 'π', 'Δ', '≤', '≥', '≠', '∞', '×']
      .map(c => btn('txt:sym:' + c, '', c, 'i sym', '<span>' + c + '</span>'))
      .join('') +
    vr +
    btn('txt:hand', 'pen', en('Write by hand', 'Écrire à la main'), 'i' + (inkPadNow?.isConnected ? ' chosen' : '')) +
    btn('txt:done', 'check', en('Done (Enter)', 'Valider (Entrée)'))
}
function textAction(a) {
  const t = textEditing
  if (!t) return
  const [, op, n] = a.split(':'),
    o = t.o
  if (op === 'done') return textCommit()
  if (op === 'hand') {
    if (inkPadNow?.isConnected) inkPadClose()
    else textPad()
    textBarFill()
    return t.ta.focus()
  }
  if (op === 'bold') {
    o.bold = o.bold === false
    textStyleSet({ bold: o.bold })
  } else if (op === 'italic') {
    o.italic = !o.italic
    if (!o.italic) delete o.italic
    textStyleSet({ italic: !!o.italic })
  } else if (op === 'font') {
    if (n === 'sans') delete o.font
    else o.font = n
    textStyleSet({ font: n })
  } else if (op === 'smaller' || op === 'bigger') {
    o.w = clamp(o.w + (op === 'bigger' ? 1.5 : -1.5), -5, 30)
    textStyleSet({ w: o.w })
  } else if (op === 'color') o.color = colors[+n]
  else if (op === 'sym') {
    t.ta.setRangeText(a.slice(8), t.ta.selectionStart, t.ta.selectionEnd, 'end')
    o.text = t.ta.value
  }
  textBarFill()
  textPlace()
  t.ta.focus()
}
// The box sits on the text as it will be drawn (same font, scaled with the board); the bar goes below it.
function textPlace() {
  const t = textEditing
  if (!t) return
  const o = t.o,
    ta = t.ta,
    bar = t.bar,
    [x, y] = o.pts[0],
    lines = ta.value.split('\n'),
    lh = textLead(o)
  ctx.save()
  ctx.font = textFont(o)
  const m = ctx.measureText('Hg'),
    w = Math.max(...lines.map(l => ctx.measureText(l).width))
  ctx.restore()
  const fa = m.fontBoundingBoxAscent ?? textSize(o) * 0.8,
    fd = m.fontBoundingBoxDescent ?? textSize(o) * 0.25,
    top = y - ((lh - fa - fd) / 2 + fa)
  Object.assign(ta.style, {
    left: ox + x * scale + 'px',
    top: oy + top * scale + 'px',
    width: (w + textSize(o) * 0.8) * scale + 'px',
    height: lines.length * lh * scale + 'px',
    font: textFont(o, scale),
    lineHeight: lh * scale + 'px',
    color: shade(o.color)
  })
  const W = room.clientWidth,
    H = room.clientHeight,
    below = oy + top * scale + lines.length * lh * scale + 12
  bar.style.left = clamp(ox + x * scale - 6, 8, Math.max(8, W - bar.offsetWidth - 8)) + 'px'
  bar.style.top =
    (below + bar.offsetHeight < H - 8 ? below : Math.max(8, oy + top * scale - bar.offsetHeight - 12)) + 'px'
}
function textClose() {
  const t = textEditing
  textEditing = null
  t?.ta.remove()
  t?.bar.remove()
  if (t) inkPadClose()
  return t
}
function textCommit() {
  const t = textClose()
  if (!t) return
  const o = t.o,
    p = t.page
  o.text = o.text.replace(/\s+$/, '')
  const i = p.items.indexOf(o)
  if (!o.text) {
    if (i >= 0) p.items.splice(i, 1)
  } else if (i < 0) p.items.push(o)
  const changed = JSON.stringify(p) !== t.old
  if (p === current()) {
    if (changed) {
      commit(t.old)
      refreshMiniatures(true)
    }
    paint()
  } else if (changed) saveSoon()
}
function textCancel() {
  const t = textClose()
  if (!t) return
  if (!t.fresh && t.before) {
    const back = JSON.parse(t.before)
    for (const k of Object.keys(t.o)) delete t.o[k]
    Object.assign(t.o, back)
  }
  paint()
}
