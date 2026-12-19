// Every local notebook (one per student) is keyed separately.
const rootKey = 'tandem-v2:',
  readLocal = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback
    } catch {
      return fallback
    }
  }
function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    toast(en('Storage full. Please export before leaving.', 'Stockage saturé. Exporte avant de quitter.'))
    return false
  }
}
const namesKey = rootKey + 'profiles'
let people = readLocal(namesKey, null)
if (people === null) {
  people = [{ id: 'demo', label: 'Léa', level: '2de', demo: true }]
  localStorage.setItem(namesKey, JSON.stringify(people))
}
const requested = location.hash.split('/')[1] || localStorage.getItem(rootKey + 'recent')
let pid = people.find(p => p.id === requested)?.id || people[0]?.id
const person = () => people.find(p => p.id === pid)
// The example profile shows it is one, also in earlier installs (the stored alias stays 'Léa').
const shownName = p => (p.demo && p.label === 'Léa' ? 'Léa ' + en('(Example)', '(Exemple)') : p.label)
const label = () => (person() ? shownName(person()) : en('Student', 'Élève'))
const keyFor = (k, id = pid) => (k === 'lesson' && id === 'demo' ? 'tandem-v1' : rootKey + id + ':' + k)
const KEY = keyFor('lesson')
const getPlan = (id = pid) =>
  readLocal(
    keyFor('plan', id),
    id === 'demo'
      ? {
          topics: [
            { title: en('Identify the vertex', 'Repérer le sommet'), done: false },
            { title: en('Describe translations', 'Décrire les translations'), done: false },
            { title: en('Sketch a parabola', 'Tracer une parabole'), done: false }
          ],
          tasks: [
            {
              title: en('Sketch a parabola', 'Tracer une parabole'),
              detail: en(
                'Draw g(x) = (x + 1)² + 2. Mark the vertex and axis of symmetry.',
                'Trace g(x) = (x + 1)² + 2. Indique le sommet et l’axe de symétrie.'
              ),
              done: false
            }
          ]
        }
      : { topics: [], tasks: [] }
  )
function assignments(n) {
  return n
    ? n + ' ' + en(n === 1 ? 'assignment due' : 'assignments due', n === 1 ? 'devoir à faire' : 'devoirs à faire')
    : en('No homework due', 'Aucun devoir à faire')
}
const noteKey = () => keyFor('private')
const uuid = () => crypto.randomUUID()
function goProfile(id, role = 'tutor') {
  localStorage.setItem(rootKey + 'recent', id)
  location.replace(location.pathname + location.search + '#' + role + '/' + id)
  location.reload()
}
const initials = p =>
  esc(
    p.label
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(s => s[0] || '')
      .join('')
      .toUpperCase()
  )
