// Grapher window (geo.js holds the state, the view and the commands): tools, algebra list, object menu,
// course models, in-window questions, capture to the board, and merge or split of the graphs on the board.

// ——— The grapher window ———
const geoArt = {
  move: '<path d="M6 3.5 18 13l-5.6.9 3.3 6.3-2.3 1.2-3.3-6.4L6 18.6z" fill="currentColor" stroke="none"/>',
  point:
    '<circle cx="9" cy="15" r="3.4" fill="#e8590c" stroke="none"/><path d="M14.5 10 17 3.5l2.5 6.5M15.4 7.9h3.2" stroke-width="1.5"/>',
  segment:
    '<path d="M5 18 19 6" stroke-width="1.8"/><circle cx="5" cy="18" r="2.6" fill="#e8590c" stroke="none"/><circle cx="19" cy="6" r="2.6" fill="#e8590c" stroke="none"/>',
  line: '<path d="M1.5 21.5 22.5 2.5" stroke-width="1.8"/><circle cx="7.5" cy="16" r="2.4" fill="#e8590c" stroke="none"/><circle cx="16.5" cy="8" r="2.4" fill="#e8590c" stroke="none"/>',
  vector:
    '<path d="M5 19 18 6" stroke-width="1.8"/><path d="M11 5.2h7.8V13" stroke-width="1.8"/><circle cx="5" cy="19" r="2.5" fill="#e8590c" stroke="none"/>',
  circle:
    '<circle cx="12" cy="12" r="8.5" stroke-width="1.8"/><circle cx="12" cy="12" r="2.2" fill="#e8590c" stroke="none"/><circle cx="18" cy="6" r="2.2" fill="#e8590c" stroke="none"/>',
  polygon:
    '<path d="M4.5 18.5 8.5 5l11 4.5-3.5 10Z" fill="#8e44ad33" stroke="#8e44ad" stroke-width="1.6"/><circle cx="4.5" cy="18.5" r="2" fill="#e8590c" stroke="none"/><circle cx="8.5" cy="5" r="2" fill="#e8590c" stroke="none"/><circle cx="19.5" cy="9.5" r="2" fill="#e8590c" stroke="none"/><circle cx="16" cy="19.5" r="2" fill="#e8590c" stroke="none"/>',
  tangent:
    '<path d="M3 19C7 6 13 4 21 11" stroke-width="1.7"/><path d="M1.8 13.4 21.5 4.2" stroke="#e67e22" stroke-width="1.7"/><circle cx="9.6" cy="9.8" r="2.3" fill="#e8590c" stroke="none"/>',
  special:
    '<path d="M2 6c3 13 6 15 9 9s5-9 11-3" stroke-width="1.7"/><path d="M2 15.5h20" stroke-width="1" opacity=".45"/><circle cx="5.6" cy="15.5" r="2.1" fill="#e8590c" stroke="none"/><circle cx="16.3" cy="10" r="2.1" fill="#e67e22" stroke="none"/>',
  slider:
    '<path d="M3 12h18" stroke-width="2"/><circle cx="14.5" cy="12" r="3.8" fill="#6557d2" stroke="none"/><path d="M3 7.5h3M18 7.5h3" stroke-width="1.4" opacity=".6"/>',
  zin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6M10.5 7.5v6"/>',
  zout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6"/>',
  home: '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  grid: '<path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" stroke-width="1.4"/>',
  camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  open: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="2.6"/>',
  models:
    '<path d="M3.5 20.5V9.5l7.5 11Z" fill="#ef771b33" stroke="#e8590c" stroke-width="1.7"/><path d="M3.5 17h3.3v3.5" stroke-width="1.3"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1" stroke-width="1.7"/><circle cx="16.8" cy="17" r="3.6" stroke-width="1.7"/>'
}
const geoSvg = (name, size = 22) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  geoArt[name] +
  '</svg>'
const geoToolNames = () => ({
  move: en('Move', 'Déplacer'),
  point: en('Point (on a curve when near it)', 'Point (sur une courbe si proche)'),
  segment: en('Segment', 'Segment'),
  line: en('Line through two points', 'Droite passant par deux points'),
  vector: en('Vector', 'Vecteur'),
  circle: en('Circle with centre through point', 'Cercle (centre, point)'),
  polygon: en('Polygon', 'Polygone'),
  tangent: en('Tangent to a curve', 'Tangente à une courbe'),
  special: en('Roots and extrema of a curve', 'Racines et extremums d’une courbe')
})
function geoHintText() {
  if (geoTool === 'polygon' && Array.isArray(geoPending))
    return (
      en('Vertices: ', 'Sommets : ') +
      geoPending.join(', ') +
      en(' · click the first point to close', ' · clique le premier point pour fermer')
    )
  if (geoPending)
    return geoTool === 'circle'
      ? en('Now click a point of the circle.', 'Clique maintenant un point du cercle.')
      : en('Now click the second point.', 'Clique maintenant le second point.')
  return {
    move: en(
      'Drag a point · long press: colour, thickness, line · long press on an axis stretches it · right click erases · middle click or background moves · wheel zooms',
      'Glisse un point · appui long : couleur, épaisseur, trait · appui long sur un axe pour l’étirer · clic droit gomme · clic molette ou fond pour déplacer · molette pour zoomer'
    ),
    point: en(
      'Click to place a point; near a curve, it stays on it.',
      'Clique pour placer un point ; près d’une courbe, il reste dessus.'
    ),
    segment: en('Click two points or two places.', 'Clique deux points ou deux endroits.'),
    line: en('Click two points or two places.', 'Clique deux points ou deux endroits.'),
    vector: en('Click the origin, then the end.', 'Clique l’origine, puis l’extrémité.'),
    circle: en('Click the centre, then a point of the circle.', 'Clique le centre, puis un point du cercle.'),
    polygon: en('Click the vertices, then the first one again.', 'Clique les sommets, puis à nouveau le premier.'),
    tangent: en(
      'Click a curve where the tangent touches it; drag the point afterwards.',
      'Clique une courbe à l’endroit de la tangente ; déplace ensuite le point.'
    ),
    special: en(
      'Click a curve: its roots and extrema in view are marked.',
      'Clique une courbe : ses racines et extremums visibles sont marqués.'
    )
  }[geoTool]
}
const geoHelp = () =>
  en(
    "f(x) = x^2 · a = 2 (slider, then f(x) = a x^2) · A = (1, 2) · Segment(A, B) · Line(A, B) · Vector(A, B) · Circle(A, 2) · Polygon(A, B, C) · Midpoint(A, B) · Point(f, 1) · Derivative(f) or f'(x) · Tangent(2, f) · Integral(f, 0, 3) or \\int_0^3 x^2 dx · Root(f) · Extremum(f) · Intersect(f, g) · Function(x^2, 0, 3) · Slider(-5, 5) · Angle(A, O, B) · LeftSum(f, 0, 4, n), RightSum, UpperSum, LowerSum · A = (a, f(a)) follows the sliders · LaTeX works too.",
    "f(x) = x^2 · a = 2 (curseur, puis f(x) = a x^2) · A = (1 ; 2) · Segment(A, B) · Droite(A, B) · Vecteur(A, B) · Cercle(A ; 2) · Polygone(A, B, C) · Milieu(A, B) · Point(f ; 1) · Dérivée(f) ou f'(x) · Tangente(2 ; f) · Intégrale(f ; 0 ; 3) ou \\int_0^3 x^2 dx · Racine(f) · Extremum(f) · Intersection(f ; g) · Fonction(x^2 ; 0 ; 3) · Curseur(-5 ; 5) · Angle(A ; O ; B) · SommeGauche(f ; 0 ; 4 ; n), SommeDroite, SommeSup, SommeInf · A = (a ; f(a)) suit les curseurs · Le LaTeX marche aussi."
  )
