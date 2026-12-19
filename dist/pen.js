Object.assign(paths, {
  pause: 'M8 5v14M16 5v14',
  play: 'M6 4l13 8-13 8Z',
  swap: 'M3 8h17l-4-4M21 16H4l4 4',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  moon: 'M20 15a9 9 0 1 1-11-11 9 9 0 0 0 11 11Z',
  latex: 'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M9 9l6 6m-6 0 6-6',
  tablet: 'M3 4h18v16H3ZM7 4v16M11 15l6-6M5 8v.1M5 12v.1M5 16v.1'
})
const defaultKeys = ['B', 'E', 'X', 'S', 'D', 'Ctrl+Z', 'Ctrl+Y', 'H'],
  defaultActs = ['tool-pen', 'toggleE', 'swap', 'thin', 'thick', 'undo', 'redo', 'tool-marker'],
  sizes = [1, 1.5, 2, 3, 4, 5, 7, 10]
let prefs,
  alt,
  hold,
  mode = 'stroke',
  radius = 19,
  smooth,
  binds,
  learning = -1,
  ignoreClick = 0,
  penActive = 0,
  pressSpan = 0.55,
  barrelAct = 'rubStroke',
  middleAct = 'pan'
const prefKey = () => rootKey + 'pen-tutor'
const lookKey = () => rootKey + 'look-tutor'
// exportLook ('day' or 'night'), set while a PDF or PNG is drawn, overrides the theme on screen.
let exportLook = null
const isNight = () => (exportLook ? exportLook === 'night' : document.documentElement.dataset.theme === 'night')
const looks = ['day', 'night']
// On the dark theme, black ink shows white and the dark blue ink the lighter blue.
const shade = c => (isNight() ? (c === ink || c === '#192d43' ? '#ffffff' : c === penBlue ? blue : c) : c)
// The eight tablet buttons send keys set in the XP-Pen driver; each one runs the action chosen here.
const padActions = () => [
  ['tool-pen', en('Pen', 'Stylo')],
  ['toggleE', en('Eraser (hold: temporary)', 'Gomme (maintenu : temporaire)')],
  ['swap', en('Swap the last two inks', 'Échanger les deux encres')],
  ['thin', en('Thinner', 'Plus fin')],
  ['thick', en('Thicker', 'Plus épais')],
  ['undo', en('Undo', 'Annuler')],
  ['redo', en('Redo', 'Rétablir')],
  ['tool-marker', en('Highlighter', 'Surligneur')],
  ['tool-laser', en('Laser pointer', 'Pointeur laser')],
  ['tool-pan', en('Move the board', 'Déplacer le tableau')],
  ['tool-select', en('Select', 'Sélection')],
  ['tool-text', en('Text', 'Texte')],
  ['tool-line', en('Line', 'Segment')],
  ['tool-latex', en('Read a formula', 'Lire une formule')],
  ['tool-fx', en('Grapher', 'Grapheur')],
  ['color-0', en('Black or white ink', 'Encre noire ou blanche')],
  ['color-1', en('Red ink', 'Encre rouge')],
  ['color-2', en('Green ink', 'Encre verte')],
  ['color-3', en('Blue ink', 'Encre bleue')],
  ['prev', en('Previous page', 'Page précédente')],
  ['next', en('Next page', 'Page suivante')],
  ['add', en('New page', 'Nouvelle page')],
  ['in', en('Zoom in', 'Zoom avant')],
  ['out', en('Zoom out', 'Zoom arrière')],
  ['fit', en('Fit to screen', 'Recentrer')],
  ['focus', en('Focus mode', 'Mode concentration')],
  ['selectAll', en('Select the drawing', 'Tout sélectionner')],
  ['toggleTheme', en('Light or dark theme', 'Thème clair ou sombre')],
  ['none', en('Nothing', 'Aucune action')]
]
// Pen barrel button (right click) and middle click: tools held while pressed, or one-shot actions.
const SMALL_RUB = 5
const stylusActions = () => [
  ['rubStroke', en('Stroke eraser (hold)', 'Gomme trait entier (maintenu)')],
  ['rubSmall', en('Small square eraser (hold)', 'Petite gomme carrée (maintenu)')],
  ['pan', en('Move the board (hold)', 'Déplacer le tableau (maintenu)')],
  ['erase', en('Erase (hold)', 'Gommer (maintenu)')],
  ['laser', en('Laser pointer (hold)', 'Pointeur laser (maintenu)')],
  ['marker', en('Highlight (hold)', 'Surligner (maintenu)')],
  ['swap', en('Swap inks', 'Échanger les encres')],
  ['undo', en('Undo', 'Annuler')]
]
const keyOf = a => binds?.find(k => k.act === a)?.key || ''
function savePen() {
  writeLocal(prefKey(), {
    generation: 3,
    color,
    alt,
    width,
    mode,
    radius,
    smooth,
    pressure,
    ignoreTouch,
    keyMap: binds.map(k => k.key),
    binds,
    pressSpan,
    barrelAct,
    middleAct,
    stylus: 3,
    widths: 2,
    eraser: 2
  })
}
function loadPen() {
  const v = readLocal(prefKey(), {}),
    acts = padActions().map(a => a[0]),
    hand = stylusActions().map(a => a[0])
  // The blue ink became darker (December 2026): a saved earlier blue is the new one.
  const ink0 = c => (c === blue ? penBlue : c)
  color = v.generation === 3 && colors.includes(ink0(v.color)) ? ink0(v.color) : ink
  alt = v.generation === 3 && colors.includes(ink0(v.alt)) ? ink0(v.alt) : red
  // December 2026: the default pen width went from 3 to 2; a 3 saved before that becomes 2 once.
  width = v.width && !(v.widths !== 2 && v.width === 3) ? v.width : 2
  mode = v.mode === 'area' ? 'area' : 'stroke'
  radius = v.eraser === 2 && Number.isFinite(v.radius) ? clamp(Math.round(v.radius), RUB_MIN, RUB_MAX) : RUB_MIN
  smooth = v.generation === 3 ? v.smooth : 0.36
  pressure = v.pressure ?? true
  ignoreTouch = v.ignoreTouch ?? true
  // Older settings kept one key per fixed action (keyMap); they become the first binds.
  binds =
    Array.isArray(v.binds) && v.binds.length === 8
      ? v.binds.map(k => ({ key: String(k?.key ?? ''), act: acts.includes(k?.act) ? k.act : 'none' }))
      : (Array.isArray(v.keyMap) && v.keyMap.length === 8 ? v.keyMap : defaultKeys).map((key, i) => ({
          key: String(key),
          act: defaultActs[i]
        }))
  pressSpan = Number.isFinite(v.pressSpan) ? clamp(v.pressSpan, 0, 1) : 0.55
  barrelAct = hand.includes(v.barrelAct) ? v.barrelAct : 'rubStroke'
  middleAct = hand.includes(v.middleAct) ? v.middleAct : 'pan'
  // December 2026: the barrel button became a small square eraser and the middle click moves the board. Settings
  // saved with the old defaults (move, erase) take the new ones once; a choice made since then is kept.
  if (v.stylus !== 2 && v.stylus !== 3 && (v.barrelAct ?? 'pan') === 'pan' && (v.middleAct ?? 'erase') === 'erase') {
    barrelAct = 'rubStroke'
    middleAct = 'pan'
  }
  // December 2026, later: the barrel button erases whole strokes instead of a small square, once.
  if (v.stylus === 2 && barrelAct === 'rubSmall') barrelAct = 'rubStroke'
  const look = readLocal(lookKey(), 'day')
  document.documentElement.dataset.theme = looks.includes(look) ? look : 'day'
  tool = 'pen'
  hideCursor()
}
// Pressure 0…1 → width factor. A light touch already gives a usable line; span 0 turns pressure off, 1 doubles the range.
function pressureFactor(p, span = pressSpan) {
  const c = Math.pow(clamp(p || 0, 0, 1), 0.7)
  return Math.round((1 - 0.75 * span + 1.5 * span * c) * 100) / 100
}
// Board cursors: the drawings of the tool bar on the left (toolArt), so the pen looks the same on the board and in
// the bar: a yellow pencil for the black (or white) ink, the whole pencil in the other inks; the highlighter in its
// colour; an I-beam or a crosshair beside the tool's picture for text, shapes and formulas.
const cursorCache = new Map(),
  cursorParts = new Map()
