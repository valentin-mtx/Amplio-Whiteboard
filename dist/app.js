const blank = (kind = 'blank', h = 2, k = -3) => ({ kind, h, k, a: 1, items: [], paper: 'lines' })
// A lesson is live between Start and End (red End button, green dot by the clock); otherwise the board is free for practice.
function initial() {
  return {
    pages: [blank('example'), blank('practice', -1, 2), blank('review')],
    page: 0,
    title: '',
    started: null,
    live: false,
    ended: null,
    question: null
  }
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {}
}
let S = read() || initial()
if (typeof S.live !== 'boolean') S.live = false
// The student view was removed (December 2026): its answers and signals are no longer kept.
delete S.quiz
delete S.signal
let fr = sessionStorage.getItem('lang') !== 'en',
  side = 'lesson'
let undo = [],
  redo = [],
  toastTimer
function toast(s) {
  $('#toast').textContent = s
  $('#toast').className = 'show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('#toast').className = ''), 3500)
}
// save() writes at once; after a stroke saveSoon() waits for an idle moment (the notebook can weigh megabytes),
// and anything pending is written when the window is hidden or closed.
let saveWait = null
function save() {
  saveWait = null
  if (!person()) return
  try {
    localStorage.setItem(KEY, JSON.stringify(S))
  } catch {
    toast(en('Local save failed. Export your work.', 'Enregistrement impossible. Exporte ton travail.'))
  }
}
if (!read()) {
  if (pid !== 'demo') {
    S.pages = [blank()]
    S.title = person()?.level || en('New lesson', 'Nouveau cours')
  }
  save()
}
loadPen()
localStorage.setItem(rootKey + 'recent', pid)
history.replaceState(null, '', '#tutor/' + pid)

function saveSoon() {
  saveWait ??= idle(() => {
    if (saveWait) save()
  }, 1500)
}
function flushSave() {
  if (saveWait) save()
}
addEventListener('pagehide', flushSave)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushSave()
})
function commit(old) {
  undo.push(old)
  if (undo.length > 35) undo.shift()
  redo = []
  pageChanged()
  saveSoon()
  controls()
}
function modify(fn) {
  let p = current(),
    old = JSON.stringify(p)
  fn(p)
  commit(old)
  renderBoard()
  info()
}
function historyStep(from, to) {
  if (!from.length) return
  to.push(JSON.stringify(current()))
  let p = JSON.parse(from.pop())
  S.pages[S.page] = p
  save()
  renderBoard()
  controls()
  info()
}
function resetView() {
  undo = []
  redo = []
  zoom = 1
  tx = ty = 0
  ghost = drag = selection = noteMenu = null
}
function gotoPage(n) {
  S.page = n
  resetView()
  save()
  renderBoard()
  controls()
  info()
}
function pageName(p) {
  if (p.kind === 'resource') return p.title
  return {
    blank: en('Blank page', 'Page blanche'),
    example: en('Vertex form', 'Forme canonique'),
    practice: en('Your turn', 'À toi de jouer'),
    review: en('Key ideas', 'À retenir'),
    graph: en('Parabola', 'Parabole')
  }[p.kind]
}
const btn = (a, i, label, cls = 'i', content = '', extra = '', sz = 20) =>
  '<button type="button" class="' +
  cls +
  '" data-a="' +
  a +
  '" aria-label="' +
  esc(label) +
  '" ' +
  (content ? '' : 'data-tip="' + esc(label) + '"') +
  ' ' +
  extra +
  '>' +
  icon(i, sz) +
  content +
  '</button>'
const b = (a, i, label, cls = '') => btn(a, i, label, cls, esc(label))
const vr = '<div class="vr"></div>'
const lessonName = () => S.title || en('Quadratic functions', 'Fonctions du second degré')
const elapsed = () =>
  S.live && S.started
    ? Math.floor((Date.now() - S.started) / 1000)
    : S.started && S.ended
      ? Math.floor((S.ended - S.started) / 1000)
      : 0
const duration = n =>
  (n >= 3600 ? Math.floor(n / 3600) + ':' : '') +
  String(Math.floor(n / 60) % 60).padStart(2, '0') +
  ':' +
  String(n % 60).padStart(2, '0')