function geoOpen() {
  hidePop()
  closeTools()
  geoCleanup()
  geoPending = null
  const tools = Object.entries(geoToolNames())
    .map(
      ([id, label]) =>
        '<button type="button" class="geoTool" data-g="tool:' +
        id +
        '" aria-label="' +
        esc(label) +
        '" title="' +
        esc(label) +
        '">' +
        geoSvg(id, 31) +
        '</button>'
    )
    .join('')
  const act = (g, art, label, cls = '') =>
    '<button type="button" class="geoTool ' +
    cls +
    '" data-g="' +
    g +
    '" aria-label="' +
    esc(label) +
    '" title="' +
    esc(label) +
    '">' +
    geoSvg(art, cls === 'small' ? 21 : 29) +
    '</button>'
  modal.innerHTML =
    '<div class="geoShell"><div class="geoTop"><div class="geoTools">' +
    tools +
    act('slider', 'slider', en('New slider (animatable number)', 'Nouveau curseur (nombre animable)')) +
    '<i></i>' +
    act('zin', 'zin', en('Zoom in', 'Zoom avant')) +
    act('zout', 'zout', en('Zoom out', 'Zoom arrière')) +
    act('home', 'home', en('Standard view', 'Vue standard')) +
    act('grid', 'grid', en('Show or hide the grid', 'Afficher ou masquer la grille'), geoState.grid ? 'on' : '') +
    '<i></i><button type="button" class="geoModelsBtn" data-g="models" aria-expanded="false">' +
    geoSvg('models', 22) +
    en('Models', 'Modèles') +
    '</button></div>' +
    '<div class="geoActs"><button type="button" class="primary geoCapture" data-g="capture">' +
    geoSvg('camera', 19) +
    en('Capture to the board', 'Capturer vers le tableau') +
    '</button>' +
    btn('close', 'close', en('Close', 'Fermer')) +
    '</div></div>' +
    '<div class="geoMain"><aside class="geoAlg"><div class="geoTabs" role="tablist"><button type="button" role="tab" data-g="pane:alg" class="chosen">' +
    en('Algebra', 'Algèbre') +
    '</button><button type="button" role="tab" data-g="pane:calc">' +
    en('Calculator', 'Calculatrice') +
    '</button></div><div class="geoPane" data-pane="alg"><div class="geoInput"><div class="geoInRow"><input id="geoInput" autocomplete="off" spellcheck="false" maxlength="240" placeholder="' +
    en('Input: f(x) = x^2, a = 2, A = (1, 2)…', 'Saisie : f(x) = x^2, a = 2, A = (1 ; 2)…') +
    '">' +
    btn('geoInk', 'pen', en('Write by hand', 'Écrire à la main'), 'i geoInkBtn', '', '', 18) +
    '</div><small id="geoErr" role="status"></small>' +
    '<details class="geoHelp"><summary>' +
    en('Commands', 'Commandes') +
    '</summary><small>' +
    esc(geoHelp()) +
    '</small></details></div>' +
    '<div class="geoHead"><b>' +
    en('Objects', 'Objets') +
    '</b>' +
    act('clear', 'trash', en('Delete everything', 'Tout effacer'), 'small') +
    '</div><div class="geoList" id="geoList"></div></div>' +
    calcHtml() +
    '</aside>' +
    '<div class="geoView"><canvas id="geoCanvas" tabindex="0" aria-label="' +
    en('Graphics view', 'Vue graphique') +
    '"></canvas><small id="geoHint"></small></div></div></div>'
  geoMenuAt = null
  geoNote = null
  if (!modal.open) modal.showModal()
  onModalClose(geoCleanup)
  geoCtl = geoMount($('#geoCanvas'), geoState, {
    tool: () => geoTool,
    keepHl: true,
    add: spec => geoPut(spec),
    pick: geoPick,
    special: geoSpecial,
    erase: g => {
      geoState.objs = geoState.objs.filter(o => o !== g)
      geoPrune()
      geoSave()
      geoList()
      if (geoMenuAt?.name === g.name) geoMenu(null)
    },
    menu: geoMenu,
    click: g => {
      geoCtl.highlight(g.name)
      modal.querySelector('.geoRow[data-n="' + CSS.escape(g.name) + '"] input')?.scrollIntoView({ block: 'nearest' })
    },
    changed: final => {
      geoList(!final)
      if (final) geoSave()
    }
  })
  geoList()
  geoToolUi()
  const shell = modal.querySelector('.geoShell'),
    input = $('#geoInput'),
    err = $('#geoErr')
  shell.onkeydown = e => {
    if (e.key === 'Escape' && geoAskFn) {
      e.preventDefault()
      e.stopPropagation()
      geoAsk(null)
      return
    }
    if (e.key === 'Escape' && (geoMenuAt || !$('#geoModels')?.hidden)) {
      e.preventDefault()
      e.stopPropagation()
      geoMenu(null)
      geoModels(false)
      return
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && !e.target.matches('input') && geoCtl.hl) {
      e.preventDefault()
      geoAction('del:' + geoCtl.hl)
      geoCtl.highlight(null)
    }
  }
  shell.onclick = e => {
    const el = e.target.closest('[data-g]')
    if (el) geoAction(el.dataset.g)
  }
  // Enter adds what was typed; a reading of the handwriting pad comes the same way (its LaTeX as a fallback).
  const submit = (...texts) => {
    let error
    for (const t of texts)
      try {
        geoPutAll(geoParse(t))
        input.value = ''
        err.textContent = ''
        geoList()
        geoCtl.draw()
        geoAnimate()
        return true
      } catch (x) {
        error ??= x
      }
    input.value = texts[0]
    err.textContent = error.message
    return false
  }
  input.onkeydown = e => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    submit(input.value)
  }
  // With the pen, a tap on the input opens the handwriting pad instead of the keyboard; the pen button opens it too.
  const writePad = () =>
    inkPad({ host: shell, anchor: input, math: true, pick: (text, tex) => submit(geoInkText(tex), tex) })
  input.onpointerdown = e => {
    if (e.pointerType !== 'pen') return
    e.preventDefault()
    writePad()
  }
  shell.querySelector('[data-a=geoInk]').onclick = e => {
    e.stopPropagation()
    inkPadNow?.isConnected ? inkPadClose() : writePad()
  }
  input.oninput = () => (err.textContent = '')
  const list = $('#geoList'),
    rowObj = el => geoState.objs.find(g => g.name === el.closest('.geoRow')?.dataset.n)
  list.onchange = e => {
    const self = rowObj(e.target)
    if (!self) return
    if (e.target.matches('.geoDef')) {
      try {
        geoPutAll(geoParse(e.target.value), self)
        err.textContent = ''
        geoList()
        geoCtl.draw()
      } catch (x) {
        err.textContent = x.message
        e.target.value = geoDefinition(self)
      }
    } else if (e.target.matches('[data-lim]')) {
      const v = Number(String(e.target.value).replace(',', '.')),
        key = e.target.dataset.lim
      const next = { ...self, [key]: v }
      if (Number.isFinite(v) && next.max > next.min) {
        self[key] = v
        self.v = clamp(self.v, self.min, self.max)
        self.step = niceStep((self.max - self.min) / 100)
      }
      geoList()
      geoCtl.draw()
      geoSave()
    } else if (e.target.matches('.geoRange')) geoSave()
  }
  list.oninput = e => {
    if (!e.target.matches('.geoRange')) return
    const g = rowObj(e.target)
    if (!g) return
    g.v = geoClean(+e.target.value)
    geoCtl.draw()
    geoList(true)
  }
  list.onkeydown = e => {
    if (e.key === 'Enter' && e.target.matches('.geoDef,[data-lim]')) {
      e.preventDefault()
      e.target.blur()
    }
  }
  list.onfocusin = e => {
    const row = e.target.closest('.geoRow')
    if (row) geoCtl.highlight(row.dataset.n)
  }
  calcMount()
  input.focus()
}
const geoColorOf = g => (g.kind === 'integ' ? geoState.objs.find(o => o.name === g.f)?.color || blue : g.color || ink)
function geoList(valuesOnly) {
  const list = $('#geoList')
  if (!list) return
  const res = geoResolve(geoState.objs)
  if (valuesOnly) {
    for (const row of list.querySelectorAll('.geoRow')) {
      const g = geoState.objs.find(o => o.name === row.dataset.n)
      if (!g) continue
      const field = row.querySelector('.geoDef')
      if (document.activeElement !== field) field.value = geoDefinition(g)
      row.querySelector('.geoVal').textContent = geoValue(g, res)
      const range = row.querySelector('.geoRange')
      if (range && document.activeElement !== range) range.value = g.v
    }
    return
  }
  const n = esc
  list.innerHTML = geoState.objs.length
    ? geoState.objs
        .map(g => {
          const slide =
            g.kind === 'num'
              ? '<div class="geoSlide"><button type="button" class="geoTool small geoPlay' +
                (g.anim ? ' chosen' : '') +
                '" data-g="anim:' +
                n(g.name) +
                '" aria-label="' +
                (g.anim ? 'Pause' : en('Animate', 'Animer')) +
                '" title="' +
                (g.anim ? 'Pause' : en('Animate', 'Animer')) +
                '">' +
                geoSvg(g.anim ? 'pause' : 'play', 15) +
                '</button><input class="geoLim" data-lim="min" inputmode="decimal" value="' +
                n(geoNum(g.min, 4)) +
                '" aria-label="min"><input type="range" class="geoRange" min="' +
                g.min +
                '" max="' +
                g.max +
                '" step="' +
                g.step +
                '" value="' +
                g.v +
                '" aria-label="' +
                n(g.name) +
                '"><input class="geoLim" data-lim="max" inputmode="decimal" value="' +
                n(geoNum(g.max, 4)) +
                '" aria-label="max"></div>'
              : ''
          const pal =
            geoPalOpen === g.name
              ? '<div class="geoPal">' +
                (g.kind === 'integ'
                  ? ''
                  : geoSwatches
                      .map(
                        c =>
                          '<button type="button" class="geoSw' +
                          (c === g.color ? ' chosen' : '') +
                          '" data-g="col:' +
                          n(g.name) +
                          ':' +
                          c +
                          '" style="--c:' +
                          c +
                          '" aria-label="' +
                          en('Colour', 'Couleur') +
                          '"></button>'
                      )
                      .join('')) +
                '<button type="button" class="geoEye" data-g="vis:' +
                n(g.name) +
                '">' +
                (g.hidden ? en('Show', 'Afficher') : en('Hide', 'Masquer')) +
                '</button></div>'
              : ''
          return (
            '<div class="geoRow' +
            (g.hidden ? ' off' : '') +
            '" data-n="' +
            n(g.name) +
            '"><button type="button" class="geoDot" data-g="pal:' +
            n(g.name) +
            '" style="--c:' +
            n(geoColorOf(g)) +
            '" aria-label="' +
            en('Colour, show or hide', 'Couleur, afficher ou masquer') +
            '" title="' +
            en('Colour, show or hide', 'Couleur, afficher ou masquer') +
            '"></button><div class="geoText"><input class="geoDef" value="' +
            n(geoDefinition(g)) +
            '" spellcheck="false" autocomplete="off" maxlength="240">' +
            slide +
            '<small class="geoVal">' +
            n(geoValue(g, res)) +
            '</small>' +
            pal +
            '</div><button type="button" class="geoDel" data-g="del:' +
            n(g.name) +
            '" aria-label="' +
            en('Delete', 'Supprimer') +
            '">' +
            icon('close', 15) +
            '</button></div>'
          )
        })
        .join('')
    : '<p class="muted geoEmpty">' +
      en(
        'Type a function above (f(x) = x^2) or click the graph with the Point tool.',
        'Écris une fonction ci-dessus (f(x) = x^2) ou clique le graphique avec l’outil Point.'
      ) +
      '</p>'
}
function geoToolUi() {
  modal
    .querySelectorAll('[data-g^="tool:"]')
    .forEach(b => b.classList.toggle('chosen', b.dataset.g === 'tool:' + geoTool))
  const hint = $('#geoHint')
  if (hint) hint.textContent = geoHintText()
}
function geoPick(g) {
  if (geoTool === 'polygon') {
    const list = Array.isArray(geoPending) ? geoPending : []
    if (list.length >= 3 && g.name === list[0]) {
      try {
        geoPut({ kind: 'poly', v: list })
      } catch (x) {
        $('#geoErr').textContent = x.message
      }
      geoPending = null
      geoCtl.highlight(null)
    } else {
      if (!list.includes(g.name)) list.push(g.name)
      geoPending = list
      geoCtl.highlight(g.name)
    }
    geoList()
    geoToolUi()
    return
  }
  if (!geoPending || geoPending === g.name) {
    geoPending = g.name
    geoCtl.highlight(g.name)
    geoList()
    geoToolUi()
    return
  }
  const kind = { segment: 'seg', line: 'line', vector: 'vec', circle: 'circ' }[geoTool]
  try {
    geoPut(kind === 'circ' ? { kind, c: geoPending, p: g.name } : { kind, a: geoPending, b: g.name })
  } catch (x) {
    $('#geoErr').textContent = x.message
  }
  geoPending = null
  geoCtl.highlight(null)
  geoList()
  geoToolUi()
}
// Tools that act on a curve: tangent at the clicked place, or the curve's roots and extrema.
function geoSpecial(tool, px, py) {
  const err = $('#geoErr')
  try {
    const hit = geoCtl.pointAt(px, py),
      curve = geoCtl.curveAt(px, py)
    if (tool === 'tangent') {
      if (hit?.on) {
        geoPut({ kind: 'tan', f: hit.on, p: hit.name })
      } else {
        if (!curve) throw Error(en('Click on a curve.', 'Clique sur une courbe.'))
        const P = geoPut(geoCtl.spot(px, py))
        geoPut({ kind: 'tan', f: curve.name, p: P.name })
      }
    } else {
      const f = hit?.on || curve?.name
      if (!f) throw Error(en('Click on a curve.', 'Clique sur une courbe.'))
      const found = []
      for (const calc of ['root', 'ext'])
        try {
          found.push(...geoFound(calc, f, null, null))
        } catch {}
      if (!found.length) throw Error(en('No root or extremum in view.', 'Aucune racine ni extremum visible.'))
      geoPutAll(found)
    }
    err.textContent = ''
  } catch (x) {
    err.textContent = x.message
  }
  geoList()
}
// Sliders with animation on go back and forth between min and max, about 5 s each way.
function geoAnimate(now) {
  if (geoAnimFrame && now == null) return
  geoAnimFrame = null
  if (!geoCtl || !modal.open) return
  const t = now ?? performance.now(),
    dt = Math.min(0.1, (t - (geoAnimLast || t)) / 1000)
  geoAnimLast = t
  let any = false
  for (const g of geoState.objs)
    if (g.kind === 'num' && g.anim) {
      any = true
      g.dir = g.dir === -1 ? -1 : 1
      let v = g.v + (g.dir * (g.max - g.min) * dt) / 5
      if (v >= g.max) {
        v = g.max
        g.dir = -1
      } else if (v <= g.min) {
        v = g.min
        g.dir = 1
      }
      g.v = geoClean(v)
    }
  if (!any) {
    geoAnimLast = 0
    geoSave()
    return
  }
  geoCtl.draw()
  geoList(true)
  geoAnimFrame = requestAnimationFrame(geoAnimate)
}
function geoAction(a) {
  const [op, arg] = a.split(/:(.*)/s)
  if (op === 'models') return geoModels()
  if (op === 'pane') {
    modal.querySelectorAll('.geoTabs [data-g]').forEach(b => b.classList.toggle('chosen', b.dataset.g === a))
    modal.querySelectorAll('.geoPane').forEach(p => (p.hidden = p.dataset.pane !== arg))
    return (arg === 'calc' ? $('#calcInput') : $('#geoInput'))?.focus()
  }
  if (op === 'calc') return calcKey(arg)
  if (op === 'model') {
    geoModels(false)
    return geoTemplate(arg)
  }
  if (op === 'note') {
    geoNote = null
    return geoNoteUi()
  }
  if (op === 'menu') return geoMenu(null)
  if (op === 'w' || op === 'dash' || op === 'lab') {
    const [name, v] = arg.split(':'),
      g = geoState.objs.find(o => o.name === name)
    if (!g) return
    if (op === 'w') {
      const base = g.w ?? (g.kind === 'fn' ? 2.6 : 2)
      g.w = clamp(Math.round((base + (v === '+' ? 0.8 : -0.8)) * 10) / 10, 0.6, 8)
    } else if (op === 'dash') {
      if (v === 'solid') delete g.dash
      else g.dash = v
    } else if (g.lab === 'none') delete g.lab
    else g.lab = 'none'
    geoSave()
    geoCtl.draw()
    return geoMenu(g)
  }
  if (op === 'tool') {
    geoTool = arg
    geoPending = null
    geoCtl.highlight(null)
    return geoToolUi()
  }
  if (op === 'zin') return geoCtl.zoom(1.25)
  if (op === 'zout') return geoCtl.zoom(0.8)
  if (op === 'home') {
    geoState.view = { cx: 0, cy: 0, unit: 46 }
    geoSave()
    return geoCtl.draw()
  }
  if (op === 'grid') {
    geoState.grid = !geoState.grid
    geoSave()
    modal.querySelector('[data-g=grid]').classList.toggle('on', geoState.grid)
    return geoCtl.draw()
  }
  if (op === 'ask') {
    const fn = geoAskFn
    geoAsk(null)
    if (arg === 'yes') fn?.()
    return
  }
  if (op === 'clear') {
    if (!geoState.objs.length) return
    if (arg !== 'yes')
      return geoAsk(
        en('Delete every object of the grapher?', 'Effacer tous les objets du grapheur ?'),
        en('Delete', 'Effacer'),
        () => geoAction('clear:yes')
      )
    geoState.objs = []
    geoNote = null
    geoNoteUi()
    geoMenu(null)
  }
  if (op === 'pal') {
    geoPalOpen = geoPalOpen === arg ? null : arg
    return geoList()
  }
  if (op === 'col') {
    const [name, col] = arg.split(':'),
      g = geoState.objs.find(o => o.name === name)
    if (g) {
      for (const p of geoState.objs)
        if ((p.on === name || (p.f === name && p.kind !== 'integ')) && p.color === g.color) p.color = col
      g.color = col
    }
  }
  if (op === 'vis') {
    const g = geoState.objs.find(o => o.name === arg)
    if (g) g.hidden = !g.hidden
  }
  if (op === 'del') {
    geoState.objs = geoState.objs.filter(o => o.name !== arg)
    geoPrune()
    if (geoMenuAt?.name === arg) geoMenu(null)
  }
  if (op === 'slider') {
    try {
      geoPut(geoSlider(null, 1))
    } catch (x) {
      $('#geoErr').textContent = x.message
    }
  }
  if (op === 'anim') {
    const g = geoState.objs.find(o => o.name === arg)
    if (g) {
      g.anim = !g.anim
      geoList()
      geoCtl.draw()
      if (g.anim) geoAnimate()
      else geoSave()
    }
    return
  }
  if (op === 'capture') return geoCapture()
  geoSave()
  geoList()
  geoCtl.draw()
  if (geoMenuAt && (op === 'col' || op === 'vis')) geoMenu(geoState.objs.find(o => o.name === geoMenuAt.name) || null)
}
// Options of an object held by a long press: colour, thickness (size of a point), line style, label, hide, delete.
let geoMenuAt = null,
  geoNote = null
