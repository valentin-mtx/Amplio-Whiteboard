Object.assign(paths, {
  palette: 'M12 3a9 9 0 1 0 0 18c5 0-1-6 4-6h2c6 0 3-12-6-12ZM7 11h.2M10 7.5h.2M15 8h.2M18 11h.2',
  lines: 'M3 5h18M3 10h18M3 15h18M3 20h18',
  exitDoor: 'M11 4H4v16h7M9 12h12l-4-4m4 4-4 4',
  power: 'M18.4 6.6a9 9 0 1 1-12.8 0M12 2v10',
  folder: 'M3 6a2 2 0 0 1 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 10h18',
  file: 'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h4',
  screen: 'M3 4h18v13H3zM8 21h8m-4-4v4M8 12l4-4 4 4m-4-4v6'
})
// Tool icons: small coloured illustrations. Each SVG carries only the gradients it uses.
const toolGradients = {
  tPen: '<linearGradient id="tPen" x2="0" y2="1"><stop offset="0" stop-color="#ffc061"/><stop offset=".45" stop-color="#ff8a1e"/><stop offset="1" stop-color="#df5f0b"/></linearGradient>',
  tMetal:
    '<linearGradient id="tMetal" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset=".5" stop-color="#b9c0cb"/><stop offset="1" stop-color="#7b8491"/></linearGradient>',
  tHi: '<linearGradient id="tHi" x2="0" y2="1"><stop offset="0" stop-color="#fff59a"/><stop offset=".5" stop-color="#ffdf3a"/><stop offset="1" stop-color="#efb400"/></linearGradient>',
  tRub: '<linearGradient id="tRub" x2="0" y2="1"><stop offset="0" stop-color="#ffc8d9"/><stop offset="1" stop-color="#ff7ea6"/></linearGradient>',
  tSleeve:
    '<linearGradient id="tSleeve" x2="0" y2="1"><stop offset="0" stop-color="#b3cfff"/><stop offset="1" stop-color="#5a8cef"/></linearGradient>',
  tSq: '<linearGradient id="tSq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ddd1ff"/><stop offset="1" stop-color="#9b78f2"/></linearGradient>',
  tCi: '<linearGradient id="tCi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4e3ff"/><stop offset="1" stop-color="#4a8ff4"/></linearGradient>',
  tTx: '<linearGradient id="tTx" x2="0" y2="1"><stop offset="0" stop-color="#74b4ff"/><stop offset="1" stop-color="#2463ea"/></linearGradient>',
  tSig: '<linearGradient id="tSig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd3b5"/><stop offset="1" stop-color="#0a8f86"/></linearGradient>',
  tFx: '<linearGradient id="tFx" x2="1" y2="0"><stop offset="0" stop-color="#21c08f"/><stop offset="1" stop-color="#0b8f8a"/></linearGradient>',
  tLas: '<linearGradient id="tLas" x2="0" y2="1"><stop offset="0" stop-color="#8d96a6"/><stop offset=".5" stop-color="#4a5163"/><stop offset="1" stop-color="#252a35"/></linearGradient>',
  tHand:
    '<linearGradient id="tHand" x2="0" y2="1"><stop offset="0" stop-color="#ffecd8"/><stop offset="1" stop-color="#ffc48c"/></linearGradient>',
  tGlow:
    '<radialGradient id="tGlow"><stop offset="0" stop-color="#ff3b30" stop-opacity=".6"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>'
}
function toolArt(id, raw = false) {
  const drawing = {
    pan: '<path fill="url(#tHand)" stroke="#a95f29" stroke-width="1.2" d="M7 12V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5a1.6 1.6 0 0 1 3.2 0v6-3a1.6 1.6 0 0 1 3.2 0v6q0 7-7 7-4 0-6-3l-4-6q-1-3 2-2L7 13Z"/><path stroke="#fff" stroke-width="1" opacity=".75" d="M8.6 6.2v3M11.8 4.2v3M15 6.2v2.4"/>',
    select:
      '<rect x="2.6" y="2.6" width="15" height="12.4" rx="2" fill="#8a94a6" fill-opacity=".16" stroke="#6b7385" stroke-width="1.2" stroke-dasharray="2.4 1.9"/><path d="M11.2 9.6v11.6l2.9-2.8 2 4.4 2.2-1-2-4.3h4.1Z" fill="#fff" stroke="#1f232b" stroke-width="1.25"/>',
    pen: '<g transform="translate(12 12) rotate(-45)" stroke-width=".9"><path d="M-6.2-3-11.6 0-6.2 3Z" fill="#f7d6a6" stroke="#a2652c"/><path d="M-9.4-1.25-11.8 0-9.4 1.25Z" fill="#33333d" stroke="#33333d" stroke-width=".5"/><rect x="-6.2" y="-3" width="12.2" height="6" fill="url(#tPen)" stroke="#8f3a06"/><path d="M-5.6-1h11" stroke="#ffe0b0" stroke-width=".8"/><path d="M-5.6 1.1h11" stroke="#c4530a" stroke-width=".7"/><rect x="6" y="-3" width="2.6" height="6" fill="url(#tMetal)" stroke="#5d6470" stroke-width=".8"/><path d="M8.6-3h1.6q1.8 0 1.8 1.8v2.4q0 1.8-1.8 1.8H8.6Z" fill="#ff8fb1" stroke="#b23a62" stroke-width=".8"/></g>',
    marker:
      '<path d="M2.6 20.4h8.6" stroke="#ffd21f" stroke-width="3.4" opacity=".8"/><g transform="translate(14.6 10.2) rotate(-45)" stroke-width=".85"><path d="M-6.4-2.4-9.6-1.1v2.5l3.2 1Z" fill="#ffcf1a" stroke="#9c7300"/><rect x="-6.6" y="-3.1" width="2.4" height="6.2" rx=".5" fill="#4b5160" stroke="#2c303a"/><rect x="-4.4" y="-3.5" width="13.4" height="7" rx="1.6" fill="url(#tHi)" stroke="#a37a00"/><rect x="4.6" y="-3.1" width="1.3" height="6.2" fill="#e2ad00" stroke="none"/><path d="M-3.1-1.8h6.6" stroke="#fffbd6" stroke-width="1"/></g>',
    erase:
      '<g transform="translate(12.5 12.7) rotate(-38)" stroke-width=".85"><path d="M1-3.8h6.4q1.6 0 1.6 1.6v4.4q0 1.6-1.6 1.6H1Z" fill="#3f68c4" stroke="#2c4c99"/><path d="M1-3.8h-8.4q-1.6 0-1.6 1.6v4.4q0 1.6 1.6 1.6H1Z" fill="#d35c85" stroke="#9e3459"/></g><g transform="translate(12.5 10.5) rotate(-38)" stroke-width=".85"><path d="M1-3.8h-8.4q-1.6 0-1.6 1.6v4.4q0 1.6 1.6 1.6H1Z" fill="url(#tRub)" stroke="#b03e68"/><path d="M1-3.8h6.4q1.6 0 1.6 1.6v4.4q0 1.6-1.6 1.6H1Z" fill="url(#tSleeve)" stroke="#34589f"/><path d="M-7.4-2.3h6.6" stroke="#fff" stroke-width=".9" opacity=".8"/><path d="M3.2-3.8v7.6" stroke="#fff" stroke-width=".8" opacity=".65"/></g><circle cx="3.6" cy="19.4" r=".95" fill="#ff9cbb" stroke="none"/><circle cx="5.6" cy="21.4" r=".7" fill="#ff9cbb" stroke="none"/>',
    line: '<rect x="2.6" y="2.6" width="12.4" height="12.4" rx="2.4" fill="url(#tSq)" stroke="#6a43c4" stroke-width=".9"/><path d="M4.8 5.2h4.6" stroke="#fff" stroke-width="1.1" opacity=".75"/><circle cx="15.3" cy="15.3" r="6.6" fill="url(#tCi)" stroke="#2c5fd1" stroke-width=".9"/><path d="M11.6 13.6a4.4 4.4 0 0 1 3-3" stroke="#fff" stroke-width="1.1" opacity=".8"/>',
    rect: '<rect x="3" y="5" width="18" height="14" rx="2.6" fill="url(#tSq)" stroke="#6a43c4" stroke-width="1"/><path d="M5.6 7.8h6" stroke="#fff" stroke-width="1.2" opacity=".75"/>',
    circle:
      '<circle cx="12" cy="12" r="8.6" fill="url(#tCi)" stroke="#2c5fd1" stroke-width="1"/><path d="M7 10.2a5.6 5.6 0 0 1 3.6-3.8" stroke="#fff" stroke-width="1.2" opacity=".8"/>',
    tri: '<path d="M12 3.4 21.4 20H2.6Z" fill="url(#tSq)" stroke="#6a43c4" stroke-width="1"/><path d="M10.4 7.6 7.4 13" stroke="#fff" stroke-width="1.2" opacity=".75"/>',
    rtri: '<path d="M3.5 3.2V20.5h17.3Z" fill="url(#tCi)" stroke="#2c5fd1" stroke-width="1"/><path d="M3.5 15.3h5.2v5.2" stroke="#fff" stroke-width="1.2" opacity=".9"/>',
    text: '<path d="M4.5 4.5h15v4.2h-1.5l-.9-1.6H14v10.4l1.8.6v1.4H8.2v-1.4l1.8-.6V7.1H6.9L6 8.7H4.5Z" fill="url(#tTx)" stroke="#1d4cb8" stroke-width=".95"/><path d="M6 5.9h12" stroke="#d6e8ff" stroke-width=".8" opacity=".9"/>',
    latex:
      '<path d="M3 7.6V3h4.6M16.4 3H21v4.6M3 16.4V21h4.6M16.4 21H21v-4.6" stroke="#12a690" stroke-width="1.9"/><path d="M16.2 7.3H8.4l4 4.7-4 4.7h7.8" stroke="url(#tSig)" stroke-width="2.3"/>',
    fx: '<path d="M2.6 15h18.8M8 21.2V2.8" stroke="currentColor" stroke-width="1.15" opacity=".4"/><path d="M5.4 3.6Q12.4 31 19.4 3.6" stroke="url(#tFx)" stroke-width="2.2"/><circle cx="12.4" cy="17.3" r="1.75" fill="#ff8a1e" stroke="#fff" stroke-width=".8"/>',
    laser:
      '<circle cx="18.6" cy="5.4" r="5" fill="url(#tGlow)" stroke="none"/><path d="M13.4 10.6 17.4 6.6" stroke="#ff4438" stroke-width="1.3" opacity=".8"/><circle cx="18.6" cy="5.4" r="1.7" fill="#fff" stroke="#ff3b30" stroke-width="1"/><g transform="translate(8.2 15.8) rotate(-45)" stroke-width=".9"><rect x="-7" y="-2.5" width="12.6" height="5" rx="2.5" fill="url(#tLas)" stroke="#1f2430"/><rect x="5.1" y="-1.9" width="1.7" height="3.8" rx=".5" fill="#d2d7e0" stroke="#1f2430" stroke-width=".7"/><circle cx="-.8" cy="0" r="1.05" fill="#ff4438" stroke="none"/><path d="M-5.6-1.3h3.4M.8-1.3h3" stroke="#a9b1bf" stroke-width=".6"/></g>'
  }
  // With a coloured ink the whole pen takes its colour; the black (or white) ink keeps the yellow pencil.
  if (id === 'pen' && color !== ink) {
    const c = shade(color),
      edge = c === '#ffffff' ? '#8a8a8a' : '#1d1d1d'
    drawing.pen =
      '<g transform="translate(12 12) rotate(-45)" stroke-width=".9"><path d="M-6.2-3-11.6 0-6.2 3Z" fill="#f7d6a6" stroke="#a2652c"/><path d="M-9.4-1.25-11.8 0-9.4 1.25Z" fill="' +
      c +
      '" stroke="' +
      edge +
      '" stroke-width=".5"/><rect x="-6.2" y="-3" width="12.2" height="6" fill="' +
      c +
      '" stroke="' +
      edge +
      '"/><path d="M-5.6-1h11" stroke="#fff" stroke-width=".8" opacity=".45"/><path d="M-5.6 1.1h11" stroke="#000" stroke-width=".7" opacity=".22"/><rect x="6" y="-3" width="2.6" height="6" fill="url(#tMetal)" stroke="#5d6470" stroke-width=".8"/><path d="M8.6-3h1.6q1.8 0 1.8 1.8v2.4q0 1.8-1.8 1.8H8.6Z" fill="#ff8fb1" stroke="#b23a62" stroke-width=".8"/></g>'
  }
  const body = drawing[id]
  if (!body) return raw ? '' : icon(id, 26)
  const used = [...new Set([...body.matchAll(/url\(#(\w+)\)/g)].map(m => m[1]))],
    inner = (used.length ? '<defs>' + used.map(g => toolGradients[g]).join('') + '</defs>' : '') + body
  // raw: the drawing alone (24 × 24), for the board cursors.
  return raw
    ? inner
    : '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" width="28" height="28">' +
        inner +
        '</svg>'
}
function sidebarHeader() {
  const p = person()
  if (!p) return
  $('#profileBar').innerHTML =
    btn(
      'roster',
      '',
      en('My students', 'Mes élèves'),
      'profile',
      '<strong>' +
        initials(p) +
        '</strong><span>' +
        esc(label()) +
        '<small>' +
        esc(p.level) +
        '</small></span>' +
        icon('down', 16)
    ) + btn('settings', 'more', en('More options', 'Autres options'))
  const tabs = [
    ['lesson', 'book', en('Lesson', 'Cours')],
    ['shelf', 'folder', en('Library', 'Supports')]
  ]
  $('#tabs').hidden = tabs.length < 2
  $('#tabs').innerHTML = tabs.map(([id, i, t]) => b(id, i, t, side === id ? 'active' : '')).join('')
}
function pageNavigator() {
  return (
    '<div class="pageNav"><div class="spread"><b>' +
    en('Lesson pages', 'Pages du cours') +
    '</b>' +
    btn('add', 'plus', en('New page', 'Nouvelle page')) +
    '</div><div class="pageList">' +
    S.pages
      .map((p, i) =>
        btn(
          'page-' + i,
          '',
          String(i + 1) + ' · ' + pageName(p),
          'pageLink ' + (i === S.page ? 'chosen' : ''),
          '<div class="thumb" aria-hidden="true"><svg viewBox="0 0 1000 650">' +
            themedArt(p) +
            '</svg><canvas width="200" height="130"></canvas></div><span><small>' +
            en('Page ', 'Page ') +
            (i + 1) +
            '</small>' +
            esc(pageName(p)) +
            '</span>' +
            (i === S.page ? icon('right', 16) : '')
        )
      )
      .join('') +
    '</div></div>'
  )
}
function refreshMiniatures(onlyCurrent = false) {
  const list = $('.pageList')
  if (!list) return
  list.querySelectorAll('canvas').forEach((el, i) => {
    if (onlyCurrent && i !== S.page) return
    const p = S.pages[i],
      c = el.getContext('2d')
    c.shaded = true
    if (!p) return
    c.setTransform(0.2, 0, 0, 0.2, 0, 0)
    c.clearRect(0, 0, 1000, 650)
    for (let o of p.items) draw(c, o)
    if (p.kind === 'resource' && !sheets.has(p.image))
      loadSheet(p.image)
        .then(() => {
          if (el.isConnected) el.previousElementSibling.innerHTML = themedArt(p)
        })
        .catch(() => {})
  })
  const active = list.querySelector('.chosen')
  if (active && !onlyCurrent)
    list.scrollTop = active.offsetTop - Math.max(0, (list.clientHeight - active.offsetHeight) / 2)
}
const sheets = new Map(),
  fetching = new Map()
let database
function depot(key, op = 'get', value) {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('Amplio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('resources')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return database.then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction('resources', op === 'get' ? 'readonly' : 'readwrite'),
          st = tx.objectStore('resources')
        const result = op === 'put' ? st.put(value, key) : st[op](key)
        tx.oncomplete = () => resolve(result.result)
        tx.onabort = () => reject(tx.error)
      })
  )
}
function resourceArt(p) {
  const image = sheets.get(p.image)
  return image
    ? '<image x="0" y="0" width="1000" height="650" preserveAspectRatio="xMidYMid meet" href="' + esc(image) + '"/>'
    : ''
}
async function loadSheet(id) {
  if (sheets.has(id)) return sheets.get(id)
  if (!fetching.has(id))
    fetching.set(
      id,
      depot('sheet:' + id)
        .then(data => {
          if (!data?.startsWith('data:image/jpeg;base64,')) throw Error('Missing image')
          sheets.set(id, data)
          return data
        })
        .finally(() => fetching.delete(id))
    )
  return fetching.get(id)
}
async function prepareImages(pages) {
  try {
    await Promise.all([
      ...pages.filter(p => p.kind === 'resource').map(p => loadSheet(p.image)),
      ...pages.flatMap(p => p.items.filter(o => o.type === 'image')).map(o => loadPicture(o.ref).catch(() => null))
    ])
    return true
  } catch {
    toast(en('Missing local page', 'Page locale introuvable'))
    return false
  }
}
function clearSheets(pages) {
  for (const p of pages) {
    if (p.image) {
      sheets.delete(p.image)
      depot('sheet:' + p.image, 'delete').catch(() => {})
    }
    for (const o of p.items || [])
      if (o.type === 'image') {
        pictures.delete(o.ref)
        depot('pic:' + o.ref, 'delete').catch(() => {})
      }
  }
}
const catalogKey = rootKey + 'library',
  books = () =>
    readLocal(catalogKey, [
      {
        id: 'sample',
        sample: true,
        level: 'Lycée',
        title: 'Le sommet d’une parabole',
        notes: 'Exercices et corrigé sur deux pages.',
        pdf: true
      }
    ])
const levels = () => [...new Set(['Collège', 'Lycée', 'Supérieur', ...books().map(d => d.level)])]
let expanded = 'Lycée',
  openBook
function showShelf() {
  const all = books()
  $('#info').innerHTML =
    '<div class="spread"><b>' +
    en('My materials', 'Mes supports') +
    '</b>' +
    btn('lib:new', 'plus', en('Add material', 'Ajouter un support'), 'i chosen') +
    '</div><div class="catalog">' +
    levels()
      .map((level, i) => {
        let list = all.filter(d => d.level === level),
          open = level === expanded
        return (
          btn(
            'lib:folder:' + i,
            'folder',
            level,
            'wide levelRow ' + (open ? 'chosen' : ''),
            '<span>' + esc(level) + '</span><small>' + list.length + '</small>' + icon(open ? 'down' : 'right', 16)
          ) +
          (open
            ? list
                .map(d =>
                  btn(
                    'lib:view:' + d.id,
                    'file',
                    d.title,
                    'wide docRow',
                    '<span>' +
                      esc(d.title) +
                      '<small>' +
                      (d.pdf ? 'PDF' : en('Notes', 'Fiche')) +
                      '</small></span>' +
                      icon('right', 15)
                  )
                )
                .join('') + b('lib:new:' + i, 'plus', en('Add material', 'Ajouter un support'), 'wide addDoc')
            : '')
        )
      })
      .join('') +
    '</div><small>' +
    en(
      'Only in the tutor view on this browser. Students see pages you add to the board.',
      'Réservé à la vue prof de ce navigateur. Seules les pages ajoutées au tableau apparaissent dans la vue élève.'
    ) +
    '</small>'
}
function libraryError() {
  toast(
    en('Cannot save this file. Check browser storage.', 'Enregistrement impossible. Vérifie le stockage du navigateur.')
  )
}
function editBook(d, group) {
  const id = d?.id || crypto.randomUUID()
  dialog(
    d ? en('Edit material', 'Modifier le support') : en('New material', 'Nouveau support'),
    field('title', en('Title', 'Titre'), d?.title || '', 'required maxlength="74" pattern=".*\\S.*"') +
      field(
        'level',
        en('Level or folder', 'Niveau ou dossier'),
        d?.level || group || expanded || 'Lycée',
        'list="groups" required maxlength="44" pattern=".*\\S.*"'
      ) +
      '<datalist id="groups">' +
      levels()
        .map(t => '<option value="' + esc(t) + '"></option>')
        .join('') +
      '</datalist><label>' +
      en('Lesson notes', 'Fiche de cours') +
      '<textarea name="notes" maxlength="4000">' +
      esc(d?.notes) +
      '</textarea></label><label>' +
      (d?.pdf ? en('Replace PDF (optional)', 'Remplacer le PDF (facultatif)') : en('Optional PDF', 'PDF facultatif')) +
      '<input type="file" name="file" accept=".pdf,application/pdf"></label><small>' +
      en(
        'Local storage only. Notes are for the tutor.',
        'Stockage local uniquement. Les notes restent dans la vue prof.'
      ) +
      '</small>',
    en('Save', 'Enregistrer'),
    async v => {
      try {
        let pdf = !!v.file.size
        if (pdf && (await v.file.slice(0, 1024).text()).indexOf('%PDF-') < 0)
          return toast(en('Invalid PDF', 'PDF invalide'))
        if (pdf) await depot('document:' + id, 'put', v.file)
        let item = {
          id,
          title: v.title.trim(),
          level: v.level.trim(),
          notes: v.notes.trim(),
          pdf: pdf || !!d?.pdf,
          sample: !pdf && !!d?.sample
        }
        if (writeLocal(catalogKey, [item, ...books().filter(p => p.id !== id)])) {
          expanded = item.level
          showShelf()
        }
      } catch {
        libraryError()
      }
    }
  )
  let f = modal.querySelector('[name=file]'),
    title = modal.querySelector('[name=title]')
  f.onchange = () => {
    if (!title.value && f.files.length) title.value = f.files[0].name.replace(/\.pdf$/i, '').slice(0, 74)
  }
}
function closeBook() {
  openBook?.loader?.destroy()?.catch(() => {})
  openBook = null
}
async function previewBook(d) {
  closeBook()
  const state = (openBook = { d, n: 1 })
  dialog(
    d.title,
    '<small>' +
      esc(d.level) +
      '</small>' +
      (d.notes ? '<div class="privateNotes">' + esc(d.notes) + '</div>' : '') +
      (d.pdf
        ? '<div id="previewPage"><small>' +
          en('Loading…', 'Chargement…') +
          '</small></div><div class="row pdfNav">' +
          btn('lib:back', 'left', en('Previous', 'Précédente')) +
          '<span></span>' +
          btn('lib:next', 'right', en('Next', 'Suivante')) +
          '</div>' +
          b('lib:add', 'plus', en('Add page to board', 'Ajouter la page au tableau'), 'wide primary')
        : '') +
      '<div class="spread">' +
      b('lib:edit:' + d.id, 'pen', en('Edit', 'Modifier'), 'subtle') +
      b('lib:remove:' + d.id, 'trash', en('Delete', 'Supprimer'), 'danger') +
      '</div>'
  )
  modal.addEventListener(
    'close',
    () => {
      if (openBook === state) closeBook()
    },
    { once: true }
  )
  if (!d.pdf) return
  const holder = $('#previewPage')
  try {
    pdfButtons(true)
    const pdf = await import('./pdf/pdf.min.mjs')
    pdf.GlobalWorkerOptions.workerSrc = new URL('pdf/pdf.worker.min.mjs', location.href).href
    const file = d.sample ? await (await fetch('parabole.pdf')).blob() : await depot('document:' + d.id)
    const data = new Uint8Array(await file.arrayBuffer())
    if (openBook !== state) return
    state.loader = pdf.getDocument({
      data,
      isEvalSupported: false,
      standardFontDataUrl: new URL('pdf/standard_fonts/', location.href).href,
      wasmUrl: new URL('pdf/wasm/', location.href).href,
      cMapUrl: new URL('pdf/cmaps/', location.href).href,
      cMapPacked: true,
      maxImageSize: 25000000
    })
    state.doc = await state.loader.promise
    if (openBook === state) await drawPDF(state)
  } catch (e) {
    holder.textContent = en(
      'Cannot open this PDF. Check that it is readable and unlocked.',
      'Lecture impossible. Vérifie que le PDF est lisible et sans mot de passe.'
    )
    console.warn(e.message)
  }
}
function pdfButtons(busy) {
  const s = openBook
  $('[data-a="lib:add"]').disabled = busy
  $('[data-a="lib:back"]').disabled = busy || s.n === 1
  $('[data-a="lib:next"]').disabled = busy || s.n === s.doc.numPages
}
async function drawPDF(state) {
  pdfButtons(true)
  const holder = $('#previewPage')
  try {
    let pg = await state.doc.getPage(state.n),
      view = pg.getViewport({ scale: 1 }),
      viewport = pg.getViewport({ scale: 2100 / Math.max(view.width, view.height) })
    let c = document.createElement('canvas')
    c.width = Math.ceil(viewport.width)
    c.height = Math.ceil(viewport.height)
    await pg.render({ canvasContext: c.getContext('2d'), viewport }).promise
    if (openBook !== state) return
    state.image = c.toDataURL('image/jpeg', 0.94)
    holder.replaceChildren(c)
    $('.pdfNav span').textContent = state.n + ' / ' + state.doc.numPages
    pdfButtons(false)
    pg.cleanup()
  } catch {
    holder.textContent = en('Cannot render this page.', 'Cette page est illisible.')
  }
}
async function libraryAction(a, el) {
  const [, op, id] = a.split(':'),
    d = books().find(p => p.id === id)
  if (op === 'folder') {
    expanded = levels()[id] === expanded ? '' : levels()[id]
    return showShelf()
  }
  if (op === 'new' || op === 'edit') {
    closeBook()
    return editBook(d, levels()[id])
  }
  if (op === 'view' && d) return previewBook(d)
  if (op === 'remove' && d) {
    closeBook()
    return dialog(
      en('Delete material?', 'Supprimer le support ?'),
      '<p>' +
        esc(d.title) +
        '</p><small>' +
        en('Copies on boards will be kept.', 'Les copies ajoutées aux tableaux seront conservées.') +
        '</small>',
      en('Delete', 'Supprimer'),
      async () => {
        if (
          writeLocal(
            catalogKey,
            books().filter(p => p.id !== id)
          )
        ) {
          showShelf()
          if (d.pdf && !d.sample)
            try {
              await depot('document:' + id, 'delete')
            } catch {
              libraryError()
            }
        }
      }
    )
  }
  const s = openBook
  if (!s?.doc) return
  if (op === 'next' || op === 'back') {
    s.n = clamp(s.n + (op === 'next' ? 1 : -1), 1, s.doc.numPages)
    return drawPDF(s)
  }
  if (op === 'add' && s.image) {
    el.disabled = true
    const image = crypto.randomUUID()
    try {
      await depot('sheet:' + image, 'put', s.image)
      if (s !== openBook || !modal.open) {
        await depot('sheet:' + image, 'delete')
        return
      }
      sheets.set(image, s.image)
      S.pages.push({ ...blank('resource'), title: s.d.title + ' · ' + s.n, paper: 'plain', image })
      modal.close()
      side = 'lesson'
      $('#rail').classList.remove('open')
      gotoPage(S.pages.length - 1)
    } catch {
      el.disabled = false
      modal.close()
      libraryError()
    }
  }
}