function svgCursor(body, x, y, fallback) {
  const key = body + x + y
  if (!cursorCache.has(key)) {
    const url =
        'url("data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' + body + '</svg>'
        ) +
        '")',
      css = url + ' ' + x + ' ' + y + ', ' + fallback
    cursorCache.set(key, css)
    cursorParts.set(css, { url, x, y })
  }
  return cursorCache.get(key)
}
const cross =
  '<path d="M11 2v7M11 13v7M2 11h7M13 11h7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M11 2v7M11 13v7M2 11h7M13 11h7" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/>'
const toolNow = () => tool
const artCursor = (id, t, swap) => {
  let art = toolArt(id, true)
  for (const [a, b] of swap || []) art = art.replaceAll(a, b)
  return (
    '<g transform="' +
    t +
    '" fill="none" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' +
    art +
    '</g>'
  )
}
const haloCursor = body =>
  '<defs><filter id="halo" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation=".8" flood-color="' +
  (isNight() ? '#000' : '#fff') +
  '" flood-opacity=".85"/></filter></defs><g filter="url(#halo)">' +
  body +
  '</g>'
function boardCursor(tool = toolNow()) {
  if (spaceKey || tool === 'pan') return 'grab'
  if (tool === 'select') return 'default'
  if (tool === 'erase' || tool === 'laser') return 'none'
  // The pencil's point is the hot spot (bottom left corner).
  if (tool === 'pen')
    return svgCursor(haloCursor(artCursor('pen', 'translate(-2.9 2.9) scale(1.3333)')), 2, 30, 'crosshair')
  if (tool === 'marker')
    return svgCursor(
      haloCursor(
        artCursor('marker', 'scale(1.3333)', [
          ['#ffd21f', markerHue],
          ['#ffcf1a', markerHue]
        ])
      ),
      11,
      23,
      'crosshair'
    )
  if (tool === 'text')
    return svgCursor(
      '<path d="M5 5h6M8 5v22M5 27h6" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/><path d="M5 5h6M8 5v22M5 27h6" stroke="#1a1a1a" stroke-width="1.8" stroke-linecap="round"/>' +
        haloCursor(artCursor('text', 'translate(14 3) scale(.68)')),
      8,
      26,
      'text'
    )
  if (tool === 'latex' || shapeKinds.includes(tool))
    return svgCursor(cross + haloCursor(artCursor(tool, 'translate(16.5 16.5) scale(.62)')), 11, 11, 'crosshair')
  return 'crosshair'
}
function themes() {
  const choices = [
    ['day', en('Light', 'Clair'), '#fff', '#ff721d', 'x²'],
    ['night', en('Dark', 'Sombre'), '#141414', '#ff802e', 'x²']
  ]
  dialog(
    en('Appearance', 'Apparence'),
    '<p class="muted">' +
      en(
        'Exports can use light or dark paper (Download lesson).',
        'Les exports peuvent être sur fond clair ou sombre (Télécharger le cours).'
      ) +
      '</p><div class="themes">' +
      choices
        .map(
          ([id, n, bg, fg, mark]) =>
            '<button type="button" data-a="theme:' +
            id +
            '" class="' +
            (document.documentElement.dataset.theme === id ? 'chosen' : '') +
            '"><i style="background:' +
            bg +
            ';color:' +
            fg +
            '">' +
            mark +
            '</i>' +
            n +
            (document.documentElement.dataset.theme === id ? icon('check', 16) : '') +
            '</button>'
        )
        .join('') +
      '</div><small>' +
      en('Ink adapts to dark mode.', 'L’encre s’adapte au mode sombre.') +
      '</small>'
  )
}
function setLook(v) {
  if (!looks.includes(v)) return
  writeLocal(lookKey(), v)
  document.documentElement.dataset.theme = v
  modal.close()
  all()
}
function swap() {
  ;[color, alt] = [alt, color]
  tool = 'pen'
  savePen()
  controls()
  layout()
}
function pick(c) {
  if (c !== color) {
    alt = color
    color = c
  }
  savePen()
}
function adjust(delta) {
  if (tool === 'erase') {
    radius = clamp(Math.round(radius * 1.3 ** delta) + delta, RUB_MIN, RUB_MAX)
    toast(en('Eraser ', 'Gomme ') + 2 * radius + ' px')
  } else {
    width = sizes[clamp(sizes.indexOf(width) + delta, 0, sizes.length - 1)]
    toast(en('Pen ', 'Stylo ') + width + ' px')
  }
  savePen()
  controls()
}
const keyName = k => (k === ' ' ? en('Space', 'Espace') : k || '—')
function setup() {
  learning = -1
  let map = binds.map(k => k.key)
  const options = (list, chosen) =>
    list
      .map(([id, n]) => '<option value="' + id + '"' + (id === chosen ? ' selected' : '') + '>' + esc(n) + '</option>')
      .join('')
  const rows = binds
    .map(
      (k, i) =>
        '<div class="bindRow" data-row="' +
        i +
        '"><b>K' +
        (i + 1) +
        '</b><button type="button" class="bindKey" data-learn="' +
        i +
        '"><kbd>' +
        esc(keyName(map[i])) +
        '</kbd><small>' +
        en('Detect', 'Détecter') +
        '</small></button><select name="act' +
        i +
        '" aria-label="' +
        en('Action of K', 'Action de K') +
        (i + 1) +
        '">' +
        options(padActions(), k.act) +
        '</select></div>'
    )
    .join('')
  const pct = v => Math.round(v * 100)
  dialog(
    en('Tablet and pen', 'Tablette et stylet'),
    '<p class="muted">' +
      en(
        'Press a button of the tablet: its row lights up. To change a button, click Detect, press the button on the tablet, then choose its action.',
        'Appuie sur un bouton de la tablette : sa ligne s’allume. Pour le changer, clique « Détecter », appuie sur le bouton de la tablette, puis choisis son action.'
      ) +
      '</p><div class="padBinds">' +
      rows +
      '</div>' +
      '<div class="bindRow stylus"><b>' +
      en('Barrel button', 'Bouton latéral') +
      '</b><small>' +
      en('right click', 'clic droit') +
      '</small><select name="barrel">' +
      options(stylusActions(), barrelAct) +
      '</select></div>' +
      '<div class="bindRow stylus"><b>' +
      en('Middle click', 'Clic molette') +
      '</b><small>' +
      en('2nd button', '2e bouton') +
      '</small><select name="middle">' +
      options(stylusActions(), middleAct) +
      '</select></div>' +
      '<div class="spread"><small id="learnText">' +
      en('The eraser end of the pen always erases.', 'L’extrémité gomme du stylet efface toujours.') +
      '</small><button type="button" id="restore">' +
      en('Reset', 'Réinitialiser') +
      '</button></div>' +
      '<div class="spread"><label><input name="pressure" type="checkbox" ' +
      (pressure ? 'checked' : '') +
      '> ' +
      en('Pen pressure', 'Pression') +
      '</label><label><input name="palm" type="checkbox" ' +
      (ignoreTouch ? 'checked' : '') +
      '> ' +
      en('Ignore touch', 'Ignorer le toucher') +
      '</label></div>' +
      '<label class="spread">' +
      en('Smoothing', 'Lissage') +
      ' <output id="percent">' +
      pct(smooth) +
      ' %</output><input type="range" name="smooth" min="0" max="100" value="' +
      pct(smooth) +
      '"></label>' +
      '<label class="spread">' +
      en('Pressure sensitivity', 'Sensibilité à la pression') +
      ' <output id="spanOut">' +
      pct(pressSpan) +
      ' %</output><input type="range" name="span" min="0" max="100" value="' +
      pct(pressSpan) +
      '"></label>' +
      '<div id="testArea"><canvas width="820" height="128"></canvas><small id="testLabel">' +
      en('Test your pen here', 'Teste ton stylet ici') +
      '</small></div><details><summary>' +
      en('Driver tips', 'Conseils pour le pilote') +
      '</summary><small>' +
      en(
        'In XPPen, assign K1–K8 to keys in a browser profile (letters, digits, F1–F12 or shortcuts), use pen mode, map only the teaching display and enable Windows Ink for pressure. Assign right-click to the barrel button. In Windows pen settings, turn off “press and hold for right-click” and visual feedback for a quicker, smoother start of each stroke. Browser-reserved keys may not reach this page.',
        'Dans XPPen, affecte à K1…K8 des touches dans un profil du navigateur (lettres, chiffres, F1 à F12 ou raccourcis). Mode stylet, écran du cours uniquement, proportions conservées. Active Windows Ink pour la pression et affecte le clic droit au bouton latéral. Dans les paramètres Stylet de Windows, désactive « appuyer longuement pour le clic droit » et le retour visuel : le début de chaque trait est plus rapide et plus net. Certaines touches réservées au navigateur restent inaccessibles.'
      ) +
      '</small></details>',
    en('Save', 'Enregistrer'),
    v => {
      pressure = !!v.pressure
      ignoreTouch = !!v.palm
      smooth = Number(v.smooth) / 100
      pressSpan = Number(v.span) / 100
      binds = map.map((key, i) => ({ key, act: v['act' + i] || 'none' }))
      barrelAct = v.barrel
      middleAct = v.middle
      savePen()
      controls()
      layout()
    }
  )
  const rowsEl = [...modal.querySelectorAll('.bindRow[data-row]')],
    help = $('#learnText')
  function show() {
    rowsEl.forEach((row, i) => {
      row.classList.toggle('chosen', learning === i)
      row.querySelector('kbd').textContent = learning === i ? '…' : keyName(map[i])
    })
  }
  modal.querySelectorAll('[data-learn]').forEach(
    el =>
      (el.onclick = () => {
        learning = +el.dataset.learn
        show()
        help.textContent =
          en('Press the tablet button for K', 'Appuie sur le bouton de la tablette pour K') +
          (learning + 1) +
          en('… (Escape cancels)', '… (Échap annule)')
      })
  )
  $('#restore').onclick = () => {
    map = defaultKeys.slice()
    learning = -1
    modal.querySelectorAll('.bindRow[data-row] select').forEach((s, i) => (s.value = defaultActs[i]))
    modal.querySelector('[name=barrel]').value = 'rubStroke'
    modal.querySelector('[name=middle]').value = 'pan'
    show()
    help.textContent = en(
      'Defaults restored. Save to keep them.',
      'Réglages par défaut rétablis. Enregistre pour les garder.'
    )
  }
  modal.onkeydown = e => {
    if (!modal.querySelector('.padBinds') || (e.target.matches('select,input[type=range]') && learning === -1)) return
    if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) return
    const key = codeFor(e)
    if (learning === -1) {
      // Identify: the row of the button just pressed lights up for a moment.
      const i = map.indexOf(key)
      if (i < 0) return
      e.preventDefault()
      const row = rowsEl[i]
      row.classList.add('flash')
      setTimeout(() => row.classList.remove('flash'), 650)
      help.textContent = 'K' + (i + 1) + ' · ' + keyName(key)
      return
    }
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'Escape') {
      learning = -1
      show()
      help.textContent = en('Cancelled', 'Annulé')
      return
    }
    const prev = map.indexOf(key)
    if (prev !== -1 && prev !== learning) map[prev] = map[learning]
    map[learning] = key
    const done = learning
    learning = -1
    show()
    help.textContent =
      en('Key received for K', 'Touche reçue pour K') +
      (done + 1) +
      ' · ' +
      keyName(key) +
      (prev !== -1 && prev !== done ? en(' (swapped with K', ' (échangée avec K') + (prev + 1) + ')' : '')
  }
  const out = (name, id) =>
    (modal.querySelector('[name=' + name + ']').oninput = e => ($('#' + id).textContent = e.target.value + ' %'))
  out('smooth', 'percent')
  out('span', 'spanOut')
  let filter = {},
    stroke = null
  const c = $('#testArea canvas'),
    g = c.getContext('2d')
  const paintTest = () => {
    g.clearRect(0, 0, 820, 128)
    if (stroke?.pts.length) {
      g.fillStyle = shade(color)
      g.fill(inkPath(stroke))
    }
  }
  c.onpointerdown = e => {
    c.setPointerCapture(e.pointerId)
    filter = {}
    stroke = { type: 'pen', w: 2 * width, pts: [] }
    c.onpointermove(e)
  }
  c.onpointermove = e => {
    if (!e.buttons || !stroke) return
    const r = c.getBoundingClientRect(),
      zoomFactor = r.width / 820,
      on = modal.querySelector('[name=pressure]').checked
    const span = Number(modal.querySelector('[name=span]').value) / 100,
      amount = Number(modal.querySelector('[name=smooth]').value) / 100
    for (const m of e.getCoalescedEvents?.() || [e]) {
      const x = (m.clientX - r.left) / zoomFactor,
        y = (m.clientY - r.top) / zoomFactor,
        p = on && m.pointerType === 'pen' ? pressureFactor(m.pressure, span) : 1
      const q = penSample(filter, [x, y, p], m.timeStamp, amount, zoomFactor)
      if (q) stroke.pts.push(q)
    }
    paintTest()
    $('#testLabel').textContent =
      e.pointerType === 'pen'
        ? en('Pen ', 'Stylet ') + Math.round(e.pressure * 100) + ' %'
        : en('Mouse · no pressure', 'Souris · sans pression')
  }
}
const codeFor = e =>
  (e.ctrlKey || e.metaKey ? 'Ctrl+' : '') +
  (e.altKey ? 'Alt+' : '') +
  (e.shiftKey && (e.ctrlKey || e.altKey || e.key.length > 1) ? 'Shift+' : '') +
  (e.key.length === 1 ? e.key.toUpperCase() : e.key)