function clock() {
  let el = $('#time')
  if (!el) return
  el.classList.toggle('live', !!S.live)
  const text = S.live ? duration(Math.max(0, elapsed())) : en('Not live', 'Hors cours')
  if (el.textContent !== text) el.textContent = text
  el.title = S.live
    ? en('Lesson in progress', 'Cours en direct')
    : en(
        'No lesson running: the board is free for practice.',
        'Aucun cours lancé : le tableau reste libre pour s’entraîner.'
      )
}
setInterval(clock, 1000)
function header() {
  document.documentElement.lang = fr ? 'fr' : 'en'
  $('#head').innerHTML =
    '<div class="brand" aria-label="Amplio Whiteboard"><strong>A</strong>mplio</div>' +
    vr +
    btn(
      'lessonMenu',
      '',
      en('Lesson menu', 'Menu du cours'),
      'title',
      '<span>' + esc(lessonName()) + '</span>' + icon('down', 16)
    ) +
    '<span class="headGap"></span><div class="timer" id="time"></div>' +
    btn(
      'program',
      'curriculum',
      en('Curriculum', 'Programme'),
      'progBtn',
      '<span>' + en('Curriculum', 'Programme') + '</span>'
    ) +
    btn(
      'toggleTheme',
      isNight() ? 'moon' : 'sun',
      isNight()
        ? en('Switch to light theme', 'Passer en thème clair')
        : en('Switch to dark theme', 'Passer en thème sombre')
    ) +
    btn('lang', 'globe', en('Language', 'Langue'), '', (fr ? 'FR' : 'EN') + icon('down', 15)) +
    btn('export', 'download', en('Export', 'Exporter')) +
    vr +
    (S.live
      ? btn(
          'leave',
          'exitDoor',
          en('End lesson', 'Terminer le cours'),
          'end live',
          '<span>' + en('End lesson', 'Terminer') + '</span>'
        )
      : btn(
          'leave',
          'play',
          en('Start the lesson', 'Lancer le cours'),
          'end',
          '<span>' + en('Start lesson', 'Lancer le cours') + '</span>'
        )) +
    // Desktop app only: quit (a browser tab cannot close itself).
    (window.amplioDesktop?.quit
      ? btn('quitApp', 'power', en('Quit Amplio Whiteboard', 'Quitter Amplio Whiteboard'), 'i quitApp')
      : '') +
    btn('rail', 'users', en('Lesson panel', 'Volet du cours'), 'mobile i')
  clock()
}
const toolList = () => [
  ['select', en('Select', 'Sélection'), keyOf('tool-select') || 'A'],
  ['pan', en('Move board', 'Déplacer'), 'V'],
  ['pen', en('Pen', 'Stylo'), keyOf('tool-pen') || 'P'],
  ['marker', en('Highlighter', 'Surligneur'), keyOf('tool-marker') || 'H'],
  [
    'erase',
    en('Eraser', 'Gomme') + ' · ' + (mode === 'area' ? en('Area', 'Zone') : en('Stroke', 'Trait')),
    keyOf('toggleE') || 'E'
  ],
  ['line', en('Shapes', 'Formes'), 'L'],
  ['text', en('Text', 'Texte'), 'T'],
  ['fx', en('Grapher', 'Grapheur'), 'F'],
  ['latex', 'LaTeX', 'R'],
  ['laser', en('Laser pointer', 'Pointeur laser'), 'K']
]
function controls() {
  let p = current(),
    n = S.page
  let pager =
    btn('pages', 'pages', en('Pages', 'Pages'), '', '' + (n + 1) + ' / ' + S.pages.length + icon('down', 15)) +
    vr +
    btn('prev', 'left', en('Previous page', 'Page précédente'), 'i', '', n === 0 ? 'disabled' : '', 17) +
    btn('next', 'right', en('Next page', 'Page suivante'), 'i', '', n === S.pages.length - 1 ? 'disabled' : '', 17) +
    vr +
    btn('add', 'plus', en('New page', 'Nouvelle page'))
  let focused = document.body.classList.contains('focus')
  $('#controls').innerHTML =
    '<div class="float tl">' +
    pager +
    '</div><div class="float tr">' +
    btn('timer', 'clock', en('Exercise timer', 'Minuteur d’exercice')) +
    btn('setup', 'tablet', en('Pen settings', 'Réglages du stylet')) +
    btn('paper', p.paper === 'plain' ? 'blank' : p.paper, en('Board background', 'Fond du tableau')) +
    btn('focus', focused ? 'exit' : 'full', en('Focus mode', 'Mode concentration') + ' (G)') +
    '</div><div class="float tools">' +
    toolList()
      .map(([id, t, k], i) => {
        if (id === 'line' && shapeKinds.includes(tool)) id = tool
        return (
          (i === 2 || i === 5 || i === 8 ? '<hr>' : '') +
          btn('tool-' + id, '', t + ' (' + k + ')', 'i ' + (tool === id ? 'active' : ''), toolArt(id))
        )
      })
      .join('') +
    '</div><div class="float bl">' +
    btn(
      'undo',
      'undo',
      en('Undo', 'Annuler') + ' (' + (keyOf('undo') || 'Ctrl+Z') + ')',
      'i',
      '',
      undo.length ? '' : 'disabled'
    ) +
    btn(
      'redo',
      'redo',
      en('Redo', 'Rétablir') + ' (' + (keyOf('redo') || 'Ctrl+Y') + ')',
      'i',
      '',
      redo.length ? '' : 'disabled'
    ) +
    '</div><div class="float pens">' +
    btn(
      'swap',
      '',
      en('Swap inks', 'Échanger les couleurs') + (keyOf('swap') ? ' (' + keyOf('swap') + ')' : ''),
      'duo',
      '<i style="background:' + shade(alt) + '"></i><b style="background:' + shade(color) + '"></b>' + icon('swap', 15)
    ) +
    vr +
    colors
      .map((c, i) =>
        btn(
          'color-' + i,
          '',
          [
            isNight() ? en('White', 'Blanc') : en('Black', 'Noir'),
            en('Red', 'Rouge'),
            en('Green', 'Vert'),
            en('Blue', 'Bleu')
          ][i] +
            ' (' +
            (i + 1) +
            ')',
          'dot ' + (c === color ? 'sel' : ''),
          '<b style="--swatch:' + shade(c) + '"></b>'
        )
      )
      .join('') +
    '</div><div class="float br">' +
    btn('out', 'minus', en('Zoom out', 'Réduire'), 'i', '', '', 17) +
    btn('fit', '', en('Fit to screen', 'Recentrer'), '', Math.round(zoom * 100) + '%') +
    btn('in', 'plus', en('Zoom in', 'Agrandir'), 'i', '', '', 17) +
    '</div>'
}
function defaultQ() {
  const p = S.pages[S.page]
  if (['example', 'graph', 'practice'].includes(p.kind)) return { h: p.h, k: p.k, newK: p.k === 1 ? -2 : 1 }
  return {
    text: en(
      'What is one idea you can explain in your own words?',
      'Quelle idée peux-tu expliquer avec tes propres mots ?'
    ),
    hint: ''
  }
}
function qtext(q) {
  return (
    q.text ||
    en('If we change ' + (q.k === -q.h ? 'the last ' : ''), 'Si on remplace ' + (q.k === -q.h ? 'le dernier ' : '')) +
      sign(q.k).replace(/ /g, '') +
      en(' to ', ' par ') +
      sign(q.newK).replace(/ /g, '') +
      en(', what is the new vertex?', ', quel est le nouveau sommet ?')
  )
}
function qhint(q) {
  return q.text
    ? q.hint
    : en(
        'Only the vertical shift changes. Keep the same x-coordinate.',
        'Seul le décalage vertical change. Garde la même abscisse.'
      )
}
// Quick check: a question for the lesson, pasted on the board when it is time, or given as homework.
function info() {
  const q = S.question || defaultQ()
  sidebarHeader()
  const box = $('#info')
  if (side === 'shelf') {
    showShelf()
    return
  }
  const card =
    '<div class="card"><div class="spread"><h3>' +
    icon('bolt', 20) +
    en('Quick check', 'Question flash') +
    '</h3>' +
    btn('edit', 'pen', en('Edit question', 'Modifier la question'), 'i', '', '', 17) +
    '</div><p>' +
    esc(qtext(q)) +
    '</p>' +
    b('askBoard', 'plus', en('Put on the board', 'Poser au tableau'), 'primary wide') +
    b('review:tasks', 'book', en('Set as homework', 'Donner en devoir'), 'wide subtle followUp') +
    '</div>'
  box.innerHTML = pageNavigator() + card + planPreview()
  refreshMiniatures()
}
function all() {
  header()
  controls()
  renderBoard()
  info()
  renderTimer()
}
// Another tab of the same notebook saved: follow its board.
window.onstorage = e => {
  if (syncWorkspace(e)) return
  if (e.key !== KEY || !e.newValue) return
  const old = S
  S = JSON.parse(e.newValue)
  saveWait = null
  pageChanged()
  if (JSON.stringify(old.pages) !== JSON.stringify(S.pages) || old.page !== S.page) {
    if (old.page !== S.page || old.started !== S.started) resetView()
    else if (JSON.stringify(old.pages[old.page]) !== JSON.stringify(S.pages[S.page])) {
      undo = []
      redo = []
    }
    renderBoard()
    controls()
  }
  if (old.page === S.page && S.pages.length === old.pages.length) refreshMiniatures(true)
  header()
  if (
    S.pages.length !== old.pages.length ||
    old.pages[S.page]?.kind !== S.pages[S.page]?.kind ||
    JSON.stringify([S.page, S.question]) !== JSON.stringify([old.page, old.question])
  )
    info()
}
const pop = $('#pop'),
  modal = $('#modal')
