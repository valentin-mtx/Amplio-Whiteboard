// Interactive graph preview of the LaTeX dialog, and the calculator tab of the grapher (geo.js, geo-window.js).

// ——— Interactive preview of the LaTeX dialog ———
const texGraphHtml = () =>
  '<div class="geoMini" id="texGraph" hidden><canvas></canvas><div class="geoMiniBar">' +
  '<button type="button" class="geoTool" data-m="point" aria-label="' +
  en('Add points', 'Ajouter des points') +
  '" title="' +
  en(
    'Point: click to add, click a point again to remove it',
    'Point : clique pour ajouter, reclique un point pour l’enlever'
  ) +
  '">' +
  geoSvg('point', 19) +
  '</button>' +
  '<button type="button" class="geoTool" data-m="zout" aria-label="' +
  en('Zoom out', 'Zoom arrière') +
  '">' +
  geoSvg('zout', 19) +
  '</button>' +
  '<button type="button" class="geoTool" data-m="zin" aria-label="' +
  en('Zoom in', 'Zoom avant') +
  '">' +
  geoSvg('zin', 19) +
  '</button>' +
  '<button type="button" class="geoTool" data-m="home" aria-label="' +
  en('Standard view', 'Vue standard') +
  '">' +
  geoSvg('home', 19) +
  '</button>' +
  '<span class="geoSwatches" role="group" aria-label="' +
  en('Curve colour', 'Couleur de la courbe') +
  '">' +
  geoSwatches
    .map(
      c =>
        '<button type="button" class="geoSw' +
        (c === geoFnColor ? ' chosen' : '') +
        '" data-m="col:' +
        c +
        '" style="--c:' +
        c +
        '" title="' +
        en('Curve colour', 'Couleur de la courbe') +
        '" aria-label="' +
        en('Curve colour', 'Couleur de la courbe') +
        '"></button>'
    )
    .join('') +
  '</span>' +
  '<button type="button" class="geoTool" data-m="open" aria-label="' +
  en('Open in the grapher', 'Ouvrir dans le grapheur') +
  '" title="' +
  en('Open in the grapher', 'Ouvrir dans le grapheur') +
  '">' +
  geoSvg('open', 19) +
  '</button></div><small id="texInteg" hidden></small></div>'