function geoMenu(g, px, py) {
  const view = modal.querySelector('.geoView')
  if (!view) return
  view.querySelector('.geoMenu')?.remove()
  if (!g) {
    geoMenuAt = null
    return
  }
  if (px != null) geoMenuAt = { name: g.name, px, py }
  else if (geoMenuAt) geoMenuAt.name = g.name
  else return
  const n = esc(g.name),
    kind =
      {
        pt: en('Point', 'Point'),
        fn: en('Curve', 'Courbe'),
        seg: 'Segment',
        line: en('Line', 'Droite'),
        vec: en('Vector', 'Vecteur'),
        circ: en('Circle', 'Cercle'),
        poly: en('Polygon', 'Polygone'),
        xeq: en('Line', 'Droite'),
        tan: en('Tangent', 'Tangente'),
        integ: en('Area', 'Aire'),
        sum: en('Riemann sum', 'Somme de Riemann'),
        angle: 'Angle'
      }[g.kind] || ''
  const line = (d, sw) =>
    '<svg aria-hidden="true" width="24" height="20" viewBox="0 0 24 20"><path d="M3 10h18" stroke="currentColor" stroke-width="' +
    sw +
    '" stroke-linecap="' +
    (d === 'dot' ? 'round' : 'butt') +
    '"' +
    (d === 'dash' ? ' stroke-dasharray="5 3"' : d === 'dot' ? ' stroke-dasharray=".1 4.6"' : '') +
    '/></svg>'
  const b = (op, html, label, on) =>
    '<button type="button" class="geoMBtn' +
    (on ? ' chosen' : '') +
    '" data-g="' +
    op +
    '" aria-label="' +
    esc(label) +
    '" title="' +
    esc(label) +
    '">' +
    html +
    '</button>'
  const m = document.createElement('div')
  m.className = 'geoMenu'
  m.innerHTML =
    '<div class="geoMHead"><b>' +
    esc(kind) +
    ' ' +
    n +
    '</b>' +
    b('menu', icon('close', 15), en('Close', 'Fermer')) +
    '</div>' +
    (g.kind === 'integ'
      ? ''
      : '<div class="geoMRow">' +
        geoSwatches
          .map(
            c =>
              '<button type="button" class="geoSw' +
              (c === g.color ? ' chosen' : '') +
              '" data-g="col:' +
              n +
              ':' +
              c +
              '" style="--c:' +
              c +
              '" aria-label="' +
              en('Colour', 'Couleur') +
              '"></button>'
          )
          .join('') +
        '</div>') +
    (['integ', 'sum', 'angle'].includes(g.kind)
      ? ''
      : '<div class="geoMRow"><small>' +
        (g.kind === 'pt' ? en('Size', 'Taille') : en('Thickness', 'Épaisseur')) +
        '</small>' +
        b('w:' + n + ':-', line('solid', 1.3), en('Thinner', 'Plus fin')) +
        b('w:' + n + ':+', line('solid', 4.4), en('Thicker', 'Plus épais')) +
        '</div>') +
    (['pt', 'integ', 'sum', 'angle'].includes(g.kind)
      ? ''
      : '<div class="geoMRow"><small>' +
        en('Line', 'Trait') +
        '</small>' +
        [
          ['solid', en('Solid', 'Continu')],
          ['dash', en('Dashed', 'Tirets')],
          ['dot', en('Dotted', 'Pointillés')]
        ]
          .map(([d, t]) => b('dash:' + n + ':' + d, line(d, 2.4), t, (g.dash || 'solid') === d))
          .join('') +
        '</div>') +
    '<div class="geoMRow">' +
    (g.kind === 'pt' || g.kind === 'angle'
      ? b(
          'lab:' + n,
          '<span>' +
            (g.lab === 'none' ? en('Show name', 'Afficher le nom') : en('Hide name', 'Masquer le nom')) +
            '</span>',
          en('Name', 'Nom')
        )
      : '') +
    b(
      'vis:' + n,
      '<span>' + (g.hidden ? en('Show', 'Afficher') : en('Hide', 'Masquer')) + '</span>',
      en('Show or hide', 'Afficher ou masquer')
    ) +
    b('del:' + n, icon('trash', 16), en('Delete', 'Supprimer')) +
    '</div>'
  view.append(m)
  const W = view.clientWidth,
    H = view.clientHeight
  m.style.left = clamp(geoMenuAt.px + 14, 6, Math.max(6, W - m.offsetWidth - 6)) + 'px'
  m.style.top = clamp(geoMenuAt.py + 14, 6, Math.max(6, H - m.offsetHeight - 6)) + 'px'
}
// Models: ready-made figures for notions of the course, each with a short explanation shown on the graph.
// Each is a list of commands of the input line (and optional properties), so it stays editable like any figure.
const geoTemplates = () => {
  const sq = en('square_', 'carre_'),
    hide = { lab: 'none' },
    o = geoCurve,
    fix = { fix: true }
  const col = en('Middle school', 'Collège'),
    sec = en('Grade 10', 'Seconde'),
    pre = en('Grade 11', 'Première'),
    ter = en('Grade 12', 'Terminale')
  return [
    {
      id: 'pyth',
      level: col,
      title: en('Pythagorean theorem: the squares', 'Théorème de Pythagore : les carrés'),
      view: { cx: 4.6, cy: 1, unit: 36 },
      note: en(
        'In the triangle ABC, right-angled at C, the square on the hypotenuse has the area of the two other squares together: c² = a² + b². Drag B or A, or move the sliders: the areas listed in Algebra stay equal.',
        'Dans le triangle ABC rectangle en C, le carré construit sur l’hypoténuse a pour aire la somme des aires des deux autres : c² = a² + b². Déplace B ou A, ou les curseurs : les aires de la liste Algèbre restent égales.'
      ),
      objs: [
        ['a = Curseur(1 ; 6)', { v: 4, step: 0.1 }],
        ['b = Curseur(1 ; 6)', { v: 3, step: 0.1 }],
        ['C = (0 ; 0)', fix],
        ['B = (a ; 0)'],
        ['A = (0 ; b)'],
        ['D = (a ; -a)', hide],
        ['K = (0 ; -a)', hide],
        ['F = (-b ; b)', hide],
        ['G = (-b ; 0)', hide],
        ['H = (a+b ; a)', hide],
        ['J = (b ; a+b)', hide],
        [sq + 'a = Polygone(C, B, D, K)', { color: blue, cap: 'a² = {a^2}' }],
        [sq + 'b = Polygone(C, A, F, G)', { color: green, cap: 'b² = {b^2}' }],
        [sq + 'c = Polygone(A, B, H, J)', { color: red, cap: 'c² = {a^2+b^2}' }],
        ['ABC = Polygone(A, B, C)', { color: o, w: 2.6 }],
        ['c = Segment(A, B)', { color: red, w: 2.6, cap: 'c = {sqrt(a^2+b^2)}' }],
        ['γ = Angle(B, C, A)', { color: ink, lab: 'none' }]
      ]
    },
    {
      id: 'pythProof',
      level: col,
      title: en('Pythagorean theorem: a proof', 'Théorème de Pythagore : démonstration'),
      view: { cx: 3.5, cy: 3.5, unit: 44 },
      note: en(
        'A square of side a + b holds four copies of the right triangle (area ab/2 each) and a tilted square of side c. So (a + b)² = 4 × ab/2 + c², that is a² + 2ab + b² = 2ab + c², hence c² = a² + b². Move a and b: the pieces always fill the big square.',
        'Un carré de côté a + b contient quatre copies du triangle rectangle (aire ab/2 chacune) et un carré incliné de côté c. Donc (a + b)² = 4 × ab/2 + c², soit a² + 2ab + b² = 2ab + c², d’où c² = a² + b². Fais varier a et b : les pièces remplissent toujours le grand carré.'
      ),
      objs: [
        ['a = Curseur(1 ; 5)', { v: 4, step: 0.1 }],
        ['b = Curseur(1 ; 5)', { v: 2.5, step: 0.1 }],
        ['O = (0 ; 0)', { fix: true, lab: 'none' }],
        ['P = (a+b ; 0)', hide],
        ['Q = (a+b ; a+b)', hide],
        ['R = (0 ; a+b)', hide],
        ['M = (a ; 0)'],
        ['N = (a+b ; a)'],
        ['S = (b ; a+b)'],
        ['T = (0 ; b)'],
        [en('big', 'grand') + ' = Polygone(O, P, Q, R)', { color: ink, w: 2.2 }],
        ['t_1 = Polygone(O, M, T)', { color: o, cap: 'ab/2' }],
        ['t_2 = Polygone(M, P, N)', { color: o, cap: 'ab/2' }],
        ['t_3 = Polygone(N, Q, S)', { color: o, cap: 'ab/2' }],
        ['t_4 = Polygone(S, R, T)', { color: o, cap: 'ab/2' }],
        [sq + 'c = Polygone(M, N, S, T)', { color: red, w: 2.6, cap: 'c² = {a^2+b^2}' }]
      ]
    },
    {
      id: 'thales',
      level: col,
      title: en('Intercept theorem (Thales)', 'Théorème de Thalès'),
      view: { cx: 1.5, cy: 2.4, unit: 58 },
      note: en(
        'M on [AB] and N on [AC] with AM/AB = AN/AC = k: then (MN) is parallel to (BC) and MN = k × BC. Drag M (or move k): the three ratios stay equal.',
        'M sur [AB] et N sur [AC] avec AM/AB = AN/AC = k : alors (MN) est parallèle à (BC) et MN = k × BC. Déplace M (ou le curseur k) : les trois rapports restent égaux.'
      ),
      objs: [
        ['k = Curseur(0.1 ; 0.95)', { v: 0.6, step: 0.01 }],
        ['A = (1 ; 5)', fix],
        ['B = (-2 ; 0)', fix],
        ['C = (5 ; 0)', fix],
        ['M = (1-3*k ; 5-5*k)'],
        ['N = (1+4*k ; 5-5*k)'],
        ['ABC = Polygone(A, B, C)', { color: ink, w: 1.8 }],
        ['BC = Segment(B, C)', { color: blue, w: 3, cap: 'BC = 7' }],
        ['MN = Segment(M, N)', { color: red, w: 3, cap: 'MN = k × BC = {7*k}' }]
      ]
    },
    {
      id: 'affine',
      level: sec,
      title: en(
        'Linear function: slope and intercept',
        'Fonction affine : coefficient directeur et ordonnée à l’origine'
      ),
      view: { cx: 1, cy: 1, unit: 46 },
      note: en(
        'f(x) = ax + b. The line crosses the y-axis at (0, b); when x grows by 1, f(x) grows by a (the slope). Drag A or B, or move a and b.',
        'f(x) = ax + b. La droite coupe l’axe des ordonnées en (0 ; b) ; quand x augmente de 1, f(x) augmente de a (coefficient directeur). Déplace A ou B, ou les curseurs.'
      ),
      objs: [
        ['a = Curseur(-3 ; 3)', { v: 1.5, step: 0.1 }],
        ['b = Curseur(-4 ; 4)', { v: 1, step: 0.1 }],
        ['f(x) = a*x + b', { color: o }],
        ['A = (0 ; b)', { cap: '(0 ; {b})' }],
        ['P = (1 ; b)', hide],
        ['B = (1 ; a+b)'],
        ['u = Segment(A, P)', { color: blue, dash: 'dash', cap: '+1' }],
        ['v = Segment(P, B)', { color: red, w: 3, cap: 'a = {a}' }]
      ]
    },
    {
      id: 'quad',
      level: sec,
      title: en('Quadratic function: vertex form', 'Second degré : forme canonique'),
      view: { cx: 1, cy: 0, unit: 42 },
      note: en(
        'f(x) = a(x − h)² + k: vertex S(h, k), axis of symmetry x = h. If a > 0 the parabola opens upwards, if a < 0 downwards. Drag S, or move a, h, k: the roots appear or vanish with the sign of the discriminant.',
        'f(x) = a(x − h)² + k : sommet S(h ; k), axe de symétrie x = h. Si a > 0 la parabole est tournée vers le haut, si a < 0 vers le bas. Déplace S, ou les curseurs : les racines apparaissent ou disparaissent selon le signe du discriminant.'
      ),
      objs: [
        ['a = Curseur(-3 ; 3)', { v: 1, step: 0.1 }],
        ['h = Curseur(-4 ; 4)', { v: 2, step: 0.1 }],
        ['k = Curseur(-4 ; 4)', { v: -3, step: 0.1 }],
        ['f(x) = a*(x-h)^2 + k', { color: o }],
        ['S = (h ; k)', { cap: 'S({h} ; {k})' }],
        ['U = (h ; k+1)', { hidden: true }],
        [en('axis', 'axe') + ' = Droite(S, U)', { color: blue, dash: 'dash', w: 1.6 }],
        ['Racine(f)', { color: red }]
      ]
    },
    {
      id: 'trig',
      level: sec,
      title: en('Unit circle: cosine and sine', 'Cercle trigonométrique : cosinus et sinus'),
      view: { cx: 0.35, cy: 0, unit: 150 },
      note: en(
        'M is the point of the unit circle for the angle t (in radians): M(cos t, sin t). P on the x-axis gives cos t, Q on the y-axis gives sin t. Drag M around the circle, or animate t.',
        'M est le point du cercle de rayon 1 associé à t (en radians) : M(cos t ; sin t). P sur l’axe des abscisses donne cos t, Q sur l’axe des ordonnées donne sin t. Fais tourner M sur le cercle, ou anime t.'
      ),
      objs: [
        ['t = Curseur(0 ; 6.28)', { v: 0.8, step: 0.01 }],
        ['O = (0 ; 0)', { fix: true, lab: 'none' }],
        ['I = (1 ; 0)', { fix: true }],
        [en('circle', 'cercle') + ' = Cercle(O, I)', { color: ink, w: 1.8 }],
        ['M = (cos(t) ; sin(t))'],
        ['P = (cos(t) ; 0)', { color: blue, cap: 'cos t = {cos(t)}' }],
        ['Q = (0 ; sin(t))', { color: red, cap: 'sin t = {sin(t)}' }],
        ['α = Angle(I, O, M)', { r: 0.3, cap: 't = {t} rad ≈ {t*180/pi}°' }],
        ['r = Segment(O, M)', { color: o, w: 2.6 }],
        ['p = Segment(M, P)', { color: blue, dash: 'dash' }],
        ['q = Segment(M, Q)', { color: red, dash: 'dash' }],
        ['c = Segment(O, P)', { color: blue, w: 3.4 }],
        ['s = Segment(O, Q)', { color: red, w: 3.4 }]
      ]
    },
    {
      id: 'secant',
      level: pre,
      title: en('From the secant to the tangent', 'Du taux d’accroissement à la tangente'),
      view: { cx: 1, cy: 1.5, unit: 52 },
      note: en(
        'The secant (AB) has slope (f(a + h) − f(a)) / h. When h tends to 0, B slides to A and the secant tends to the tangent at A: its slope tends to f′(a). Move h towards 0.',
        'La sécante (AB) a pour pente le taux d’accroissement (f(a + h) − f(a)) / h. Quand h tend vers 0, B glisse vers A et la sécante tend vers la tangente en A : sa pente tend vers f′(a). Rapproche h de 0.'
      ),
      objs: [
        ['f(x) = 0.5*x^2', { color: o }],
        ['a = Curseur(-3 ; 3)', { v: 1, step: 0.1 }],
        ['h = Curseur(0.05 ; 3)', { v: 2, step: 0.05 }],
        ['A = (a ; f(a))'],
        ['B = (a+h ; f(a+h))'],
        ['s = Droite(A, B)', { color: blue, cap: 'pente = {(f(a+h)-f(a))/h}' }],
        ['t = Tangente(A, f)', { color: red, dash: 'dash', cap: 'f′(a) = {a}' }]
      ]
    },
    {
      id: 'tangent',
      level: pre,
      title: en('Derivative and tangent', 'Nombre dérivé et tangente'),
      view: { cx: 0, cy: 0, unit: 56 },
      note: en(
        'The slope of the tangent at A is f′(x_A). Drag A along the curve: the equation of t (y = mx + p) gives m = f′(x_A); the dashed curve is f′.',
        'La pente de la tangente en A est le nombre dérivé f′(x_A). Déplace A sur la courbe : l’équation de t (y = mx + p) donne m = f′(x_A) ; la courbe en tirets est f′.'
      ),
      objs: [
        ['f(x) = x^3/3 - x', { color: o }],
        ['A = Point(f ; 1.5)'],
        ['t = Tangente(A, f)', { color: red }],
        ["g(x) = f'(x)", { color: blue, dash: 'dash', w: 1.8 }]
      ]
    },
    {
      id: 'variations',
      level: pre,
      title: en('Sign of the derivative and variations', 'Signe de la dérivée et variations'),
      view: { cx: 0, cy: 0, unit: 50 },
      note: en(
        'f increases where f′ > 0 and decreases where f′ < 0. Its extrema sit where f′ is zero and changes sign: the red points of f are above the roots of f′.',
        'f est croissante là où f′ > 0 et décroissante là où f′ < 0. Ses extremums sont là où f′ s’annule en changeant de signe : les points rouges de f sont au-dessus des racines de f′.'
      ),
      objs: [
        ['f(x) = x^3 - 3*x', { color: o }],
        ["g(x) = f'(x)", { color: blue, dash: 'dash', w: 1.8 }],
        ['Extremum(f)', { color: red }],
        ['Racine(g)', { color: blue }]
      ]
    },
    {
      id: 'expln',
      level: ter,
      title: en('Exponential and logarithm', 'Exponentielle et logarithme'),
      view: { cx: 1, cy: 1, unit: 52 },
      note: en(
        'ln is the inverse of exp: their curves are symmetric about the line y = x. A(a, eᵃ) on the exponential and B(eᵃ, a) on the logarithm are mirror images. Drag A.',
        'ln est la réciproque de exp : leurs courbes sont symétriques par rapport à la droite y = x. A(a ; eᵃ) sur l’exponentielle et B(eᵃ ; a) sur le logarithme sont symétriques. Déplace A.'
      ),
      objs: [
        ['f(x) = exp(x)', { color: o }],
        ['g(x) = ln(x)', { color: blue }],
        ['y = x', { color: ink, dash: 'dash', w: 1.4 }],
        ['a = Curseur(-2 ; 1.5)', { v: 0.7, step: 0.01 }],
        ['A = (a ; exp(a))', { cap: 'A(a ; eᵃ)' }],
        ['B = (exp(a) ; a)', { color: blue, cap: 'B(eᵃ ; a)' }],
        ['d = Segment(A, B)', { color: red, dash: 'dot', w: 2.4 }]
      ]
    },
    {
      id: 'integral',
      level: ter,
      title: en('Integral and area', 'Intégrale et aire sous la courbe'),
      view: { cx: 1, cy: 2, unit: 44 },
      note: en(
        'For f ≥ 0, the integral of f from a to b is the area between the curve, the x-axis and the lines x = a and x = b. Move a and b.',
        'Pour f ≥ 0, l’intégrale de f entre a et b est l’aire comprise entre la courbe, l’axe des abscisses et les droites x = a et x = b. Fais varier a et b.'
      ),
      objs: [
        ['f(x) = 0.3*x^2 + 1', { color: o }],
        ['a = Curseur(-4 ; 4)', { v: -1, step: 0.1 }],
        ['b = Curseur(-4 ; 5)', { v: 2.5, step: 0.1 }],
        ['I = Intégrale(f ; a ; b)']
      ]
    },
    {
      id: 'riemann',
      level: ter,
      title: en('Riemann sums', 'Sommes de Riemann'),
      view: { cx: 2, cy: 3, unit: 56 },
      note: en(
        'n rectangles under the curve (s, lower sum) and over it (S, upper sum) frame the integral: s ≤ I ≤ S. When n grows, both sums tend to I = 10.4. Move or animate n.',
        'n rectangles sous la courbe (s, somme inférieure) et au-dessus (S, somme supérieure) encadrent l’intégrale : s ≤ I ≤ S. Quand n augmente, les deux sommes tendent vers I = 10,4. Fais varier ou anime n.'
      ),
      objs: [
        ['f(x) = 0.3*x^2 + 1', { color: o }],
        ['n = Curseur(1 ; 40)', { v: 4, step: 1 }],
        ['S = ' + en('UpperSum', 'SommeSup') + '(f ; 0 ; 4 ; n)', { color: red }],
        ['s = ' + en('LowerSum', 'SommeInf') + '(f ; 0 ; 4 ; n)', { color: blue }],
        ['I = Intégrale(f ; 0 ; 4)', { hidden: true }]
      ]
    },
    {
      id: 'normal',
      level: ter,
      title: en('Normal distribution', 'Loi normale'),
      view: { cx: 0, cy: 0.25, unit: 70 },
      note: en(
        'Density of the normal law N(μ, σ²), here μ = m and σ = s. The area between μ − σ and μ + σ is about 0.683 whatever m and s: P(μ − σ ≤ X ≤ μ + σ) ≈ 0.683.',
        'Densité de la loi normale N(μ ; σ²), ici μ = m et σ = s. L’aire entre μ − σ et μ + σ vaut environ 0,683 quels que soient m et s : P(μ − σ ≤ X ≤ μ + σ) ≈ 0,683.'
      ),
      objs: [
        ['m = Curseur(-2 ; 2)', { v: 0, step: 0.1 }],
        ['s = Curseur(0.4 ; 2)', { v: 1, step: 0.05 }],
        ['f(x) = exp(-(x-m)^2/(2*s^2))/(s*sqrt(2*pi))', { color: o }],
        ['P = Intégrale(f ; m-s ; m+s)']
      ]
    }
  ]
}
function geoModels(open) {
  const box =
    $('#geoModels') ||
    (() => {
      const d = document.createElement('div')
      d.id = 'geoModels'
      d.className = 'geoModels'
      d.hidden = true
      modal.querySelector('.geoShell').append(d)
      return d
    })()
  open ??= box.hidden
  box.hidden = !open
  modal.querySelector('.geoModelsBtn')?.setAttribute('aria-expanded', open)
  if (!open) return
  let level = ''
  box.innerHTML =
    '<b>' +
    en('Models for the course', 'Modèles de cours') +
    '</b>' +
    geoTemplates()
      .map(
        t =>
          (t.level !== level ? '<small class="geoLevel">' + esc((level = t.level)) + '</small>' : '') +
          '<button type="button" data-g="model:' +
          t.id +
          '">' +
          esc(t.title) +
          '</button>'
      )
      .join('') +
    '<small>' +
    en(
      'Replaces the current figure; everything stays editable.',
      'Remplace la figure actuelle ; tout reste modifiable.'
    ) +
    '</small>'
  const btnR = modal.querySelector('.geoModelsBtn').getBoundingClientRect(),
    shell = modal.querySelector('.geoShell').getBoundingClientRect()
  box.style.left = clamp(btnR.left - shell.left, 8, shell.width - box.offsetWidth - 8) + 'px'
  box.style.top = btnR.bottom - shell.top + 6 + 'px'
}
// A question asked inside the grapher window (no browser or system dialog): fn runs on the confirm button.
let geoAskFn = null
function geoAsk(text, ok, fn) {
  const shell = modal.querySelector('.geoShell')
  shell?.querySelector('.geoAsk')?.remove()
  geoAskFn = text ? fn : null
  if (!text || !shell) return
  shell.insertAdjacentHTML(
    'beforeend',
    '<div class="geoAsk" role="alertdialog" aria-label="' +
      esc(text) +
      '"><p>' +
      esc(text) +
      '</p><div><button type="button" class="subtle" data-g="ask:no">' +
      en('Cancel', 'Annuler') +
      '</button><button type="button" class="primary" data-g="ask:yes">' +
      esc(ok) +
      '</button></div></div>'
  )
  shell.querySelector('.geoAsk .primary').focus()
}
function geoTemplate(id, sure) {
  const t = geoTemplates().find(t => t.id === id)
  if (!t) return
  if (geoState.objs.length && !sure)
    return geoAsk(
      en('Replace the figure of the grapher with this model?', 'Remplacer la figure du grapheur par ce modèle ?'),
      en('Replace', 'Remplacer'),
      () => geoTemplate(id, true)
    )
  const backup = geoState.objs,
    err = $('#geoErr')
  geoState.objs = []
  geoMenu(null)
  try {
    for (const [cmd, props] of t.objs) {
      const out = geoPutAll(geoParse(cmd))
      if (props) for (const g of out) Object.assign(g, props)
    }
  } catch (x) {
    geoState.objs = backup
    err.textContent = x.message
    return
  }
  for (const g of geoState.objs)
    if (g.kind === 'num') {
      g.v = clamp(g.v, g.min, g.max)
    }
  err.textContent = ''
  geoState.view = { ...t.view }
  geoNote = { title: t.title, text: t.note }
  geoSave()
  geoList()
  geoCtl.draw()
  geoNoteUi()
}
// Explanation of the model on the graph, top right; its cross closes it.
function geoNoteUi() {
  const view = modal.querySelector('.geoView')
  if (!view) return
  view.querySelector('.geoNote')?.remove()
  if (!geoNote) return
  view.insertAdjacentHTML(
    'beforeend',
    '<div class="geoNote"><div><b>' +
      esc(geoNote.title) +
      '</b><button type="button" class="geoMBtn" data-g="note" aria-label="' +
      en('Close', 'Fermer') +
      '">' +
      icon('close', 14) +
      '</button></div><p>' +
      esc(geoNote.text) +
      '</p></div>'
  )
}
function geoCapture() {
  const [W, H] = geoCtl.size()
  if (!W || !H) return
  const item = geoItem(geoState, W, H)
  modal.close()
  if (placing) dropPlacing()
  startPlacing(item, true)
}
// Merge the graph s into the graph t (dropped on it): t keeps its frame and view, s brings its objects,
// renamed when names clash, and curves whose colour is already used get the next free one.
// Each merge keeps the graphs it joined (t.parts, sizes included) so a long press can split them again.
function graphPart(g) {
  const c = JSON.parse(JSON.stringify(g))
  delete c.parts
  delete c.pts
  if (g.pts?.[1]) c.size = [g.pts[1][0] - g.pts[0][0], g.pts[1][1] - g.pts[0][1]]
  return c
}
function graphMerge(t, s) {
  const parts = [...(t.parts || [graphPart(t)]), ...(s.parts || [graphPart(s)])]
  const A = graphScene(t).objs.map(g => JSON.parse(JSON.stringify(g))),
    B = graphScene(s).objs.map(g => JSON.parse(JSON.stringify(g)))
  for (const list of [A, B]) for (const g of list) if (g.kind === 'fn' && !g.name) g.name = geoName('fn', list)
  const scopeB = geoScope(B),
    map = {},
    taken = () => [...A, ...B, ...Object.values(map).map(name => ({ name }))]
  for (const g of B) if (g.name && A.some(o => o.name === g.name)) map[g.name] = geoName(g.kind, taken())
  geoRenameRefs(B, map, scopeB)
  for (const g of B) if (g.name in map) g.name = map[g.name]
  const used = new Set(A.filter(g => g.kind === 'fn').map(g => g.color || blue))
  for (const g of B)
    if (g.kind === 'fn') {
      const old = g.color || blue
      if (used.has(old)) {
        const c = [geoFnColor, ...geoPalette].find(c => !used.has(c))
        if (c) {
          g.color = c
          for (const p of B) if ((p.on === g.name || p.f === g.name) && (p.color || geoPoints) === old) p.color = c
        }
      }
      used.add(g.color || blue)
    }
  t.objs = [...A, ...B]
  delete t.src
  t.parts = parts
}
// Pieces of a graph laid side by side from its top left corner: the graphs it was merged from, or for a scene
// merged before parts were kept, the groups of objects that refer to one another (sliders go with every group using them).
function graphSplit(o) {
  const list = o.parts?.length > 1 ? o.parts.map(p => JSON.parse(JSON.stringify(p))) : graphGroups(o)
  if (!list || list.length < 2) return null
  const [L, T] = o.pts[0],
    W = o.pts[1][0] - L,
    H = o.pts[1][1] - T
  let x = L
  return list.map(p => {
    const [w, h] = p.size || [W, H]
    delete p.size
    p.pts = [
      [x, T],
      [x + w, T + h]
    ]
    x += w + 24
    return p
  })
}
function graphGroups(o) {
  const objs = o.objs
  if (!objs?.length) return null
  const index = new Map(objs.map((g, i) => [g.name, i]).filter(([n]) => n)),
    up = objs.map((_, i) => i),
    root = i => (up[i] === i ? i : (up[i] = root(up[i])))
  const refs = g => {
    const out = []
    for (const [k, v] of Object.entries(g))
      if (!['kind', 'name', 'color'].includes(k))
        for (const s of [v].flat())
          if (typeof s === 'string')
            for (const w of s.match(/[A-Za-z_]\w*/g) || []) if (index.has(w)) out.push(index.get(w))
    return out
  }
  objs.forEach((g, i) => {
    if (g.kind !== 'num') for (const j of refs(g)) if (objs[j].kind !== 'num') up[root(i)] = root(j)
  })
  const groups = new Map()
  objs.forEach((g, i) => {
    if (g.kind !== 'num') {
      const r = root(i)
      if (!groups.has(r)) groups.set(r, new Set())
      groups.get(r).add(i)
    }
  })
  if (groups.size < 2) return null
  const sets = [...groups.values()],
    free = objs
      .map((g, i) => i)
      .filter(i => objs[i].kind === 'num' && !sets.some(set => [...set].some(j => refs(objs[j]).includes(i))))
  for (const i of free) sets[0].add(i)
  const { pts, parts, objs: _, ...rest } = o
  return sets.map(set => {
    for (const i of [...set]) for (const j of refs(objs[i])) if (objs[j].kind === 'num') set.add(j)
    return {
      ...JSON.parse(JSON.stringify(rest)),
      objs: objs.filter((g, i) => set.has(i)).map(g => JSON.parse(JSON.stringify(g)))
    }
  })
}

// A handwritten reading (LaTeX) → what one would type in the input: f(x)=\frac{1}{x} → f(x)=1/x. The name on the
// left stays; integrals keep their LaTeX, which the input reads as it is.
function geoInkText(tex) {
  const s = String(tex)
    .replace(/\\left|\\right/g, '')
    .replace(/\\[,;! ]/g, '')
    .trim()
  if (!/[\\{}]/.test(s) || /\\int/.test(s)) return s
  const conv = t => plotTidy(plotText(t)).replace(/\s+/g, ' ').replace(/\* /g, '*').trim(),
    m = s.match(/^([A-Za-z]\w*'*(?:\([a-z]\))?\s*=)(.*)$/)
  return m ? m[1] + conv(m[2]) : conv(s)
}