function hidePop() {
  pop.hidden = true
  pop.innerHTML = ''
}
function menu(el, items, extra = '') {
  let r = el.getBoundingClientRect()
  pop.innerHTML = items.map(([a, i, l, chosen]) => b(a, i, l, chosen ? 'chosen' : '')).join('') + extra
  pop.hidden = false
  pop.style.left = clamp(r.left, 8, innerWidth - pop.offsetWidth - 8) + 'px'
  pop.style.top =
    (r.bottom + pop.offsetHeight + 12 < innerHeight ? r.bottom + 6 : Math.max(6, r.top - pop.offsetHeight - 6)) + 'px'
}
function dialog(title, contents, submit, fn) {
  hidePop()
  modal.innerHTML =
    '<div class="spread"><h2>' +
    esc(title) +
    '</h2>' +
    btn('close', 'close', en('Close', 'Fermer')) +
    '</div><form class="stack">' +
    contents +
    (submit ? '<button class="primary">' + submit + '</button>' : '') +
    '</form>'
  if (!modal.open) modal.showModal()
  modal.querySelector('form').onsubmit = e => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    modal.close()
    fn?.(data)
  }
  modal.querySelector('input:not([type=checkbox]),textarea')?.focus()
}
// A click beside a window closes it, unless it is a form waiting for Save (typed text would be lost).
let downOutside = false
const outsideModal = e => {
  const r = modal.getBoundingClientRect()
  return e.target === modal && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
}
modal.addEventListener('pointerdown', e => (downOutside = outsideModal(e)))
modal.addEventListener('click', e => {
  if (downOutside && outsideModal(e) && !modal.querySelector(':scope>form.stack>button.primary:last-child'))
    modal.close()
  downOutside = false
})
const field = (key, label, value = '', attrs = 'required maxlength="90"') =>
  '<label>' + label + '<input name="' + key + '" value="' + esc(value) + '" ' + attrs + '></label>'
// ——— Export: the PDF of every page or the PNG of the current one, on light or dark paper, with the page's lines ———
const exportKey = rootKey + 'export'
let exportPref = { look: 'day', paper: true, ...readLocal(exportKey, {}) },
  lastPng = null