// What the formula plots: an integral (curve and area), or a function of x.
function texPlot(src) {
  const I = texIntegral(src)
  if (I) return { src: I.f, integ: I, name: /^\s*([A-Za-z]\w*)\s*=/.exec(String(src))?.[1] || null }
  return plotTry(src)?.usesX ? { src: plotTidy(plotText(src)) } : null
}
// An integral shows its interval: the view fits [a, b] and the curve over it.
function texFit(I) {
  const r = texCtl.canvas.getBoundingClientRect(),
    W = r.width || 600,
    H = r.height || 400,
    F = plotTry(texScene.objs[0].src)?.f
  if (!F) return
  const lo = Math.min(I.a, I.b),
    hi = Math.max(I.a, I.b),
    span = Math.max(hi - lo, 1e-3)
  let ymin = 0,
    ymax = 0
  for (let i = 0; i <= 120; i++) {
    const y = F(lo + (span * i) / 120)
    if (Number.isFinite(y)) {
      ymin = Math.min(ymin, y)
      ymax = Math.max(ymax, y)
    }
  }
  const x0 = lo - span * 0.3,
    x1 = hi + span * 0.3,
    ys = Math.max(ymax - ymin, span * 0.2, 1e-3) * 1.35,
    ux = W / (x1 - x0)
  const unit = Math.max(Math.min(ux, H / ys), ux / 12)
  texScene.view = {
    cx: geoClean((x0 + x1) / 2),
    cy: geoClean(clamp((ymin + ymax) / 2, ymin, ymax)),
    unit: geoClean(unit)
  }
}
function texGraphRefresh(src) {
  const box = $('#texGraph')
  if (!box) return
  const plot = texPlot(src)
  box.hidden = !plot
  if (!plot) return
  if (!texCtl || !box.contains(texCtl.canvas)) {
    texCtl?.destroy()
    texTool = 'move'
    texScene = {
      view: { cx: 0, cy: 0, unit: 0 },
      grid: true,
      objs: [{ kind: 'fn', name: 'f', src: '', color: geoFnColor }]
    }
    const canvas = box.querySelector('canvas')
    texCtl = geoMount(canvas, texScene, {
      tool: () => texTool,
      add: spec => {
        spec.name = geoName('pt', texScene.objs)
        spec.color = spec.on ? texScene.objs[0].color : geoPoints
        spec.lab = 'c'
        texScene.objs.push(spec)
        return spec
      },
      click: g => {
        if (texTool === 'point') {
          texScene.objs = texScene.objs.filter(o => o !== g)
          texCtl.draw()
        }
      }
    })
    texCtl.canvas = canvas
    modal.addEventListener('close', geoCleanup, { once: true })
    box.querySelector('.geoMiniBar').onclick = e => {
      const m = e.target.closest('[data-m]')?.dataset.m
      if (!m) return
      if (m === 'point') {
        texTool = texTool === 'point' ? 'move' : 'point'
        e.target.closest('[data-m]').classList.toggle('chosen', texTool === 'point')
      }
      if (m === 'zin') texCtl.zoom(1.25)
      if (m === 'zout') texCtl.zoom(0.8)
      if (m === 'home') {
        const [W] = texCtl.size()
        texScene.view = { cx: 0, cy: 0, unit: W / 11 }
        texScene.fit = null
        texCtl.draw()
      }
      if (m === 'open') texToGrapher()
      if (m.startsWith('col:')) {
        const c = m.slice(4)
        geoFnColor = c
        writeLocal(rootKey + 'fnColor', c)
        for (const o of texScene.objs) if (o.kind === 'fn' || o.on) o.color = c
        box.querySelectorAll('.geoSw').forEach(el => el.classList.toggle('chosen', el.dataset.m === m))
        texCtl.draw()
      }
    }
  }
  texScene.objs[0].src = plot.src
  texScene.objs = texScene.objs.filter(o => o.kind !== 'integ')
  const note = box.querySelector('#texInteg')
  if (plot.integ) {
    const I = plot.integ
    texScene.objs.splice(1, 0, {
      kind: 'integ',
      name: plot.name && plot.name !== 'f' ? plot.name : null,
      f: 'f',
      a: I.a,
      b: I.b
    })
    const key = plot.src + '|' + I.a + '|' + I.b
    if (texScene.fit !== key) {
      texScene.fit = key
      texFit(I)
    }
    const v = geoIntegral(plotTry(plot.src).f, I.a, I.b)
    note.textContent =
      en('Integral from ', 'Intégrale de ') +
      geoNum(I.a, 4) +
      en(' to ', ' à ') +
      geoNum(I.b, 4) +
      (Number.isFinite(v)
        ? ' ≈ ' +
          geoNum(v, 4) +
          en(
            ' · signed area: parts below the x-axis count as negative.',
            ' · aire algébrique : les parties sous l’axe des abscisses comptent en négatif.'
          )
        : en(': not defined on this interval.', ' : non définie sur cet intervalle.'))
    note.hidden = false
  } else note.hidden = true
  texCtl.draw()
}
function texGraphPlace() {
  if (!texScene || !plotTry(texScene.objs[0].src)?.usesX)
    return toast(en('This is not a function of x.', 'Ce n’est pas une fonction de x.'))
  const [W, H] = texCtl.size(),
    item = geoItem(texScene, W, H)
  modal.close()
  if (placing) dropPlacing()
  startPlacing(item, true)
}
// Copy the function, its area and its points into the grapher, with free names there.
function texToGrapher() {
  if (!texScene) return
  const [fn, ...rest] = texScene.objs
  try {
    const f = geoPut({
      kind: 'fn',
      name: geoState.objs.some(g => g.name === 'f') ? null : 'f',
      src: fn.src,
      color: fn.color
    })
    for (const m of rest) {
      const g = { ...m, name: null, lab: undefined }
      if (g.on) g.on = f.name
      if (g.kind === 'integ') g.f = f.name
      geoPut(g)
    }
  } catch (x) {
    return toast(x.message)
  }
  geoState.view = { ...texScene.view }
  geoSave()
  geoOpen()
}