function penKey(e) {
  if (drag) return false
  const key = codeFor(e),
    hit = binds.find(k => k.key === key && k.act !== 'none')
  const a = hit?.act || (!e.altKey && !e.ctrlKey && { '[': 'thin', ']': 'thick' }[key])
  if (!a) return false
  e.preventDefault()
  if (e.repeat && !['thin', 'thick', 'in', 'out'].includes(a)) return true
  if (a === 'toggleE') {
    hold = { time: performance.now(), previous: tool, code: e.code }
    action(tool === 'erase' ? 'tool-pen' : 'tool-erase')
  } else action(a)
  return true
}
function releaseE(e) {
  if (hold && (!e || e.code === hold.code)) {
    if ((hold.used || performance.now() - hold.time > 320) && hold.previous !== 'erase') {
      tool = hold.previous
      controls()
      hideCursor()
      layout()
    }
    hold = null
  }
}
window.addEventListener('keyup', releaseE)
window.addEventListener('blur', () => releaseE())
// Windows hides the system cursor while the pen touches the tablet: during a pen stroke the page draws the same
// cursor itself, so the pencil stays visible under the nib.
let penCur = null
function penCursor(e, t) {
  const parts = cursorParts.get(boardCursor(t))
  if (!parts) return
  let el = $('#penCursor')
  if (!el) {
    el = document.createElement('div')
    el.id = 'penCursor'
    el.setAttribute('aria-hidden', 'true')
    room.append(el)
  }
  const r = room.getBoundingClientRect()
  penCur = { dx: r.left + parts.x, dy: r.top + parts.y, el }
  el.style.backgroundImage = parts.url
  el.style.display = 'block'
  penCursorMove(e)
  canvas.style.cursor = 'none'
}
function penCursorMove(e) {
  penCur.el.style.transform = 'translate(' + (e.clientX - penCur.dx) + 'px,' + (e.clientY - penCur.dy) + 'px)'
}
function penCursorOff() {
  if (!penCur) return
  penCur.el.style.display = 'none'
  penCur = null
  canvas.style.cursor = boardCursor()
  hoverWant = null
}
function hideCursor() {
  $('#eraserCircle')?.remove()
  if (tool !== 'laser' || !canvas.matches(':hover')) $('#laser').style.display = 'none'
}
function cursor(e) {
  if (tool !== 'erase' && drag?.t !== 'erase' && drag?.t !== 'rub') return hideCursor()
  let c = $('#eraserCircle')
  if (!c) {
    c = document.createElement('div')
    c.id = 'eraserCircle'
    room.append(c)
  }
  const r = room.getBoundingClientRect()
  const square = drag ? drag.t === 'rub' : mode === 'area',
    size = 2 * (drag?.small ? SMALL_RUB : radius)
  Object.assign(c.style, {
    borderRadius: square ? '0' : '50%',
    left: e.clientX - r.left + 'px',
    top: e.clientY - r.top + 'px',
    width: size + 'px',
    height: size + 'px'
  })
}
canvas.addEventListener('pointerleave', hideCursor)
