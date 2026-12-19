let snapLines = readLocal(rootKey + 'snap', true),
  hoverTimeout,
  hideTimeout,
  hoverTrigger,
  markerWidth = 18,
  markerAuto = readLocal(rootKey + 'markerAuto', true) !== false,
  markerHue = readLocal(rootKey + 'markerHue', '#ffd21f') || '#ffd21f',
  laserHue = readLocal(rootKey + 'laserHue', '#fa423c') || '#fa423c',
  laserTrail = readLocal(rootKey + 'laserTrail', true) !== false
// Eraser: half-size in screen pixels, set by a slider (the smallest by default).
const fly = $('#fly'),
  RUB_MIN = 4,
  RUB_MAX = 40
function closeTools() {
  clearTimeout(hoverTimeout)
  clearTimeout(hideTimeout)
  hideTimeout = null
  armedTool = null
  fly.hidden = true
  hoverTrigger = null
}
function showTools(el, id) {
  if (!el?.isConnected || drag || modal.open) return
  hidePop()
  closeTools()
  $('#tip')?.remove()
  let title = el.getAttribute('aria-label'),
    html = '',
    group = t => '<small>' + esc(t) + '</small>'
  const option = (act, ico, text, chosen) => b(act, ico, text, chosen ? 'chosen' : '')
  const weights = (list, active, op) =>
    '<div class="weights">' +
    list
      .map(
        w =>
          '<button type="button" class="' +
          (w === active ? 'chosen' : '') +
          '" data-a="' +
          op +
          w +
          '" aria-label="' +
          w +
          ' px"><i style="height:' +
          Math.min(15, w) +
          'px"></i>' +
          w +
          '</button>'
      )
      .join('') +
    '</div>'
  if (id === 'erase') {
    // The eraser itself, a box for whole strokes (round, takes whole strokes) or not (square, cuts where it passes), its size.
    html =
      '<div class="rubHead">' +
      toolArt('erase') +
      '<span>' +
      (mode === 'stroke'
        ? en('Takes whole strokes', 'Efface les traits entiers')
        : en('Cuts where it passes', 'Efface là où elle passe')) +
      '</span></div><label class="rubCheck"><input type="checkbox" id="rubStroke"' +
      (mode === 'stroke' ? ' checked' : '') +
      '> ' +
      en('Whole stroke', 'Trait entier') +
      '</label><label>' +
      en('Size', 'Taille') +
      ' <output>' +
      2 * radius +
      ' px</output><input type="range" min="' +
      RUB_MIN +
      '" max="' +
      RUB_MAX +
      '" value="' +
      radius +
      '" id="rubSize"></label>'
  } else if (id === 'pen') {
    html +=
      group(en('Width in pixels', 'Épaisseur en pixels')) +
      weights(sizes, width, 'nib:') +
      '<label>' +
      en('Smoothing', 'Lissage') +
      ' <output>' +
      Math.round(smooth * 100) +
      ' %</output><input type="range" min="0" max="100" value="' +
      Math.round(smooth * 100) +
      '" id="quickSmooth"></label>' +
      option('setup', 'tablet', 'XP-Pen Deco 01 V3')
  } else if (id === 'marker') {
    html =
      group(en('Colour', 'Couleur')) +
      '<div class="weights">' +
      markerHues
        .map(
          ([col, n]) =>
            '<button class="' +
            (markerHue === col ? 'chosen' : '') +
            '" data-a="markerColor:' +
            col +
            '" aria-label="' +
            n() +
            '"><i style="background:' +
            col +
            ';height:17px;width:17px;border-radius:4px"></i></button>'
        )
        .join('') +
      '</div>' +
      group(en('Width in pixels', 'Épaisseur en pixels')) +
      weights([10, 14, 18, 26], markerAuto ? -1 : markerWidth, 'highlight:') +
      option('markerAuto', 'check', en('Size from the handwriting', 'Taille selon l’écriture'), markerAuto) +
      group(en('A nearly straight stroke is straightened.', 'Un trait presque droit est redressé.'))
  } else if (shapeKinds.includes(id)) {
    html =
      option('tool2-line', 'line', en('Line', 'Segment'), tool === 'line') +
      option('tool2-rect', 'rect', 'Rectangle', tool === 'rect') +
      option('tool2-circle', 'circle', 'Ellipse', tool === 'circle') +
      option('tool2-tri', 'tri', 'Triangle', tool === 'tri') +
      option('tool2-rtri', 'rtri', en('Right triangle', 'Triangle rectangle'), tool === 'rtri') +
      option('snap', 'check', en('Snap angles', 'Alignement auto'), snapLines) +
      group(en('Hold Shift to snap to 45° steps.', 'Maj pour forcer un multiple de 45°.'))
  } else if (id === 'pan') {
    html =
      option('tool-pan', 'pan', en('Move board', 'Déplacer')) +
      option('fit', 'full', en('Reset view', 'Recentrer')) +
      option('out', 'minus', en('Zoom out', 'Réduire')) +
      option('in', 'plus', en('Zoom in', 'Agrandir'))
  } else if (id === 'fx') {
    html =
      option('tool-fx', 'fx', en('Open the grapher', 'Ouvrir le grapheur')) +
      option('paper-grid', 'grid', en('Grid paper', 'Papier quadrillé'))
  } else if (id === 'latex') {
    html =
      option('tool-latex', 'latex', en('Recognise ink', 'Lire une formule')) +
      option('mathInput', 'text', en('Type LaTeX', 'Saisir du LaTeX')) +
      group(en('Recognition on this device.', 'Reconnaissance sur cet appareil.'))
  } else if (id === 'text') {
    html =
      option('tool-text', 'text', en('Write text', 'Insérer du texte')) +
      option('mathInput', 'latex', en('Type LaTeX', 'Saisir du LaTeX')) +
      group(en('Font size', 'Taille du texte')) +
      weights([1, 3, 5, 8], textStyleNow().w ?? width, 'textsize:')
  } else if (id === 'laser') {
    html =
      group(en('Pointer colour', 'Couleur du pointeur')) +
      '<div class="weights">' +
      [red, green, blue, '#ff912a']
        .map(
          (col, i) =>
            '<button class="' +
            (laserHue === col ? 'chosen' : '') +
            '" data-a="laserColor:' +
            col +
            '" aria-label="' +
            [en('Red', 'Rouge'), en('Green', 'Vert'), en('Blue', 'Bleu'), 'Orange'][i] +
            '"><i style="background:' +
            col +
            ';height:17px;width:17px;border-radius:50%"></i></button>'
        )
        .join('') +
      '</div>' +
      option('laserTrail', 'check', en('Light trail while pressing', 'Traînée lumineuse en appuyant'), laserTrail) +
      group(
        en(
          'Hover: a dot only. Press and draw: a glowing trail that fades away by itself.',
          'Survol : un point seul. Appuie et trace : une traînée lumineuse qui s’efface seule.'
        )
      )
  }
  if (!html) return
  hoverTrigger = el
  fly.innerHTML = '<b>' + esc(title) + '</b>' + html
  fly.hidden = false
  const r = el.getBoundingClientRect(),
    mobile = innerWidth <= 690
  fly.style.left = clamp(mobile ? r.left - 70 : r.right + 11, 8, innerWidth - fly.offsetWidth - 8) + 'px'
  fly.style.top =
    clamp(mobile ? r.top - fly.offsetHeight - 9 : r.top - 10, 6, innerHeight - fly.offsetHeight - 6) + 'px'
  if ($('#quickSmooth'))
    $('#quickSmooth').oninput = e => {
      smooth = +e.target.value / 100
      fly.querySelector('output').textContent = e.target.value + ' %'
      savePen()
    }
  const rub = () => {
    if (tool !== 'erase') {
      tool = 'erase'
      controls()
      layout()
    }
  }
  if ($('#rubStroke'))
    $('#rubStroke').onchange = e => {
      mode = e.target.checked ? 'stroke' : 'area'
      tool = 'erase'
      controls()
      layout()
      savePen()
      const [, t, k] = toolList().find(i => i[0] === 'erase')
      fly.querySelector('b').textContent = t + ' (' + k + ')'
      fly.querySelector('.rubHead span').textContent =
        mode === 'stroke'
          ? en('Takes whole strokes', 'Efface les traits entiers')
          : en('Cuts where it passes', 'Efface là où elle passe')
    }
  if ($('#rubSize')) {
    $('#rubSize').oninput = e => {
      radius = +e.target.value
      fly.querySelector('output').textContent = 2 * radius + ' px'
      rub()
    }
    $('#rubSize').onchange = savePen
  }
}
const markerHues = [
  ['#ffd21f', () => en('Yellow', 'Jaune')],
  ['#7ee35f', () => en('Green', 'Vert')],
  ['#ff8fc4', () => en('Pink', 'Rose')],
  ['#72c6ff', () => en('Blue', 'Bleu')],
  ['#ffa94d', () => 'Orange']
]
function adjustTool(a) {
  const [op, n] = a.split(':')
  if (op === 'snap') {
    snapLines = !snapLines
    writeLocal(rootKey + 'snap', snapLines)
    tool = 'line'
    toast(snapLines ? en('Angle snapping on', 'Alignement activé') : en('Angle snapping off', 'Alignement désactivé'))
  } else if (op === 'nib' || op === 'textsize') {
    tool = op === 'nib' ? 'pen' : 'text'
    if (op === 'textsize') textStyleSet({ w: +n })
    else width = +n
  } else if (op === 'highlight') {
    tool = 'marker'
    markerWidth = +n
    if (markerAuto) {
      markerAuto = false
      writeLocal(rootKey + 'markerAuto', false)
    }
  } else if (op === 'markerAuto') {
    tool = 'marker'
    markerAuto = !markerAuto
    writeLocal(rootKey + 'markerAuto', markerAuto)
    toast(
      markerAuto
        ? en('Highlighter sized from the handwriting', 'Surligneur à la taille de l’écriture')
        : en('Highlighter at a fixed size', 'Surligneur à taille fixe')
    )
  } else if (op === 'markerColor') {
    tool = 'marker'
    markerHue = n
    writeLocal(rootKey + 'markerHue', n)
  } else if (op === 'laserColor') {
    tool = 'laser'
    laserHue = n
    writeLocal(rootKey + 'laserHue', n)
    $('#laser').style.setProperty('--beam', n)
  } else if (op === 'laserTrail') {
    tool = 'laser'
    laserTrail = !laserTrail
    writeLocal(rootKey + 'laserTrail', laserTrail)
    toast(
      laserTrail
        ? en('Laser trail on', 'Traînée du laser activée')
        : en('Laser trail off', 'Traînée du laser désactivée')
    )
  } else if (op === 'mathInput') {
    mathEditor()
    return true
  } else return false
  savePen()
  hideCursor()
  controls()
  layout()
  return true
}
// Hover menus follow the pointer position itself, not pointerover events: they keep working when
// the toolbar is rebuilt under a still pen (after a click, a shortcut or a sync from the other view).
let armedTool = null,
  hoverPoint = [0, 0]