// Choices of the export window (kept for the next export, and for "End and save as PDF").
function exportOptions() {
  const look = modal.querySelector('[name=look]:checked')?.value,
    paper = modal.querySelector('[name=paper]')
  if (look || paper) {
    exportPref = {
      look: look === 'night' ? 'night' : look ? 'day' : exportPref.look,
      paper: paper ? paper.checked : exportPref.paper
    }
    writeLocal(exportKey, exportPref)
  }
  return exportPref
}
function exportPage() {
  const o = exportPref,
    look = (v, label) =>
      '<label class="exportLook"><input type="radio" name="look" value="' +
      v +
      '"' +
      (o.look === v ? ' checked' : '') +
      '><i class="' +
      v +
      '" aria-hidden="true"><b>x²</b></i>' +
      label +
      '</label>'
  dialog(
    en('Download lesson', 'Télécharger le cours'),
    '<p>' +
      esc(lessonName()) +
      ' · ' +
      S.pages.length +
      ' pages</p><div class="exportLooks" role="radiogroup" aria-label="' +
      en('Paper', 'Fond') +
      '">' +
      look('day', en('Light paper', 'Fond clair')) +
      look('night', en('Dark paper', 'Fond sombre')) +
      '</div><label class="rubCheck"><input type="checkbox" name="paper"' +
      (o.paper ? ' checked' : '') +
      '>' +
      en('Lines, grid or dots of each page', 'Lignes, quadrillage ou points de chaque page') +
      '</label><small>' +
      en(
        'Includes the drawings of every page. Your tutor notes stay out of it.',
        'Les dessins de toutes les pages sont inclus. Tes notes de prof restent en dehors.'
      ) +
      '</small>' +
      b('print', 'download', en('Print / Save as PDF', 'Imprimer / Enregistrer en PDF'), 'primary') +
      b('png', 'download', en('Current board as PNG', 'Tableau actuel en PNG'), 'subtle')
  )
  modal.querySelector('form').onchange = exportOptions
  modal.querySelector('[data-a=print]').focus()
}
function bounds(p) {
  let x = 0,
    y = 0,
    r = 1000,
    b = 650
  for (let o of p.items)
    for (let [u, v] of o.pts) {
      x = Math.min(x, u - 30)
      y = Math.min(y, v - 50)
      r = Math.max(r, u + 30 + (o.type === 'text' ? o.text.length * (18 + o.w) : 0))
      b = Math.max(b, v + 30)
    }
  return [x, y, r - x, b - y]
}
// Everything drawn while exporting follows the chosen paper, not the theme on screen.
function withLook(look, fn) {
  const was = exportLook
  exportLook = look
  try {
    return fn()
  } finally {
    exportLook = was
  }
}
// Paper of an exported page in board units: the lines, grid or dots of the board at its usual zoom (zoom 1,
// not moved), so the writing sits on the lines as it did on screen.
function paperSvg(p, [x, y, w, h], dark, id) {
  const kind = p.paper || 'dots'
  if (kind === 'plain' || p.kind === 'resource') return ''
  const s0 = scale / zoom,
    ox0 = ox - tx + (scale - s0) * 500,
    oy0 = oy - ty + (scale - s0) * 325,
    X0 = -ox0 / s0,
    Y0 = -oy0 / s0,
    f = v => Math.round(v * 1000) / 1000
  const t = f((kind === 'lines' ? 30 : 22) / s0)
  let tile
  if (kind === 'lines')
    tile =
      '<rect width="' +
      t +
      '" height="' +
      f((dark ? 1 : 1.5) / s0) +
      '" fill="' +
      (dark ? '#313131' : '#93a5b9') +
      '" fill-opacity="' +
      (dark ? 1 : 0.5) +
      '"/>'
  else if (kind === 'grid') {
    const lw = f(1 / s0),
      c = dark ? '#313131' : '#aab8c7',
      o = dark ? 1 : 0.5
    tile =
      '<rect width="' +
      t +
      '" height="' +
      lw +
      '" fill="' +
      c +
      '" fill-opacity="' +
      o +
      '"/><rect width="' +
      lw +
      '" height="' +
      t +
      '" fill="' +
      c +
      '" fill-opacity="' +
      o +
      '"/>'
  } else
    tile =
      '<circle cx="' +
      f(t / 2) +
      '" cy="' +
      f(t / 2) +
      '" r="' +
      f(1.25 / s0) +
      '" fill="' +
      (dark ? '#3d3d3d' : '#bfbab4') +
      '"/>'
  return (
    '<defs><pattern id="' +
    id +
    '" patternUnits="userSpaceOnUse" x="' +
    f(X0) +
    '" y="' +
    f(Y0) +
    '" width="' +
    t +
    '" height="' +
    t +
    '">' +
    tile +
    '</pattern></defs><rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="url(#' +
    id +
    ')"/>'
  )
}
// Background, paper and printed page (vector), for the box of the page.
function pageBack(p, box, o, id) {
  const dark = o.look === 'night',
    [x, y, w, h] = box
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    (dark ? '#141414' : '#ffffff') +
    '"/>' +
    (o.paper ? paperSvg(p, box, dark, id) : '') +
    themedArt(p)
  )
}
// Drawings of a page at s pixels per board unit, on a transparent canvas laid over the page.
function inkLayer(p, [x, y, w, h], s, dark) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * s))
  c.height = Math.max(1, Math.round(h * s))
  const g = c.getContext('2d')
  g.shaded = dark
  g.scale(s, s)
  g.translate(-x, -y)
  for (const o of p.items) draw(g, o)
  return c
}
async function printLesson() {
  if (!(await prepareImages(S.pages))) return
  const o = exportOptions()
  modal.close()
  const day = new Date().toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  let doc = document.createElement('div')
  doc.id = 'print'
  doc.className = o.look
  withLook(o.look, () => {
    for (let [i, p] of S.pages.entries()) {
      const box = bounds(p),
        [x, y, w, h] = box,
        s = Math.min(2.5, 3800 / Math.max(w, h))
      const ink = inkLayer(p, box, s, o.look === 'night').toDataURL()
      doc.insertAdjacentHTML(
        'beforeend',
        '<section><div class="spread"><b>Amplio Whiteboard · ' +
          esc(lessonName()) +
          '</b><span>' +
          esc(day) +
          ' · ' +
          (i + 1) +
          ' / ' +
          S.pages.length +
          '</span></div><svg viewBox="' +
          box.join(' ') +
          '" preserveAspectRatio="xMidYMid meet">' +
          pageBack(p, box, o, 'paper' + i) +
          '<image href="' +
          ink +
          '" x="' +
          x +
          '" y="' +
          y +
          '" width="' +
          w +
          '" height="' +
          h +
          '"/></svg></section>'
      )
    }
  })
  $('#print')?.remove()
  document.body.append(doc)
  // The desktop app saves the PDF straight to a file; a browser opens its print dialog (Save as PDF).
  if (window.amplioDesktop)
    Promise.all(
      [...doc.querySelectorAll('image')].map(
        i =>
          new Promise(r => {
            const im = new Image()
            im.onload = im.onerror = r
            im.src = i.getAttribute('href')
          })
      )
    )
      .then(() => document.fonts?.ready)
      .then(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 120))))
      .then(() => amplioDesktop.savePDF('Amplio Whiteboard - ' + lessonName()))
      .then(r => {
        if (r?.ok) toast(en('PDF saved', 'PDF enregistré'))
      })
      .catch(() => toast(en('PDF export failed', 'Export PDF impossible')))
  else window.print()
}
async function png() {
  if (!(await prepareImages([current()]))) return
  const o = exportOptions()
  modal.close()
  let p = current(),
    box = bounds(p),
    [, , w, h] = box,
    s = Math.min(2, 4000 / Math.max(w, h))
  let c = document.createElement('canvas')
  c.width = Math.round(w * s)
  c.height = Math.round(h * s)
  let g = c.getContext('2d')
  try {
    const enc = async path => {
      let blob = await (await fetch(path)).blob()
      return new Promise((resolve, reject) => {
        let r = new FileReader()
        r.onload = () => resolve(r.result)
        r.onerror = reject
        r.readAsDataURL(blob)
      })
    }
    const [f1, f2] = await Promise.all(['Caveat_400Regular.ttf', 'Caveat_700Bold.ttf'].map(enc))
    const back = withLook(o.look, () => pageBack(p, box, o, 'paper'))
    let svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      c.width +
      '" height="' +
      c.height +
      '" viewBox="' +
      box.join(' ') +
      '"><style>@font-face{font-family:Note;src:url(' +
      f1 +
      ')}@font-face{font-family:Note;src:url(' +
      f2 +
      ');font-weight:700}text{font-variant-numeric:lining-nums}</style>' +
      back +
      '</svg>'
    let img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    await img.decode()
    g.drawImage(img, 0, 0, c.width, c.height)
    g.drawImage(
      withLook(o.look, () => inkLayer(p, box, s, o.look === 'night')),
      0,
      0
    )
    lastPng = c
    let url = c.toDataURL(),
      file =
        'Amplio-Whiteboard-' +
        String(lessonName())
          .replace(/[\\/:*?"<>|]+/g, ' ')
          .trim()
          .slice(0, 60) +
        '-' +
        (S.page + 1) +
        '.png'
    dialog(
      en('Board preview', 'Aperçu du tableau'),
      '<img class="pngPreview" alt="Amplio Whiteboard" src="' +
        url +
        '"><div class="row pngActs"><a class="savepng" href="' +
        url +
        '" download="' +
        esc(file) +
        '">' +
        icon('download', 18) +
        en('Download PNG', 'Télécharger le PNG') +
        '</a>' +
        (navigator.clipboard?.write && window.ClipboardItem
          ? b('pngCopy', 'copy', en('Copy the image', 'Copier l’image'), 'subtle')
          : '') +
        '</div><small>' +
        en(
          'A copied image can be pasted straight into the Zoom chat or an e-mail.',
          'Une image copiée se colle directement dans le chat Zoom ou un e-mail.'
        ) +
        '</small>'
    )
  } catch {
    toast(en('PNG failed. Try Print / PDF instead.', 'Erreur PNG. Essaie le PDF.'))
  }
}
function copyPng() {
  if (!lastPng) return
  lastPng.toBlob(
    blob =>
      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(
        () => toast(en('Image copied', 'Image copiée')),
        () =>
          toast(
            en(
              'Copy refused by the browser: download the PNG instead.',
              'Copie refusée par le navigateur : télécharge le PNG.'
            )
          )
      ),
    'image/png'
  )
}
function summary() {
  dialog(
    en('Last lesson', 'Dernier cours'),
    '<p>' +
      esc(lessonName()) +
      (S.started && S.ended ? ' · ' + duration(elapsed()) : '') +
      '</p><small>' +
      en(
        'Your board is saved in this browser. Save it as PDF to send it by e-mail.',
        'Le tableau est enregistré dans ce navigateur. Enregistre-le en PDF pour l’envoyer par e-mail.'
      ) +
      '</small>' +
      b('print', 'download', en('Print / Save as PDF', 'Imprimer / PDF'), 'primary') +
      b('restart', 'plus', en('New lesson', 'Nouveau cours'), 'subtle')
  )
}
function endLesson(exportAfter) {
  S.live = false
  S.ended = Date.now()
  pauseIfActive()
  save()
  header()
  toast(
    en('Lesson ended · ', 'Cours terminé · ') +
      duration(elapsed()) +
      en(' · the board stays open for practice', ' · le tableau reste libre pour s’entraîner')
  )
  if (exportAfter) printLesson()
}
function action(a, el) {
  hidePop()
  closeTools()
  $('#tip')?.remove()
  if (placing && ['thin', 'thick', 'in', 'out'].includes(a))
    return scalePlacing(a === 'thin' || a === 'out' ? 1 / 1.12 : 1.12)
  if (a === 'splitGraph') return splitPlacing()
  if (a.startsWith('note:')) return noteAction(a)
  if (a.startsWith('course:')) return openCourse(a.slice(7))
  if (a.startsWith('sel:')) return selectionAction(a)
  if (a.startsWith('txt:')) return textAction(a)
  // With a selection, S / D and the ink colours act on it.
  if (selection && (a === 'thin' || a === 'thick'))
    return selectionAction(
      selection.items.some(o => o.type === 'pen' || shapeKinds.includes(o.type))
        ? 'sel:' + a
        : a === 'thin'
          ? 'sel:smaller'
          : 'sel:bigger'
    )
  if (selection && /^color-\d$/.test(a)) return selectionAction('sel:color:' + a.slice(6))
  if (a.startsWith('lib:')) {
    libraryAction(a, el)
    return
  }
  if (a.startsWith('prog:')) return programAction(a)
  if (a.startsWith('app:')) return appAction(a)
  if (adjustTool(a)) return
  if (a === 'timeTone') return timeTone()
  if (a.startsWith('tint:')) return setTint(+a.split(':')[1])
  if (/^(visit|toggle|new|edit|remove|review):/.test(a) && plannerAction(a)) return
  if (a.startsWith('theme:')) return setLook(a.slice(6))
  if (['timer', 'pauseClock', 'moreClock', 'stopClock'].includes(a) || a.startsWith('minutes:')) return timerAction(a)
  if (a.startsWith('sym-')) {
    const i = modal.querySelector('input')
    i.setRangeText(a.slice(4), i.selectionStart, i.selectionEnd, 'end')
    i.focus()
    return
  }
  if (a.startsWith('page-')) {
    $('#rail').classList.remove('open')
    return gotoPage(+a.slice(5))
  }
  if (a.startsWith('paper-')) return modify(p => (p.paper = a.slice(6)))
  if (a.startsWith('width-')) {
    width = +a.slice(6)
    savePen()
    controls()
    return
  }
  if (a.startsWith('color-')) {
    pick(colors[+a.slice(6)])
    if (tool !== 'text' && !shapeKinds.includes(tool)) tool = 'pen'
    controls()
    layout()
    return
  }
  if (a.startsWith('tool-')) {
    let id = a.slice(5)
    if (id === 'fx') return geoOpen()
    if (id === 'latex') toast(en('Drag a box around the formula.', 'Encadre la formule au stylet.'))
    if (id === 'erase' && el && tool === 'erase') return showTools(el, id)
    hideCursor()
    if (shapeKinds.includes(id) && el) return showTools(el, id)
    tool = id
    controls()
    layout()
    return
  }
  if (a.startsWith('tool2-')) return action('tool-' + a.slice(6))
  switch (a) {
    case 'close':
      modal.close()
      break
    case 'selectAll':
      selectAll()
      break
    case 'deleteSelection':
      if (selection) deleteSelection()
      break
    case 'copyTex':
      copyTex()
      break
    case 'modelImport':
      pickModel()
      break
    case 'swap':
      swap()
      break
    case 'thin':
      adjust(-1)
      break
    case 'thick':
      adjust(1)
      break
    case 'area':
    case 'stroke':
      mode = a
      savePen()
      controls()
      layout()
      toast(mode === 'area' ? en('Area eraser', 'Gomme par zone') : en('Stroke eraser', 'Gomme par trait'))
      break
    case 'themes':
      themes()
      break
    case 'toggleTheme':
      setLook(isNight() ? 'day' : 'night')
      break
    case 'plotTex':
      texGraphPlace()
      break
    case 'roster':
      roster()
      break
    case 'createProfile':
      editPerson(true)
      break
    case 'editProfile':
      editPerson()
      break
    case 'deleteProfile':
      deletePerson()
      break
    case 'plan':
      planDialog()
      break
    case 'privacy':
      privacy()
      break

    case 'lang':
      menu(el, [
        ['en', '', 'English', !fr],
        ['fr', '', 'Français', fr]
      ])
      break
    case 'en':
    case 'fr':
      fr = a === 'fr'
      sessionStorage.setItem('lang', a)
      all()
      break
    case 'rail':
      el.classList.toggle('active', $('#rail').classList.toggle('open'))
      break
    case 'undo':
      historyStep(undo, redo)
      break
    case 'redo':
      historyStep(redo, undo)
      break
    case 'add':
      S.pages.push(blank())
      gotoPage(S.pages.length - 1)
      break
    case 'pages':
      menu(
        el,
        S.pages
          .map((p, i) => ['page-' + i, 'blank', i + 1 + '  ·  ' + pageName(p), i === S.page])
          .concat([
            ['add', 'plus', en('New page', 'Nouvelle page')],
            ['clear', 'erase', en('Clear this page', 'Effacer cette page')],
            ['delPage', 'trash', en('Delete this page', 'Supprimer cette page')]
          ])
      )
      break
    case 'prev':
    case 'next':
      gotoPage(clamp(S.page + (a === 'next' ? 1 : -1), 0, S.pages.length - 1))
      break
    // Clearing a page removes what was drawn or pasted on it; the page stays, with its PDF page and its paper.
    case 'clear':
      dialog(
        en('Clear page?', 'Effacer la page ?'),
        '<p>' +
          en(
            'Your drawings, texts and pasted items are removed; the page and its background stay. You can undo this until you switch pages.',
            'Tes dessins, textes et éléments collés sont retirés ; la page et son fond restent. Tu peux annuler avant de changer de page.'
          ) +
          '</p>',
        en('Clear', 'Effacer'),
        () => {
          if (textEditing) textCancel()
          modify(p => {
            p.items = []
          })
        }
      )
      break
    case 'delPage': {
      const n = S.page
      dialog(
        en('Delete page ' + (n + 1) + '?', 'Supprimer la page ' + (n + 1) + ' ?'),
        '<p>' +
          esc(pageName(current())) +
          '</p><small>' +
          en(
            'The page and everything on it are removed from this lesson. This cannot be undone.',
            'La page et tout son contenu sont retirés du cours. Ce n’est pas annulable.'
          ) +
          '</small>',
        en('Delete page', 'Supprimer la page'),
        () => {
          if (textEditing) textCancel()
          S.pages.splice(n, 1)
          if (!S.pages.length) S.pages.push(blank())
          gotoPage(Math.min(n, S.pages.length - 1))
          toast(en('Page deleted', 'Page supprimée'))
        }
      )
      break
    }
    case 'in':
    case 'out':
    case 'fit':
      changeZoom(a === 'in' ? 0.15 : a === 'out' ? -0.15 : 0)
      break
    case 'paper':
      menu(
        el,
        [
          ['paper-dots', 'dots', en('Dots', 'Points')],
          ['paper-grid', 'grid', en('Grid', 'Quadrillage')],
          ['paper-lines', 'lines', en('Lines', 'Lignes')],
          ['paper-plain', 'blank', en('Plain', 'Uni')]
        ].map(v => [...v, current().paper === v[0].slice(6)])
      )
      break
    case 'width':
      menu(
        el,
        sizes
          .map((n, i) => ['width-' + n, 'pen', n + ' px', width === n])
          .concat([['setup', 'settings', en('Pen settings', 'Réglages du stylo')]])
      )
      break
    case 'focus':
      document.body.classList.toggle('focus')
      controls()
      layout()
      break

    case 'settings':
    case 'lessonMenu':
      menu(el, [
        ['roster', 'users', en('My students', 'Mes élèves')],
        ['plan', 'book', en('Study plan', 'Objectifs et devoirs')],
        ['themes', 'sun', en('Appearance', 'Apparence')],
        ['privacy', 'lock', en('Local data', 'Confidentialité')],
        ['about', 'help', en('How to try Amplio Whiteboard', 'Découvrir Amplio Whiteboard')],
        ['setup', 'settings', en('Pen & shortcuts', 'Stylo et raccourcis')],
        ['rename', 'pen', en('Rename lesson', 'Renommer le cours')],
        ['export', 'download', en('Download lesson', 'Télécharger le cours')],
        S.live
          ? ['leave', 'exitDoor', en('End lesson', 'Terminer le cours')]
          : ['leave', 'play', en('Start the lesson', 'Lancer le cours')],
        ...(S.ended && !S.live ? [['summary', 'clock', en('Last lesson', 'Dernier cours')]] : [])
      ])
      break
    case 'about':
      dialog(
        en('Teaching with Amplio Whiteboard', 'Enseigner avec Amplio Whiteboard'),
        '<p>' +
          en(
            'Hover over a tool for its options. B writes, E erases, X swaps the last two inks. R selects handwritten maths. Ctrl+A selects the whole drawing so you can move or delete it.',
            'Survole un outil pour ses réglages. B écrit, E gomme, X alterne les deux dernières encres. R encadre une formule manuscrite. Ctrl+A sélectionne tout le dessin pour le déplacer ou l’effacer.'
          ) +
          '</p><p>' +
          en(
            'In Zoom, share this window. At the end, save the lesson as PDF and send it by e-mail.',
            'Dans Zoom, partage cette fenêtre. À la fin, enregistre le cours en PDF et envoie-le par e-mail.'
          ) +
          '</p><div class="stack installBox">' +
          installPanel() +
          '</div><a class="roadmap" href="mvp.html" target="_blank" rel="noopener">' +
          en('Teaching guide and MVP plan (FR)', 'Guide de séance et plan du MVP') +
          '</a>'
      )
      break
    case 'setup':
      setup()
      break
    case 'rename':
      dialog(
        en('Lesson title', 'Titre du cours'),
        field('name', en('Title', 'Titre'), lessonName(), 'required maxlength="52"'),
        en('Save', 'Enregistrer'),
        v => {
          S.title = v.name.trim()
          save()
          header()
        }
      )
      break
    case 'lesson':
    case 'shelf':
      side = a
      info()
      break
    case 'program':
      if (modal.open && modal.querySelector('.progShell')) modal.close()
      else showProgram()
      break
    case 'railToggle':
      railPref.hidden = !railPref.hidden
      writeLocal(railKey, railPref)
      applyRail()
      break
    case 'edit': {
      let q = S.question || defaultQ()
      dialog(
        en('Edit quick check', 'Modifier la question'),
        '<label>' +
          en('Question', 'Question') +
          '<textarea required name="q" maxlength="400">' +
          esc(qtext(q)) +
          '</textarea></label>' +
          field('hint', en('Optional hint', 'Indice facultatif'), qhint(q), 'maxlength="200"') +
          '<small>' +
          en('Custom questions are reviewed together.', 'Les questions personnalisées se corrigent ensemble.') +
          '</small>' +
          b('defaultQ', 'undo', en('Use suggested question', 'Question suggérée'), 'subtle'),
        en('Save question', 'Enregistrer'),
        v => {
          S.question = { text: v.q, hint: v.hint }
          save()
          info()
        }
      )
      break
    }
    case 'defaultQ':
      modal.close()
      S.question = null
      save()
      info()
      break
    case 'askBoard':
      if (placing) dropPlacing()
      startPlacing(makeNote(en('Quick check', 'Question flash'), qtext(S.question || defaultQ()), 'question'), true)
      break
    case 'export':
      exportPage()
      break
    case 'print':
      printLesson()
      break
    case 'png':
      png()
      break
    case 'pngCopy':
      copyPng()
      break
    case 'leave':
      if (!S.live) {
        S.live = true
        S.started = Date.now()
        S.ended = null
        save()
        header()
        toast(en('Lesson started · the clock is running', 'Cours lancé · le chrono tourne'))
        break
      }
      dialog(
        en('End this lesson?', 'Terminer ce cours ?'),
        '<p>' +
          en(
            'The clock stops. The board stays open, so you can keep drawing or practise.',
            'Le chrono s’arrête. Le tableau reste ouvert : tu peux continuer à dessiner ou t’entraîner.'
          ) +
          '</p>' +
          b('endExport', 'download', en('End and save as PDF', 'Terminer et enregistrer en PDF'), 'subtle'),
        en('End lesson', 'Terminer'),
        () => endLesson(false)
      )
      break
    case 'endExport':
      modal.close()
      endLesson(true)
      break
    case 'quitApp':
      // Everything is saved first; during a lesson, a question avoids quitting by mistake.
      if (!S.live) {
        flushSave()
        amplioDesktop.quit()
        break
      }
      dialog(
        en('Quit during the lesson?', 'Quitter pendant le cours ?'),
        '<p>' +
          en(
            'The board is saved. The lesson clock keeps its start time for the next opening.',
            'Le tableau est enregistré. Le chrono du cours garde son heure de début pour la prochaine ouverture.'
          ) +
          '</p>',
        en('Quit', 'Quitter'),
        () => {
          flushSave()
          amplioDesktop.quit()
        }
      )
      break
    case 'summary':
      summary()
      break
    case 'restart':
      dialog(
        en('Start a new lesson?', 'Commencer un nouveau cours ?'),
        '<p>' +
          en(
            'This replaces the saved board. Download a copy first if needed.',
            'Le tableau sera remplacé. Télécharge d’abord une copie si nécessaire.'
          ) +
          '</p>' +
          field('title', en('Title', 'Titre'), '') +
          '<label><input type="checkbox" name="example"> ' +
          en('Include the example', 'Inclure l’exemple') +
          '</label>',
        en('Start', 'Démarrer'),
        v => {
          setExercise(null)
          clearSheets(S.pages)
          const wasLive = S.live
          S = initial()
          if (wasLive) {
            S.live = true
            S.started = Date.now()
          }
          S.title = v.title
          if (!v.example) S.pages = [blank()]
          resetView()
          save()
          all()
        }
      )
      break
  }
}
document.addEventListener('click', e => {
  let el = e.target.closest('[data-a]')
  if (el?.closest('.tools') && Date.now() < ignoreClick) {
    ignoreClick = 0
    return
  }
  if (el) action(el.dataset.a, el)
  else if (!pop.contains(e.target)) hidePop()
  if (!$('#rail').contains(e.target) && !el?.closest('.mobile') && room.contains(e.target))
    $('#rail').classList.remove('open')
})
document.addEventListener('keydown', e => {
  if (modal.open || e.target.matches('input,textarea,select')) return
  if (penKey(e) || drag) return
  let k = e.key.toLowerCase(),
    a = ''
  if (placing && ['escape', 'enter', 'delete', 'backspace'].includes(k)) {
    e.preventDefault()
    k === 'enter' ? dropPlacing() : k === 'escape' ? cancelPlacing() : removePlacing()
    return
  }
  if (k === 'escape') {
    if (selection) clearSelection()
    else if (!fly.hidden) closeTools()
    else if (!pop.hidden) hidePop()
    else if (document.body.classList.contains('focus')) action('focus')
    else $('#rail').classList.remove('open')
    return
  }
  if (k === ' ' && !e.target.matches('button')) {
    spaceKey = true
    e.preventDefault()
    return
  }
  if (e.ctrlKey || e.metaKey)
    a = k === 'z' && e.shiftKey ? 'redo' : k === 'a' && !e.shiftKey && !e.altKey ? 'selectAll' : ''
  else if (selection && (k === 'delete' || k === 'backspace')) a = 'deleteSelection'
  else if (!e.altKey) {
    let t = toolList().find(i => i[2].toLowerCase() === k)
    a = t
      ? 'tool-' + t[0]
      : /^[1-4]$/.test(k)
        ? 'color-' + (Number(k) - 1)
        : { p: 'tool-pen', g: 'focus', 0: 'fit', '+': 'in', '-': 'out', '?': 'setup' }[k]
  }
  if (a) {
    e.preventDefault()
    action(a)
  }
})
onkeyup = e => {
  if (e.key === ' ') spaceKey = false
}
onblur = () => (spaceKey = false)
let tipTimer
document.addEventListener('pointerover', e => {
  let el = e.target.closest('[data-tip]')
  if (!el || e.pointerType === 'touch' || modal.open) return
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => {
    if (!el.isConnected || !el.matches(':hover')) return
    $('#tip')?.remove()
    let t = document.createElement('div')
    t.textContent = el.dataset.tip
    t.id = 'tip'
    document.body.append(t)
    let r = el.getBoundingClientRect()
    t.style.left = clamp(r.x + r.width / 2 - t.offsetWidth / 2, 6, innerWidth - t.offsetWidth - 6) + 'px'
    t.style.top = (r.top > 60 ? r.top - t.offsetHeight - 7 : r.bottom + 7) + 'px'
  }, 420)
})
document.addEventListener('pointerout', () => {
  clearTimeout(tipTimer)
  $('#tip')?.remove()
})
// Right panel: the arrow folds it away, dragging its left edge resizes it. Both persist; the board relayouts.
const railKey = rootKey + 'rail'
let railPref = readLocal(railKey, { w: 0, hidden: false })
function applyRail() {
  document.body.classList.toggle('railHidden', !!railPref.hidden)
  const w = railPref.w ? clamp(railPref.w, 260, Math.max(260, Math.min(640, innerWidth * 0.5))) : 0
  if (w) document.documentElement.style.setProperty('--rail', w + 'px')
  else document.documentElement.style.removeProperty('--rail')
  const t = $('#railToggle'),
    label = railPref.hidden
      ? en('Show the side panel', 'Afficher le volet')
      : en('Hide the side panel', 'Masquer le volet')
  t.innerHTML = icon(railPref.hidden ? 'left' : 'right', 15)
  t.setAttribute('aria-label', label)
  t.dataset.tip = label
}
$('#railEdge').onpointerdown = e => {
  if (e.target.closest('button') || e.button !== 0) return
  e.preventDefault()
  const edge = e.currentTarget
  edge.setPointerCapture(e.pointerId)
  edge.classList.add('dragging')
  if (railPref.hidden) {
    railPref.hidden = false
    applyRail()
  }
  edge.onpointermove = m => {
    railPref.w = Math.round(clamp(innerWidth - m.clientX, 260, Math.min(640, innerWidth * 0.5)))
    applyRail()
  }
  edge.onpointerup = edge.onpointercancel = () => {
    edge.onpointermove = edge.onpointerup = edge.onpointercancel = null
    edge.classList.remove('dragging')
    writeLocal(railKey, railPref)
  }
}
$('#railEdge').ondblclick = e => {
  if (e.target.closest('button')) return
  railPref.w = 0
  writeLocal(railKey, railPref)
  applyRail()
}
addEventListener('resize', applyRail)
applyRail()
new ResizeObserver(() => {
  layout()
  positionTimer()
}).observe(room)
document.fonts.ready.then(paint)
all()