// ——— Calculator, in a tab of the grapher ———
// Same expressions as the grapher (its sliders and functions included: f(2), a^2), with ans for the last result,
// degrees on demand (sin, cos, tan take degrees; asin… give them) and 30° anywhere. History kept on this device.
const calcKey_ = rootKey + 'calc'
let calcLog = readLocal(calcKey_, []),
  calcDeg = readLocal(rootKey + 'calcDeg', false) === true
if (!Array.isArray(calcLog)) calcLog = []
const calcKeys = [
  '7',
  '8',
  '9',
  '÷',
  '⌫',
  '4',
  '5',
  '6',
  '×',
  '(',
  '1',
  '2',
  '3',
  '−',
  ')',
  '0',
  ',',
  '^',
  '+',
  '=',
  '√',
  'π',
  'sin',
  'cos',
  'tan',
  'ln',
  'exp',
  'e',
  'ans',
  'C'
]
function calcHtml() {
  return (
    '<div class="geoPane geoCalc" data-pane="calc" hidden><div class="calcHead"><b>' +
    en('History', 'Historique') +
    '</b><button type="button" class="calcMode" data-g="calc:deg">' +
    (calcDeg ? 'DEG' : 'RAD') +
    '</button><button type="button" class="geoTool small" data-g="calc:clear" aria-label="' +
    en('Clear the history', 'Effacer l’historique') +
    '" title="' +
    en('Clear the history', 'Effacer l’historique') +
    '">' +
    geoSvg('trash', 19) +
    '</button></div><div class="calcLog" id="calcLog"></div>' +
    '<div class="calcIn"><input id="calcInput" autocomplete="off" spellcheck="false" maxlength="240" placeholder="' +
    en('2^10, sqrt(2), cos(60°), f(3)…', '2^10, √2, cos(60°), f(3)…') +
    '"><small id="calcErr" role="status"></small></div>' +
    '<div class="calcKeys">' +
    calcKeys
      .map(
        k =>
          '<button type="button" data-g="calc:key:' +
          esc(k) +
          '"' +
          (k === '=' ? ' class="eq"' : '') +
          '>' +
          esc(k === 'ans' ? 'Ans' : k) +
          '</button>'
      )
      .join('') +
    '</div></div>'
  )
}
function calcMount() {
  const input = $('#calcInput')
  if (!input) return
  calcLogUi()
  let back = calcLog.length
  input.onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault()
      calcRun()
    } else if (e.key === 'ArrowUp' && calcLog.length) {
      e.preventDefault()
      back = Math.max(0, back - 1)
      input.value = calcLog[back].e
    } else if (e.key === 'ArrowDown' && calcLog.length) {
      e.preventDefault()
      back = Math.min(calcLog.length, back + 1)
      input.value = calcLog[back]?.e || ''
    }
  }
  input.oninput = () => ($('#calcErr').textContent = '')
  $('#calcLog').onclick = e => {
    const row = e.target.closest('[data-i]')
    if (!row) return
    const r = calcLog[+row.dataset.i]
    input.setRangeText(
      e.target.closest('.calcV') ? calcPlain(r.v) : r.e,
      input.selectionStart,
      input.selectionEnd,
      'end'
    )
    input.focus()
  }
}
function calcKey(arg) {
  const input = $('#calcInput')
  if (!input) return
  const [op, k] = arg.split(/:(.*)/s)
  if (op === 'deg') {
    calcDeg = !calcDeg
    writeLocal(rootKey + 'calcDeg', calcDeg)
    modal.querySelector('.calcMode').textContent = calcDeg ? 'DEG' : 'RAD'
    return input.focus()
  }
  if (op === 'clear') {
    calcLog = []
    writeLocal(calcKey_, calcLog)
    calcLogUi()
    return input.focus()
  }
  if (k === '=') return calcRun()
  if (k === 'C') input.value = ''
  else if (k === '⌫') {
    const a = input.selectionStart,
      b = input.selectionEnd
    input.setRangeText('', a === b ? Math.max(0, a - 1) : a, b, 'end')
  } else
    input.setRangeText(
      ['sin', 'cos', 'tan', 'ln', 'exp', '√'].includes(k) ? k + '(' : k,
      input.selectionStart,
      input.selectionEnd,
      'end'
    )
  $('#calcErr').textContent = ''
  input.focus()
}
// The typed expression in the grapher's syntax: × ÷ − √ π, decimal commas, 30°, ans, and degrees for the trigonometry.
function calcSource(src) {
  let s = String(src)
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
    .replace(/(\d),(\d)/g, '$1.$2')
  s = s.replace(/(\d+(?:\.\d+)?)\s*°/g, '($1*pi/180)').replace(/\bans\b/gi, () => '(' + (calcLog.at(-1)?.v ?? 0) + ')')
  if (!calcDeg) return s
  let out = '',
    depth = 0
  const close = []
  for (let i = 0; i < s.length; i++) {
    const m = /^(a(?:rc)?)?(sin|cos|tan)\s*\(/.exec(s.slice(i))
    if (m && !/[a-z]/i.test(s[i - 1] || '')) {
      if (m[1]) {
        out += '(180/pi)*' + m[0]
        close.push(++depth * -1)
      } else {
        out += m[0] + '(pi/180)*('
        close.push(++depth)
      }
      i += m[0].length - 1
      continue
    }
    const ch = s[i]
    if (ch === '(') {
      depth++
      out += ch
      continue
    }
    if (ch === ')') {
      if (close.at(-1) === depth) {
        close.pop()
        out += '))'
      } else if (close.at(-1) === -depth) {
        close.pop()
        out += ')'
      } else out += ch
      depth--
      continue
    }
    out += ch
  }
  return out
}
function calcRun() {
  const input = $('#calcInput'),
    err = $('#calcErr'),
    src = input.value.trim()
  if (!src) return
  try {
    geoResolve(geoState.objs)
    const r = plotCompile(calcSource(src), geoScopeNow())
    if (r.usesX)
      throw Error(
        en(
          'This is a function of x: type it in Algebra, as f(x) = …',
          'C’est une fonction de x : écris-la dans Algèbre, comme f(x) = …'
        )
      )
    const v = r.f(0)
    if (!Number.isFinite(v)) throw Error(en('Not defined.', 'Non défini.'))
    calcLog.push({ e: src, v })
    if (calcLog.length > 60) calcLog = calcLog.slice(-60)
    writeLocal(calcKey_, calcLog)
    input.value = ''
    err.textContent = ''
    calcLogUi()
  } catch (x) {
    err.textContent = x.message
  }
}
// A result with 10 significant digits, and as a fraction when it is one with a small denominator.
const calcPlain = v => String(+v.toPrecision(10))
function calcShow(v) {
  const a = Math.abs(v),
    s =
      a !== 0 && (a >= 1e12 || a < 1e-6)
        ? v.toExponential(6).replace(/e\+?(-?)(\d+)/, (m, n, d) => ' × 10^' + n + d)
        : calcPlain(v)
  let out = fr ? s.replace('.', ',') : s
  if (!Number.isInteger(v) && a < 1e9 && s.replace(/^-?\d*\.?/, '').length > 5)
    for (let d = 2; d <= 1000; d++) {
      const n = Math.round(v * d)
      if (Math.abs(n / d - v) < 1e-11 * Math.max(1, a)) {
        out = (n < 0 ? '−' : '') + Math.abs(n) + '/' + d + ' ≈ ' + out
        break
      }
    }
  return out.replace('-', '−')
}
function calcLogUi() {
  const log = $('#calcLog')
  if (!log) return
  log.innerHTML = calcLog.length
    ? calcLog
        .map(
          (r, i) =>
            '<div class="calcRow" data-i="' +
            i +
            '"><span class="calcE">' +
            esc(r.e) +
            '</span><b class="calcV">= ' +
            esc(calcShow(r.v)) +
            '</b></div>'
        )
        .join('')
    : '<p class="muted">' +
      en(
        'Type a calculation below, then Enter. A click on a line or a result puts it back in the input.',
        'Tape un calcul ci-dessous, puis Entrée. Un clic sur une ligne ou un résultat le remet dans la saisie.'
      ) +
      '</p>'
  log.scrollTop = log.scrollHeight
}