const toolUnder = () => document.elementFromPoint(...hoverPoint)?.closest('.tools [data-a]')
function armTool(el, delay) {
  clearTimeout(hoverTimeout)
  armedTool = el.dataset.a
  hoverTimeout = setTimeout(() => {
    const now = toolUnder()
    if (now?.dataset.a === armedTool) showTools(now, armedTool.slice(5))
    armedTool = null
  }, delay)
}
function shownTool() {
  return fly.hidden ? null : hoverTrigger?.dataset.a
}
document.addEventListener(
  'pointermove',
  e => {
    if (e.pointerType === 'touch') return
    hoverPoint = [e.clientX, e.clientY]
    if (e.buttons || drag || placing) return
    if (fly.contains(e.target)) {
      clearTimeout(hideTimeout)
      hideTimeout = null
      return
    }
    const el = e.target.closest('.tools [data-a]'),
      key = el?.dataset.a
    if (key && key === shownTool()) {
      if (el !== hoverTrigger) hoverTrigger = el
      clearTimeout(hideTimeout)
      hideTimeout = null
      return
    }
    if (key) {
      if (key !== armedTool) {
        if (!fly.hidden) closeTools()
        armTool(el, 380)
      }
      return
    }
    if (armedTool) {
      clearTimeout(hoverTimeout)
      armedTool = null
    }
    if (!fly.hidden && !hideTimeout)
      hideTimeout = setTimeout(() => {
        hideTimeout = null
        closeTools()
      }, 300)
  },
  { passive: true }
)
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.tools [data-a]')
  if (!el && !fly.contains(e.target)) closeTools()
  if (el) {
    clearTimeout(hoverTimeout)
    armedTool = null
  }
})
window.addEventListener('resize', closeTools)
