// Installable app and data safety: service worker (offline use), install button, persistent storage and a
// complete backup file (.amplio) that moves every notebook, preference and document to another browser or port.
const APP_VERSION = '3.4.1'
let installPrompt = null
// The desktop app (Electron, ../desktop) brings its own engine and data folder: no service worker, nothing to install.
const desktop = !!window.amplioDesktop
const standalone = () => desktop || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  installPrompt = e
})
addEventListener('appinstalled', () => {
  installPrompt = null
  protectStorage()
  toast(
    en(
      'Amplio Whiteboard is installed · it also opens offline',
      'Amplio Whiteboard est installé · il s’ouvre aussi hors ligne'
    )
  )
})

if (!desktop && 'serviceWorker' in navigator && isSecureContext) {
  addEventListener('load', () => {
    const first = !navigator.serviceWorker.controller
    navigator.serviceWorker
      .register('sw.js')
      .then(reg => {
        // The heavy files (formula model, PDF reader) are fetched in the background for the installed app and the
        // local copy; a hosted site caches them only when they are first used.
        const warm = () => idle(() => navigator.serviceWorker.ready.then(r => r.active?.postMessage('warm')), 4000)
        if (standalone() || ['127.0.0.1', 'localhost'].includes(location.hostname)) warm()
        if (first) navigator.serviceWorker.ready.then(() => console.info('Amplio: offline copy ready'))
        reg.update?.().catch(() => {})
      })
      .catch(() => {})
  })
}
if (standalone() && !desktop) protectStorage()
// The window title bar of the installed app follows the board theme.
const themeMeta = document.querySelector('meta[name=theme-color]')
function themeBar() {
  themeMeta?.setAttribute('content', isNight() ? '#141414' : '#ffffff')
}
new MutationObserver(themeBar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
themeBar()

// Browsers may evict site data under storage pressure (Safari after 7 days without a visit); a persisted
// origin is kept. Chrome and Edge grant it silently to installed apps, Firefox asks once.
async function protectStorage() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) return await navigator.storage.persist()
    return !!(await navigator.storage?.persisted?.())
  } catch {
    return false
  }
}
async function storageState() {
  const out = { persisted: false, usage: 0, quota: 0 }
  try {
    out.persisted = !!(await navigator.storage?.persisted?.())
    Object.assign(out, (await navigator.storage?.estimate?.()) || {})
  } catch {}
  return out
}
const megabytes = n =>
  (n / 1048576).toFixed(n < 1048576 * 10 ? 1 : 0).replace('.', fr ? ',' : '.') + ' Mo'.replace('Mo', fr ? 'Mo' : 'MB')

// ---- Backup ------------------------------------------------------------------------------------------------
// Format: {format:'amplio-backup', version:1, app, created, local:{key:string}, store:{key:value}}. Blobs
// (imported PDF files) become {blob:type, name, data:base64}. Only Amplio's own keys are read or replaced.
const BACKUP_FORMAT = 'amplio-backup',
  ownKey = k => k.startsWith('tandem-')
function storeAll(op, entries) {
  depot('-').catch(() => null)
  return database.then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction('resources', op === 'read' ? 'readonly' : 'readwrite'),
          st = tx.objectStore('resources'),
          out = {}
        if (op === 'read') {
          const keys = st.getAllKeys(),
            values = st.getAll()
          tx.oncomplete = () => {
            keys.result.forEach((k, i) => (out[k] = values.result[i]))
            resolve(out)
          }
        } else {
          st.clear()
          for (const [k, v] of entries) st.put(v, k)
          tx.oncomplete = () => resolve(out)
        }
        tx.onabort = tx.onerror = () => reject(tx.error)
      })
  )
}
const blobToBase64 = b =>
  new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result).split(',')[1])
    r.onerror = reject
    r.readAsDataURL(b)
  })