function roster() {
  dialog(
    en('My students', 'Mes élèves'),
    '<div class="spread"><small>' +
      en('Separate notebooks on this device', 'Un cahier par élève sur cet appareil') +
      '</small>' +
      b('createProfile', 'plus', en('Add', 'Ajouter'), 'primary') +
      '</div><div class="list">' +
      people
        .map(p => {
          const q = getPlan(p.id),
            n = q.tasks.filter(x => !x.done).length
          return (
            '<button class="person ' +
            (p.id === pid ? 'chosen' : '') +
            '" data-a="visit:' +
            p.id +
            '" type="button"><strong>' +
            initials(p) +
            '</strong><span>' +
            esc(shownName(p)) +
            '<small>' +
            esc(p.level) +
            ' · ' +
            assignments(n) +
            '</small></span>' +
            icon(p.id === pid ? 'check' : 'right', 17) +
            '</button>'
          )
        })
        .join('') +
      '</div><small>' +
      en(
        'Use aliases and fictional data for this prototype. Anyone with this browser profile can access these notebooks.',
        'Utilise des pseudos et des données fictives. Toute personne ayant accès à ce profil de navigateur peut ouvrir les cahiers.'
      ) +
      '</small>' +
      b('privacy', 'lock', en('Local data', 'Données locales'), 'subtle')
  )
}
function editPerson(create = false) {
  let p = create ? {} : person()
  dialog(
    create ? en('Add a student', 'Ajouter un élève') : en('Student profile', 'Fiche élève'),
    field('label', en('Alias', 'Pseudo'), p.label || '', 'required maxlength="28" pattern=".*\\S.*"') +
      field('level', en('Level or course', 'Niveau ou matière'), p.level || '', 'maxlength="44"') +
      '<label>' +
      en('Tutor notes · difficulties and next steps', 'Notes du prof · difficultés et pistes') +
      '<textarea name="notes" maxlength="1600" placeholder="' +
      en('For example, review sign changes', 'Ex. Revoir les changements de signe') +
      '">' +
      esc(create ? '' : readLocal(noteKey(), '')) +
      '</textarea></label><small>' +
      en(
        'Omitted from board exports. Stored without encryption on this device.',
        'Exclues des exports du tableau. Stockées en clair sur cet appareil.'
      ) +
      '</small>' +
      (create ? '' : b('deleteProfile', 'trash', en('Delete this profile', 'Supprimer ce profil'), 'danger')),
    create ? en('Create notebook', 'Créer le cahier') : en('Save', 'Enregistrer'),
    v => {
      const id = create ? uuid() : pid
      const next = { ...p, id, label: v.label.trim(), level: v.level.trim() }
      const list = create ? [...people, next] : people.map(x => (x.id === id ? next : x))
      if (!writeLocal(namesKey, list)) return
      people = list
      writeLocal(keyFor('private', id), v.notes.trim())
      if (create) {
        goProfile(id)
        return
      }
      all()
      planDialog()
    }
  )
}
function deletePerson() {
  dialog(
    en('Delete this notebook?', 'Supprimer ce cahier ?'),
    '<p>' +
      esc(label()) +
      en(
        ' will lose the board, plan, notes and assignments on this browser. Download the board first if needed.',
        ' perdra son tableau, ses objectifs, ses notes et ses devoirs dans ce navigateur. Pense à exporter le tableau avant.'
      ) +
      '</p>' +
      b('close', '', en('Cancel', 'Annuler'), 'subtle'),
    en('Delete permanently', 'Supprimer définitivement'),
    () => {
      const list = people.filter(p => p.id !== pid)
      if (!list.length) list.push({ label: en('New student', 'Nouvel élève'), level: '', id: uuid() })
      if (!writeLocal(namesKey, list)) return
      clearSheets(readLocal(keyFor('lesson'), { pages: [] }).pages)
      for (const k of ['lesson', 'plan', 'private', 'timer', 'timer-hue', 'look-student', 'pen-student'])
        localStorage.removeItem(keyFor(k))
      people = list
      goProfile(list[0].id)
    }
  )
}
function planPreview() {
  const plan = getPlan(),
    done = plan.topics.filter(t => t.done).length,
    topic = plan.topics.find(t => !t.done)
  const openTasks = plan.tasks.filter(t => !t.done)
  return (
    '<button type="button" class="progressCard" data-a="plan"><div class="spread">' +
    icon('book', 18) +
    '<b>' +
    en('Study plan', 'Objectifs') +
    '</b><small>' +
    done +
    ' / ' +
    plan.topics.length +
    '</small></div><div class="track"><div style="width:' +
    (100 * done) / (plan.topics.length || 1) +
    '%"></div></div><span>' +
    esc(topic?.title || (done ? en('Goals completed', 'Objectifs atteints') : en('View goals', 'Voir les objectifs'))) +
    '</span><small>' +
    assignments(openTasks.length) +
    '</small></button>'
  )
}
function planDialog() {
  const q = getPlan()
  const section = (k, title) =>
    '<section class="study"><div class="spread"><b>' +
    title +
    '</b>' +
    btn('new:' + k, 'plus', en('Add ', 'Ajouter · ') + title, 'i subtle') +
    '</div>' +
    (q[k].length
      ? q[k]
          .map((o, i) => {
            let due = o.due ? new Date(o.due + 'T12:00:00') : ''
            let late = due && Date.now() > new Date(o.due + 'T23:59:59') && !o.done
            let meta = due
              ? '<small class="' +
                (late ? 'danger' : '') +
                '">' +
                (late ? en('Overdue · ', 'En retard · ') : '') +
                due.toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { dateStyle: 'medium' }) +
                '</small>'
              : ''
            return (
              '<div class="entry ' +
              (o.done ? 'done' : '') +
              '">' +
              btn(
                'toggle:' + k + ':' + i,
                o.done ? 'check' : 'circle',
                o.done ? en('Reopen', 'Rouvrir') : en('Complete', 'Terminer'),
                'i',
                '',
                '',
                19
              ) +
              '<div>' +
              esc(o.title) +
              meta +
              (o.detail ? '<small>' + esc(o.detail) + '</small>' : '') +
              (o.done && k === 'tasks' ? '<small>' + en('Done', 'Fait') + '</small>' : '') +
              '</div>' +
              btn('edit:' + k + ':' + i, 'pen', en('Edit', 'Modifier'), 'i', '', '', 16) +
              '</div>'
            )
          })
          .join('')
      : '<small>' + en('Nothing added yet', 'Rien pour le moment') + '</small>') +
    '</section>'
  dialog(
    label(),
    '<div class="spread"><span class="muted">' +
      esc(person().level || en('Individual support', 'Accompagnement individuel')) +
      '</span>' +
      b('editProfile', 'pen', en('Tutor notes', 'Fiche et notes'), 'subtle') +
      '</div>' +
      section('topics', en('Learning goals', 'Objectifs')) +
      section('tasks', en('Homework', 'Devoirs')) +
      b('roster', 'users', en('All students', 'Tous les élèves'), 'subtle')
  )
}
function plannerAction(a) {
  const [op, k, n] = a.split(':'),
    q = getPlan()
  if (op === 'visit') {
    k === pid ? planDialog() : goProfile(k)
    return true
  }
  if (!['topics', 'tasks'].includes(k)) return false
  const item = q[k][n] || {}
  if (op === 'review') {
    const problem = S.question || defaultQ()
    item.title = en('Review · ', 'Reprise · ') + lessonName().slice(0, 90)
    item.detail =
      problem.text ||
      en('Consider ', 'Soit ') +
        equation(S.pages[S.page]).replace('^{2}', '²').replaceAll('-', '−') +
        '. ' +
        qtext(problem) +
        en(' Explain your reasoning.', ' Justifie ton raisonnement.')
  }
  const apply = () => {
    if (!writeLocal(keyFor('plan'), q)) return
    info()
    planDialog()
  }
  if (op === 'toggle') {
    item.done = !item.done
    apply()
    return true
  }
  if (op === 'remove') {
    dialog(
      en('Remove item?', 'Supprimer cet élément ?'),
      '<p>' + esc(item.title) + '</p>',
      en('Remove', 'Supprimer'),
      () => {
        q[k].splice(+n, 1)
        apply()
      }
    )
    return true
  }
  dialog(
    k === 'tasks' ? en('Homework', 'Devoir') : en('Learning goal', 'Objectif'),
    field('title', en('Title', 'Intitulé'), item.title, 'required maxlength="110" pattern=".*\\S.*"') +
      '<label>' +
      en('Instructions visible to the student', 'Consigne visible par l’élève') +
      '<textarea maxlength="1200" name="detail">' +
      esc(item.detail || '') +
      '</textarea></label>' +
      (k === 'tasks' ? field('due', en('Due date', 'Échéance'), item.due || '', 'type="date"') : '') +
      (op === 'edit' ? b('remove:' + k + ':' + n, 'trash', en('Remove', 'Supprimer'), 'danger') : ''),
    en('Save', 'Enregistrer'),
    v => {
      if (op === 'edit') Object.assign(item, v)
      else q[k].push({ ...v, done: false })
      if (k === 'tasks') q[k].sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))
      apply()
    }
  )
  return true
}
function privacy() {
  dialog(
    en('Local data', 'Confidentialité'),
    '<p>' +
      en(
        'Amplio Whiteboard does not use a microphone or camera. Screen sharing is managed in Zoom. Anything visible in the shared window may be seen by the student.',
        'Amplio Whiteboard ne demande aucun accès au micro ou à la caméra. Zoom gère le partage. Tout ce qui apparaît dans la fenêtre partagée est visible par l’élève.'
      ) +
      '</p><p>' +
      en(
        'Nothing is sent over the internet: no account, no tracking. To give the lesson to the student, save it as PDF and send it yourself.',
        'Rien n’est envoyé sur Internet : ni compte, ni suivi. Pour donner le cours à l’élève, enregistre-le en PDF et envoie-le toi-même.'
      ) +
      '</p><small>' +
      en(
        'Notes, boards and teaching materials stay in this browser without encryption until removed. Library resources are shared across your tutor profiles. Formulas use ink-on locally.',
        'Notes, tableaux et supports restent en clair dans ce navigateur jusqu’à suppression. La bibliothèque du prof est commune aux cahiers. Les calculs de reconnaissance avec ink-on sont locaux.'
      ) +
      '</small><div id="dataPanel" class="stack dataPanel"></div>' +
      b('editProfile', 'users', en('Manage profile', 'Gérer la fiche'), 'subtle')
  )
  dataPanel()
}
function syncWorkspace(e) {
  if (e.key === catalogKey && side === 'shelf') {
    showShelf()
    return true
  }
  if (e.key === namesKey) {
    people = readLocal(namesKey, [])
    if (!person()) {
      location.reload()
      return true
    }
    if (modal.open) modal.close()
    all()
    return true
  }
  if (e.key === keyFor('plan')) {
    info()
    if (modal.open && modal.querySelector('.study')) planDialog()
    return true
  }
  if (e.key === keyFor('timer')) {
    exercise = readLocal(keyFor('timer'), null)
    renderTimer()
    return true
  }
  return false
}
let exercise = readLocal(keyFor('timer'), null),
  timerDrag = null
