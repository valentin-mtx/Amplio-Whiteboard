// Smoothing ball, then a constant-velocity Kalman filter, in canvas coordinates.
// The stroke only continues once the nib leaves a small ball (1.5 to 3.5 screen px)
// around its last point, which it then drags behind it: tremor inside the ball is ignored.
// A velocity-dependent measurement variance keeps short handwriting stable without rounding long moves.
function penSample(filter, p, time, amount, zoomFactor = 1) {
  if (amount > 0) {
    const ball = filter.ball
    if (!ball) filter.ball = [p[0], p[1]]
    else {
      const dx = p[0] - ball[0],
        dy = p[1] - ball[1],
        d = Math.hypot(dx, dy),
        r = (1.5 + 2 * amount) / zoomFactor
      if (d <= r) return null
      ball[0] += (dx * (d - r)) / d
      ball[1] += (dy * (d - r)) / d
      p = [ball[0], ball[1], p[2]]
    }
  }
  const last = filter.raw
  if (!last || amount === 0 || time - filter.t > 110) {
    Object.assign(filter, { raw: p, t: time, q: [p[0], p[1]], v: [0, 0], xx: 1, xv: 0, vv: 4, pressure: p[2] })
    return p
  }
  const ms = time - filter.t,
    dt = clamp(ms / 8, 0.2, 4)
  let dist = Math.hypot(p[0] - last[0], p[1] - last[1]) * zoomFactor
  if (dist < 0.22) return null
  const v = dist / dt,
    acc = 0.16 + 0.03 * v
  // Measurement noise in board units², so the smoothing feels the same at every zoom.
  const R = (0.02 + (12 * amount * amount) / (1 + 0.08 * v * v)) / (zoomFactor * zoomFactor)
  const xx = filter.xx + 2 * dt * filter.xv + dt * dt * filter.vv + (acc * dt ** 4) / 4
  const xv = filter.xv + dt * filter.vv + (acc * dt ** 3) / 2,
    vv = filter.vv + acc * dt * dt
  const gain = xx / (xx + R),
    velocityGain = xv / (xx + R)
  for (let i = 0; i < 2; i++) {
    let predict = filter.q[i] + dt * filter.v[i],
      error = p[i] - predict
    filter.q[i] = predict + gain * error
    filter.v[i] += velocityGain * error
  }
  Object.assign(filter, { xx: (1 - gain) * xx, xv: (1 - gain) * xv, vv: vv - velocityGain * xv, t: time, raw: p })
  // Pressure follows the sensor over about 20 ms whatever the report rate (tablets send 200+ events a second).
  filter.pressure += (p[2] - filter.pressure) * (1 - Math.exp(-Math.max(ms, 1) / 20))
  return [...filter.q, filter.pressure].map(x => Math.round(x * 100) / 100)
}
// Variable-width ink. Between two samples of the smoothed centre line the stroke is the hull of two discs
// (a capsule). All capsules wind the same way, so a single nonzero fill paints their union: no beads at the
// joins and no seams where the width changes, unlike stroking each segment with its own lineWidth.
function inkCapsule(path, ax, ay, ra, bx, by, rb) {
  const dx = bx - ax,
    dy = by - ay,
    d = Math.hypot(dx, dy)
  if (d <= Math.abs(ra - rb)) {
    const [x, y, r] = ra > rb ? [ax, ay, ra] : [bx, by, rb]
    path.moveTo(x + r, y)
    path.arc(x, y, r, 0, 2 * Math.PI)
    return
  }
  const t = Math.atan2(dy, dx),
    f = Math.acos((ra - rb) / d)
  path.moveTo(ax + ra * Math.cos(t + f), ay + ra * Math.sin(t + f))
  path.arc(ax, ay, ra, t + f, t + 2 * Math.PI - f)
  path.arc(bx, by, rb, t - f, t + f)
  path.closePath()
}
// Radii of a pen stroke: width × pressure factor, then a light two-way smoothing against sensor jitter.
function inkRadii(o) {
  const pts = o.pts,
    n = pts.length,
    r = new Array(n)
  for (let i = 0; i < n; i++) r[i] = Math.max(0.3, (o.w * (pts[i][2] || 1)) / 2)
  for (let i = 1; i < n; i++) r[i] += (r[i - 1] - r[i]) * 0.3
  for (let i = n - 2; i >= 0; i--) r[i] += (r[i + 1] - r[i]) * 0.3
  return r
}
// Same centre line as before (quadratic curves through the midpoints), sampled about every 1.2 board units.
const inkCache = new WeakMap()
function inkPath(o) {
  const pts = o.pts,
    n = pts.length,
    hit = inkCache.get(o)
  if (hit && hit.pts === pts && hit.n === n && hit.w === o.w) return hit.path
  const path = new Path2D(),
    r = inkRadii(o)
  if (n < 2) path.arc(pts[0][0], pts[0][1], r[0], 0, 2 * Math.PI)
  else inkSegments(path, pts, r, 1, n, { x: pts[0][0], y: pts[0][1], r: r[0] })
  inkCache.set(o, { pts, n, w: o.w, path })
  return path
}
// Capsules of segments from..to-1 of the centre line; st carries the end of the previous segment {x,y,r}.
// The stroke being drawn reuses it to bake its settled part once and redraw only the tail each frame.
function inkSegments(path, pts, r, from, to, st) {
  const n = pts.length
  let px = st.x,
    py = st.y,
    pr = st.r
  for (let i = from; i < to; i++) {
    const a = pts[i - 1],
      b = pts[i],
      end = i === n - 1
    const ex = end ? b[0] : (a[0] + b[0]) / 2,
      ey = end ? b[1] : (a[1] + b[1]) / 2,
      er = end ? r[i] : (r[i - 1] + r[i]) / 2
    const sx = px,
      sy = py,
      sr = pr,
      len = Math.hypot(a[0] - sx, a[1] - sy) + Math.hypot(ex - a[0], ey - a[1])
    const steps = clamp(Math.ceil(len / 1.2), 1, 48)
    for (let k = 1; k <= steps; k++) {
      const t = k / steps,
        u = 1 - t,
        x = u * u * sx + 2 * u * t * a[0] + t * t * ex,
        y = u * u * sy + 2 * u * t * a[1] + t * t * ey,
        rr = u * u * sr + 2 * u * t * r[i - 1] + t * t * er
      inkCapsule(path, px, py, pr, x, y, rr)
      px = x
      py = y
      pr = rr
    }
  }
  st.x = px
  st.y = py
  st.r = pr
  return st
}
// Highlighter: a chisel nib (long side across the stroke, slanted 15°) swept along the smoothed centre line.
// Each step adds the convex hull of two nib positions; all hulls turn the same way, so one nonzero fill paints
// their union: an even, flat band with slanted ends, never darker where it overlaps itself.
const markCache = new WeakMap()
function convexHull(p) {
  p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    lo = [],
    hi = []
  for (const q of p) {
    while (lo.length > 1 && cross(lo.at(-2), lo.at(-1), q) <= 0) lo.pop()
    lo.push(q)
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]
    while (hi.length > 1 && cross(hi.at(-2), hi.at(-1), q) <= 0) hi.pop()
    hi.push(q)
  }
  return lo.slice(0, -1).concat(hi.slice(0, -1))
}
function markerLine(pts) {
  const n = pts.length,
    out = [[pts[0][0], pts[0][1]]]
  let px = pts[0][0],
    py = pts[0][1]
  for (let i = 1; i < n; i++) {
    const a = pts[i - 1],
      b = pts[i],
      ex = i === n - 1 ? b[0] : (a[0] + b[0]) / 2,
      ey = i === n - 1 ? b[1] : (a[1] + b[1]) / 2
    const steps = clamp(Math.ceil((Math.hypot(a[0] - px, a[1] - py) + Math.hypot(ex - a[0], ey - a[1])) / 2), 1, 32)
    for (let k = 1; k <= steps; k++) {
      const t = k / steps,
        u = 1 - t
      out.push([u * u * px + 2 * u * t * a[0] + t * t * ex, u * u * py + 2 * u * t * a[1] + t * t * ey])
    }
    px = ex
    py = ey
  }
  return out
}
function markerPath(o) {
  const pts = o.pts,
    n = pts.length,
    hit = markCache.get(o)
  if (hit && hit.pts === pts && hit.n === n && hit.w === o.w) return hit.path
  const path = new Path2D(),
    h = o.w / 2,
    t = Math.max(0.8, o.w * 0.16),
    ang = -Math.PI / 2 + 0.26
  const ux = Math.cos(ang) * h,
    uy = Math.sin(ang) * h,
    vx = -Math.sin(ang) * t,
    vy = Math.cos(ang) * t
  const nib = ([x, y]) => [
    [x + ux + vx, y + uy + vy],
    [x - ux + vx, y - uy + vy],
    [x - ux - vx, y - uy - vy],
    [x + ux - vx, y + uy - vy]
  ]
  const add = poly => {
    path.moveTo(...poly[0])
    for (let i = 1; i < poly.length; i++) path.lineTo(...poly[i])
    path.closePath()
  }
  const line = markerLine(pts)
  add(convexHull(nib(line[0])))
  for (let i = 1; i < line.length; i++) add(convexHull([...nib(line[i - 1]), ...nib(line[i])]))
  markCache.set(o, { pts, n, w: o.w, path })
  return path
}
// A highlighter stroke that is nearly straight becomes a straight band, level when it is close to horizontal.
function straightMarker(pts, zoomFactor = 1) {
  if (pts.length < 3) return pts
  const a = pts[0],
    b = pts.at(-1),
    L = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (L * zoomFactor < 30) return pts
  const dev = Math.max(...pts.map(p => Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L))
  if (dev > Math.max(3, L * 0.05)) return pts
  const level = Math.abs(b[1] - a[1]) < L * Math.sin((5 * Math.PI) / 180),
    y = (a[1] + b[1]) / 2
  return level
    ? [
        [a[0], y, 1],
        [b[0], y, 1]
      ]
    : [
        [a[0], a[1], 1],
        [b[0], b[1], 1]
      ]
}
function straighten(start, p, force = false) {
  const dx = p[0] - start[0],
    dy = p[1] - start[1],
    d = Math.hypot(dx, dy)
  if (!force && (!snapLines || d * scale < 10)) return p
  const angle = Math.atan2(dy, dx),
    snap = (Math.round(angle / (Math.PI / 4)) * Math.PI) / 4
  if (!force && Math.abs(angle - snap) > Math.PI / 32) return p
  return [
    start[0] + Math.round(d * Math.cos(snap) * 100) / 100,
    start[1] + Math.round(d * Math.sin(snap) * 100) / 100,
    p[2]
  ]
}
function sweepSquare(c, points, w) {
  let r = w / 2,
    [x, y] = points[0]
  c.fillRect(x - r, y - r, w, w)
  for (let i = 1; i < points.length; i++) {
    const [u, v] = points[i],
      sx = u >= x ? r : -r,
      sy = v >= y ? r : -r
    c.beginPath()
    c.moveTo(x - sx, y - sy)
    c.lineTo(x + sx, y - sy)
    c.lineTo(u + sx, v - sy)
    c.lineTo(u + sx, v + sy)
    c.lineTo(u - sx, v + sy)
    c.lineTo(x - sx, y + sy)
    c.closePath()
    c.fill()
    x = u
    y = v
  }
}
function distSegment(x, y, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)
}
// Triangles from their two drag corners: isosceles with its apex in the middle of the starting side, or right
// angled at the starting point, each leg following the drag (so it can face any way).
function shapeCorners(o) {
  const [a, b] = o.pts[0],
    [u, v] = o.pts.at(-1)
  return o.type === 'tri'
    ? [
        [(a + u) / 2, b],
        [u, v],
        [a, v]
      ]
    : [
        [a, b],
        [u, b],
        [a, v]
      ]
}
function hits([x, y], o, r) {
  let points = o.pts
  const [a, b] = points[0],
    [u, v] = points.at(-1),
    d = r + o.w / 2
  if (o.pin) return false
  if (o.type === 'graph') return graphHit([x, y], o, r)
  if (o.type === 'image' || o.type === 'note') {
    const [[L, T], [R, B]] = o.pts,
      near = x >= L - r && x <= R + r && y >= T - r && y <= B + r,
      inside = x > L + r && x < R - r && y > T + r && y < B - r
    return near && !inside
  }
  if (o.type === 'text') {
    const [L, T, R, B] = textBox(o)
    return Math.hypot(x - clamp(x, L, R), y - clamp(y, T, B)) <= r
  }
  if (o.type === 'rect')
    points = [
      [a, b],
      [u, b],
      [u, v],
      [a, v],
      [a, b]
    ]
  if (o.type === 'tri' || o.type === 'rtri') {
    const k = shapeCorners(o)
    points = [...k, k[0]]
  }
  if (o.type === 'circle') {
    const rx = Math.abs(a - u) / 2,
      ry = Math.abs(b - v) / 2,
      n = clamp(Math.ceil(Math.PI * Math.sqrt(Math.max(rx, ry) * scale * 2)), 32, 512)
    points = Array.from({ length: n + 1 }, (_, i) => [
      (a + u) / 2 + rx * Math.cos((2 * Math.PI * i) / n),
      (b + v) / 2 + ry * Math.sin((2 * Math.PI * i) / n)
    ])
  }
  return points.some(
    (pt, i) => distSegment(x, y, points[i - 1] || pt, pt) <= d + (o.type === 'pen' ? (o.w * ((pt[2] || 1) - 1)) / 2 : 0)
  )
}
function eraseAt(p) {
  const last = drag.lastErase || p,
    n = Math.max(1, Math.ceil((Math.hypot(last[0] - p[0], last[1] - p[1]) * scale) / (radius * 0.45)))
  for (let i = 1; i <= n; i++) {
    const q = [last[0] + ((p[0] - last[0]) * i) / n, last[1] + ((p[1] - last[1]) * i) / n]
    const objects = current().items
    for (let j = objects.length - 1; j >= 0; j--) {
      let o = objects[j]
      if (o.type === 'rub') continue
      if (o.type === 'note' && o.ink?.length && !o.pin && noteInkErase(o, q, radius / scale)) drag.changed = true
      if (hits(q, o, radius / scale)) {
        objects.splice(j, 1)
        drag.changed = true
      }
    }
  }
  drag.lastErase = p
}
// Highlighter width from the handwriting around the pen: a vertical profile of the ink of nearby pen strokes
// (each stroke adds its width over its height), then the band of the line of writing under the pen, where the
// profile stays above a third of its peak; ascenders and descenders fall below that level. On a pasted
// exercise, its line height. Returns {w, y: middle of the line} or null when nothing is written there.
function markerAutoWidth(p) {
  const items = current().items
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i]
    if (
      o.type === 'note' &&
      !o.pin &&
      p[0] >= o.pts[0][0] &&
      p[0] <= o.pts[1][0] &&
      p[1] >= o.pts[0][1] &&
      p[1] <= o.pts[1][1]
    ) {
      const L = noteLayout(o),
        k = (o.pts[1][0] - o.pts[0][0]) / L.W
      return { w: clamp(Math.round(28 * k), 8, 80), y: null }
    }
  }
  const W = 260,
    V = 110,
    N = 2 * V,
    x0 = p[0] - W,
    x1 = p[0] + W,
    y0 = p[1] - V,
    hist = new Float32Array(N)
  let any = false
  for (const o of items) {
    if (o.type !== 'pen') continue
    const b = itemBox(o)
    if (b[2] < x0 || b[0] > x1 || b[3] < y0 || b[1] > y0 + N || b[3] - b[1] > V) continue
    const wt = Math.min(b[2], x1) - Math.max(b[0], x0) + 2
    for (let y = Math.max(0, Math.floor(b[1] - y0)), end = Math.min(N, Math.ceil(b[3] - y0)); y < end; y++)
      hist[y] += wt
    any = true
  }
  if (!any) return null
  let max = 0
  for (const v of hist) max = Math.max(max, v)
  let i0 = -1
  for (let d = 0; d <= 40 && i0 < 0; d++)
    for (const j of [V - d, V + d]) if (i0 < 0 && j >= 0 && j < N && hist[j] >= 0.2 * max) i0 = j
  if (i0 < 0) return null
  for (;;) {
    const up = i0 > 0 && hist[i0 - 1] > hist[i0],
      down = i0 < N - 1 && hist[i0 + 1] > hist[i0]
    if (up && (!down || hist[i0 - 1] >= hist[i0 + 1])) i0--
    else if (down) i0++
    else break
  }
  const lim = hist[i0] / 3
  let lo = i0,
    hi = i0
  while (lo > 0 && hist[lo - 1] >= lim) lo--
  while (hi < N - 1 && hist[hi + 1] >= lim) hi++
  const h = hi - lo + 1
  if (h < 4) return null
  return { w: clamp(Math.round(h * 1.15), 8, 64), y: y0 + (lo + hi + 1) / 2 }
}