function base64ToBlob(data, type) {
  const bin = atob(data),
    a = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i)
  return new Blob([a], { type })
}
async function makeBackup() {
  flushSave()
  const local = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (ownKey(k)) local[k] = localStorage.getItem(k)
  }
  const store = {}
  for (const [k, v] of Object.entries(await storeAll('read')))
    store[k] =
      v instanceof Blob
        ? { blob: v.type || 'application/octet-stream', name: v.name || '', data: await blobToBase64(v) }
        : v
  return { format: BACKUP_FORMAT, version: 1, app: APP_VERSION, created: new Date().toISOString(), local, store }
}
function saveFile(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
async function exportBackup() {
  try {
    toast(en('Preparing the backup…', 'Préparation de la sauvegarde…'))
    const data = JSON.stringify(await makeBackup()),
      day = new Date().toISOString().slice(0, 10)
    saveFile(new Blob([data], { type: 'application/json' }), 'amplio-' + day + '.amplio')
    writeLocal(rootKey + 'backup-at', Date.now())
    toast(en('Backup downloaded · keep it somewhere safe', 'Sauvegarde téléchargée · range-la en lieu sûr'))
  } catch (error) {
    console.error(error)
    toast(en('Backup failed', 'Sauvegarde impossible'))
  }
}
function checkBackup(b) {
  if (b?.format !== BACKUP_FORMAT || b.version !== 1 || typeof b.local !== 'object' || typeof b.store !== 'object')
    throw Error('format')
  for (const [k, v] of Object.entries(b.local)) if (!ownKey(k) || typeof v !== 'string') throw Error('key ' + k)
  for (const [k, v] of Object.entries(b.store))
    if (!/^(sheet|pic|document):[\w.-]+$/.test(k) || !(typeof v === 'string' || (v && typeof v.data === 'string')))
      throw Error('entry ' + k)
  return b
}
function pickBackup() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.amplio,application/json'
  input.onchange = () => input.files[0] && readBackup(input.files[0])
  input.click()
}
async function readBackup(file) {
  let b
  try {
    b = checkBackup(JSON.parse(await file.text()))
  } catch {
    toast(en('This file is not an Amplio Whiteboard backup', 'Ce fichier n’est pas une sauvegarde Amplio Whiteboard'))
    return
  }
  let names = []
  try {
    names = JSON.parse(b.local[namesKey] || '[]')
  } catch {}
  const when = new Date(b.created).toLocaleString(fr ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' })
  dialog(
    en('Restore a backup?', 'Restaurer la sauvegarde ?'),
    '<p>' +
      esc(en('Backup of ', 'Sauvegarde du ') + when) +
      ' · ' +
      (Array.isArray(names) ? names.length : 0) +
      ' ' +
      en('profiles', 'profils') +
      ' · ' +
      Object.keys(b.store).length +
      ' ' +
      en('documents', 'documents') +
      '</p><p>' +
      en(
        'It replaces the notebooks, preferences and documents of Amplio Whiteboard in this browser. Export a backup first if you want to keep them.',
        'Elle remplace les cahiers, réglages et documents d’Amplio Whiteboard dans ce navigateur. Exporte d’abord une sauvegarde pour les garder.'
      ) +
      '</p>',
    en('Restore', 'Restaurer'),
    () => restoreBackup(b)
  )
}
async function restoreBackup(b) {
  try {
    const entries = Object.entries(b.store).map(([k, v]) => {
      if (typeof v === 'string') return [k, v]
      const blob = base64ToBlob(v.data, v.blob)
      return [k, v.name && typeof File === 'function' ? new File([blob], v.name, { type: blob.type }) : blob]
    })
    await storeAll('write', entries)
    saveWait = null
    for (const k of Object.keys(localStorage)) if (ownKey(k)) localStorage.removeItem(k)
    for (const [k, v] of Object.entries(b.local)) localStorage.setItem(k, v)
    removeEventListener('pagehide', flushSave)
    // A plain reload: the startup falls back on the restored profiles if the current one is not among them.
    location.reload()
  } catch (error) {
    console.error(error)
    toast(en('Restore failed: not enough space?', 'Restauration impossible : espace insuffisant ?'))
  }
}
// An installed Chrome or Edge app opens .amplio files given to it by the system (file_handlers in the manifest).
window.launchQueue?.setConsumer(async params => {
  for (const h of params.files || []) {
    readBackup(await h.getFile())
    break
  }
})
window.amplioDesktop?.onOpenFile(f => readBackup(new File([f.text], f.name, { type: 'application/json' })))

// ---- Dialog parts ------------------------------------------------------------------------------------------
async function dataPanel() {
  const box = $('#dataPanel')
  if (!box) return
  const s = await storageState(),
    at = readLocal(rootKey + 'backup-at', 0)
  box.innerHTML =
    '<b>' +
    en('Backup', 'Sauvegarde') +
    '</b><small>' +
    (at
      ? en('Last backup: ', 'Dernière sauvegarde : ') + new Date(at).toLocaleDateString(fr ? 'fr-FR' : 'en-GB')
      : en(
          'No backup yet. A backup file moves everything to another computer or browser.',
          'Aucune sauvegarde. Le fichier de sauvegarde transporte tout vers un autre ordinateur ou navigateur.'
        )) +
    '</small><div class="spread">' +
    b('app:backup', 'download', en('Export a backup', 'Exporter une sauvegarde'), 'subtle') +
    b('app:restore', 'upload', en('Restore', 'Restaurer'), 'subtle') +
    '</div><small>' +
    (s.usage ? megabytes(s.usage) + en(' used', ' utilisés') + ' · ' : '') +
    (desktop
      ? en(
          'Kept in the Amplio Whiteboard data folder of this computer',
          'Conservées dans le dossier de données d’Amplio Whiteboard de cet ordinateur'
        )
      : s.persisted
        ? en('Storage protected from automatic clean-up', 'Stockage protégé du nettoyage automatique')
        : en(
            'The browser may clear this data when space runs low',
            'Le navigateur peut effacer ces données s’il manque de place'
          )) +
    '</small>' +
    (s.persisted || desktop ? '' : b('app:protect', 'lock', en('Protect my data', 'Protéger mes données'), 'subtle'))
}
function installPanel() {
  if (desktop)
    return (
      '<small>' +
      en('Amplio Whiteboard desktop ', 'Amplio Whiteboard pour ordinateur ') +
      APP_VERSION +
      en(' · F11: full screen', ' · F11 : plein écran') +
      '</small>'
    )
  if (standalone())
    return (
      '<small>' +
      en(
        'Amplio Whiteboard runs as an installed app and opens offline.',
        'Amplio Whiteboard fonctionne comme une application installée et s’ouvre hors ligne.'
      ) +
      '</small>'
    )
  if (installPrompt)
    return (
      b('app:install', 'download', en('Install the app', 'Installer l’application'), 'primary') +
      '<small>' +
      en(
        'It then opens in its own window, also offline.',
        'Elle s’ouvre ensuite dans sa propre fenêtre, même hors ligne.'
      ) +
      '</small>'
    )
  const safari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)
  return (
    '<small>' +
    (safari
      ? en(
          'To install: File › Add to Dock (macOS) or Share › Add to Home Screen (iPad).',
          'Pour installer : Fichier › Ajouter au Dock (macOS) ou Partager › Sur l’écran d’accueil (iPad).'
        )
      : en(
          'To install, open Amplio Whiteboard in Chrome or Edge and use the install icon of the address bar.',
          'Pour installer, ouvre Amplio Whiteboard dans Chrome ou Edge et utilise l’icône d’installation de la barre d’adresse.'
        )) +
    '</small>'
  )
}
async function appAction(a) {
  if (a === 'app:backup') return exportBackup()
  if (a === 'app:restore') return pickBackup()
  if (a === 'app:protect') {
    const ok = await protectStorage()
    toast(
      ok
        ? en('Storage protected', 'Stockage protégé')
        : en(
            'The browser declined; install the app or export backups',
            'Le navigateur a refusé ; installe l’application ou exporte des sauvegardes'
          )
    )
    return dataPanel()
  }
  if (a === 'app:install' && installPrompt) {
    const p = installPrompt
    installPrompt = null
    p.prompt()
    const r = await p.userChoice.catch(() => null)
    if (r?.outcome !== 'accepted') installPrompt = p
    if (modal.open) modal.close()
  }
}
// A short reminder when real notebooks have gone 14 days without a backup (at most once a week, never live).
setTimeout(() => {
  const now = Date.now(),
    day = 864e5,
    last = readLocal(rootKey + 'backup-at', 0),
    asked = readLocal(rootKey + 'backup-nudge', 0)
  const real = people.some(p => !p.demo)
  if (!real || S.live || now - last < 14 * day || now - asked < 7 * day) return
  writeLocal(rootKey + 'backup-nudge', now)
  toast(
    en(
      'Tip: export a backup of your notebooks (Local data window)',
      'Conseil : exporte une sauvegarde de tes cahiers (fenêtre Confidentialité)'
    )
  )
}, 4000)