function remaining() {
  return exercise?.until ? Math.max(0, exercise.until - Date.now()) : exercise?.left || 0
}
function setExercise(v) {
  exercise = v
  writeLocal(keyFor('timer'), v)
  renderTimer()
}
const hueKey = () => rootKey + 'timer-hue'
const clockColors = ['#21af77', '#ff781d', '#5189f7', '#a374e8', '#e6434e']
function configureTime() {
  const hue = readLocal(hueKey(), clockColors[0])
  document.documentElement.style.setProperty('--clockHue', hue)
  return (
    '<div class="tints">' +
    clockColors
      .map((c, i) =>
        btn(
          'tint:' + i,
          '',
          [en('Green', 'Vert'), 'Orange', en('Blue', 'Bleu'), en('Purple', 'Violet'), en('Red', 'Rouge')][i],
          c === hue ? 'chosen' : '',
          '<i style="background:' + c + '"></i>'
        )
      )
      .join('') +
    '</div>'
  )
}
function setTint(n) {
  writeLocal(hueKey(), clockColors[n])
  configureTime()
  if (modal.open) modal.querySelectorAll('.tints button').forEach((el, i) => el.classList.toggle('chosen', n === i))
}
function timeTone() {
  dialog(
    en('Timer colour', 'Couleur du minuteur'),
    configureTime() +
      '<small>' +
      en('The colour of the clock and of the band at the top.', 'La couleur du cadran et du bandeau du haut.') +
      '</small>'
  )
}
function timerSetup() {
  dialog(
    en('Exercise timer', 'Minuteur d’exercice'),
    '<div class="durations">' +
      [1, 3, 5, 10, 15].map(n => b('minutes:' + n, '', n + ' min', n === 5 ? 'chosen' : 'subtle')).join('') +
      '</div><div class="row">' +
      field('min', en('Minutes', 'Minutes'), '5', 'type="number" min="0" max="120" required') +
      field('sec', en('Seconds', 'Secondes'), '0', 'type="number" min="0" max="59" required') +
      '</div><b>' +
      en('Colour', 'Couleur') +
      '</b>' +
      configureTime() +
      '<small>' +
      en(
        'Drag the clock by its dial. No alarm: the countdown is silent.',
        'Déplace le minuteur par son cadran. Pas d’alarme : le décompte est silencieux.'
      ) +
      '</small>',
    en('Start', 'Démarrer'),
    v => startTimer(60 * Number(v.min) + Number(v.sec))
  )
}
function startTimer(secs) {
  if (!secs) return timerSetup()
  setExercise({
    duration: secs * 1000,
    until: Date.now() + secs * 1000,
    x: exercise?.x ?? 0.53,
    y: exercise?.y ?? 0.055
  })
}
function timerAction(a) {
  if (a === 'timer') return timerSetup()
  if (a.startsWith('minutes:')) {
    modal.close()
    startTimer(+a.split(':')[1] * 60)
    return
  }
  if (!exercise) return
  let left = remaining()
  if (a === 'pauseClock')
    setExercise({ ...exercise, left, until: left && exercise.until ? null : Date.now() + (left || exercise.duration) })
  if (a === 'moreClock')
    setExercise({
      ...exercise,
      duration: exercise.duration + 60000,
      left: left + 60000,
      until: exercise.until ? Date.now() + left + 60000 : null
    })
  if (a === 'stopClock') setExercise(null)
}
function positionTimer() {
  const t = $('#exercise')
  if (!t || !exercise) return
  const x = clamp(exercise.x * room.clientWidth, t.offsetWidth / 2 + 6, room.clientWidth - t.offsetWidth / 2 - 6)
  let y = clamp(exercise.y * room.clientHeight, t.offsetHeight / 2 + 12, room.clientHeight - t.offsetHeight / 2 - 8)
  if (room.clientWidth < 835 && y < 85) y = innerWidth <= 690 ? 148 : 103
  t.style.left = x + 'px'
  t.style.top = y + 'px'
}
function renderTimer() {
  $('#exercise')?.remove()
  configureTime()
  $('#head').style.setProperty('--remaining', '0%')
  if (!exercise) return
  let t = document.createElement('div')
  t.id = 'exercise'
  t.className = 'float'
  t.innerHTML =
    '<div class="clockGrip"><i></i><strong role="timer"></strong></div>' +
    btn('timeTone', 'palette', en('Timer colour', 'Couleur du minuteur'), 'i', '', '', 16) +
    btn(
      'pauseClock',
      remaining() && exercise.until ? 'pause' : 'play',
      remaining() && exercise.until ? 'Pause' : en('Start', 'Démarrer'),
      'i',
      '',
      '',
      16
    ) +
    btn('moreClock', '', en('Add a minute', 'Ajouter une minute'), 'i', '+1') +
    btn('stopClock', 'close', en('Remove timer', 'Retirer le minuteur'), 'i', '', '', 16)
  room.append(t)
  positionTimer()
  tick()
  let grip = t.querySelector('.clockGrip')
  grip.onpointerdown = e => {
    grip.setPointerCapture(e.pointerId)
    timerDrag = [e.clientX, e.clientY, t.offsetLeft, t.offsetTop]
    grip.onpointermove = m => {
      if (!timerDrag) return
      exercise.x = clamp((timerDrag[2] + m.clientX - timerDrag[0]) / room.clientWidth, 0, 1)
      exercise.y = clamp((timerDrag[3] + m.clientY - timerDrag[1]) / room.clientHeight, 0, 1)
      positionTimer()
    }
    grip.onpointerup = grip.onpointercancel = () => {
      timerDrag = null
      writeLocal(keyFor('timer'), exercise)
    }
  }
}
function tick() {
  if (!exercise) return
  let t = $('#exercise'),
    n = Math.ceil(remaining() / 1000)
  if (!t) return
  let title = String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
  if (t.querySelector('strong').textContent !== title) t.querySelector('strong').textContent = title
  let ratio = clamp(remaining() / exercise.duration, 0, 1)
  t.style.setProperty('--time', 360 * ratio + 'deg')
  $('#head').style.setProperty('--remaining', ratio * 100 + '%')
  t.classList.toggle('soon', n <= 30)
  t.classList.toggle('finished', !n)
  if (!n && t.querySelector('[aria-label="Pause"]')) renderTimer()
}
setInterval(tick, 250)
function pauseIfActive() {
  if (exercise?.until) setExercise({ ...exercise, left: remaining(), until: null })
}
