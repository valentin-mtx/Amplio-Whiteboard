// Amplio desktop: the site of ../dist in its own window, with its own Chromium (no browser needed).
// The pages are served from amplio://app/, a fixed origin. On Windows, notebooks, documents and caches stay in the
// "data" folder next to the program (…\Programs\Amplio\data), when that folder can be written; otherwise, and on
// macOS and Linux, in the system's folder for app data (%APPDATA%\Amplio, ~/Library/Application Support/Amplio,
// ~/.config/Amplio).
const { app, BrowserWindow, Menu, protocol, session, shell, dialog, ipcMain, screen } = require('electron')
const fs = require('fs'),
  path = require('path')

const SCHEME = 'amplio',
  HOST = 'app',
  ORIGIN = SCHEME + '://' + HOST
const root = app.isPackaged ? path.join(process.resourcesPath, 'app') : path.join(__dirname, '..', 'dist')
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.onnx': 'application/octet-stream',
  '.bcmap': 'application/octet-stream',
  '.pfb': 'application/octet-stream',
  '.txt': 'text/plain'
}

// Tests run with a throw-away data folder.
if (process.env.AMPLIO_USER_DATA) app.setPath('userData', process.env.AMPLIO_USER_DATA)
else useInstallFolder()
// The installed program keeps its data beside it. The installer's uninstall step leaves this folder in place on
// updates (desktop/build/installer.nsh). A notebook kept by an earlier version in %APPDATA%\Amplio is copied
// over once; the old folder stays as it was.
function useInstallFolder() {
  if (!app.isPackaged || process.platform !== 'win32') return
  const dir = path.join(path.dirname(process.execPath), 'data')
  try {
    fs.mkdirSync(dir, { recursive: true })
    const t = path.join(dir, '.write-test')
    fs.writeFileSync(t, '')
    fs.rmSync(t)
  } catch {
    return
  }
  const old = process.env.AMPLIO_OLD_DATA || app.getPath('userData')
  const kept = n => ['Local Storage', 'IndexedDB'].some(d => fs.existsSync(path.join(n, d)))
  // Copied to a side folder first, so a copy that fails halfway leaves nothing behind and is tried again next time.
  if (!kept(dir) && path.resolve(old) !== path.resolve(dir) && kept(old)) {
    const tmp = dir + '-copie'
    try {
      fs.rmSync(tmp, { recursive: true, force: true })
      fs.cpSync(old, tmp, {
        recursive: true,
        filter: src => !/[\\/](Singleton\w*|lockfile|Cache|Code Cache|GPUCache|Dawn\w*Cache|Crashpad)$/i.test(src)
      })
      fs.rmSync(dir, { recursive: true, force: true })
      fs.renameSync(tmp, dir)
    } catch {
      try {
        fs.rmSync(tmp, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
      } catch {}
    }
  }
  app.setPath('userData', dir)
}
protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
      codeCache: true
    }
  }
])
if (!app.requestSingleInstanceLock()) app.quit()

let win = null,
  pendingFile = null
const stateFile = () => path.join(app.getPath('userData'), 'window.json')
const readState = () => {
  try {
    return JSON.parse(fs.readFileSync(stateFile(), 'utf8'))
  } catch {
    return {}
  }
}

function serve(request) {
  const url = new URL(request.url)
  if (url.host !== HOST) return new Response('', { status: 404 })
  let rel
  try {
    rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html'
  } catch {
    return new Response('', { status: 400 })
  }
  const file = path.normalize(path.join(root, rel))
  if (!file.startsWith(root + path.sep) && file !== root) return new Response('', { status: 403 })
  return fs.promises.readFile(file).then(
    data =>
      new Response(data, {
        headers: {
          'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff'
        }
      }),
    () => new Response('', { status: 404 })
  )
}

// A backup given by the system (double-click on a .amplio file, or "Open with Amplio").
function backupFrom(args) {
  return args.find(a => /\.amplio$/i.test(a) && fs.existsSync(a))
}
function sendFile(file) {
  if (!file) return
  try {
    const payload = { name: path.basename(file), text: fs.readFileSync(file, 'utf8') }
    if (win && !win.webContents.isLoading()) win.webContents.send('open-file', payload)
    else pendingFile = payload
  } catch {}
}

function createWindow() {
  const s = readState()
  // A place saved on a screen that is no longer connected would open the window out of sight.
  if (
    s.x != null &&
    !screen.getAllDisplays().some(d => {
      const a = d.workArea
      return s.x < a.x + a.width - 80 && s.x + (s.width || 0) > a.x + 80 && s.y >= a.y - 20 && s.y < a.y + a.height - 80
    })
  ) {
    delete s.x
    delete s.y
  }
  win = new BrowserWindow({
    width: s.width || 1440,
    height: s.height || 900,
    x: s.x,
    y: s.y,
    minWidth: 760,
    minHeight: 520,
    show: false,
    title: 'Amplio Whiteboard',
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    icon: path.join(root, 'icons', 'icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
      backgroundThrottling: false
    }
  })
  if (s.maximized) win.maximize()
  // The lesson board opens in full screen (F11 leaves it); AMPLIO_WINDOWED=1 keeps a window, for the tests.
  win.once('ready-to-show', () => {
    win.show()
    if (process.env.AMPLIO_WINDOWED !== '1') win.setFullScreen(true)
  })
  win.webContents.setVisualZoomLevelLimits(1, 1)
  win.on('close', () => {
    try {
      fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() }))
    } catch {}
  })
  win.on('closed', () => {
    win = null
  })
  win.webContents.on('did-finish-load', () => {
    if (pendingFile) {
      win.webContents.send('open-file', pendingFile)
      pendingFile = null
    }
  })
  // F11 or Ctrl/Cmd+Shift+F: full screen for the lesson. Ctrl/Cmd+Shift+I opens the developer tools.
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return
    const mod = input.control || input.meta
    if (input.key === 'F11' || (mod && input.shift && input.key.toLowerCase() === 'f')) {
      win.setFullScreen(!win.isFullScreen())
      e.preventDefault()
    }
    if (mod && input.shift && input.key.toLowerCase() === 'i') {
      win.webContents.toggleDevTools()
      e.preventDefault()
    }
  })
  // Links to the web open in the usual browser; the guide (mvp.html) opens in an Amplio window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(ORIGIN + '/'))
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          autoHideMenuBar: true,
          icon: path.join(root, 'icons', 'icon-512.png'),
          webPreferences: { sandbox: true, contextIsolation: true }
        }
      }
    if (/^https?:\/\//.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(ORIGIN + '/')) {
      e.preventDefault()
      if (/^https?:\/\//.test(url)) shell.openExternal(url)
    }
  })
  win.loadURL(ORIGIN + '/index.html')
}

// The lesson's PDF: same pages as the browser print, saved straight to a file.
// The Quit button of the header: the page has saved first; closing the window ends the app.
ipcMain.handle('quit', () => app.quit())
ipcMain.handle('save-pdf', async (event, name) => {
  const w = BrowserWindow.fromWebContents(event.sender)
  const safe =
    String(name || 'Amplio Whiteboard')
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .trim()
      .slice(0, 120) || 'Amplio Whiteboard'
  const test = process.env.AMPLIO_TEST_PDF
  const { canceled, filePath } = test
    ? { filePath: test }
    : await dialog.showSaveDialog(w, {
        title: 'Enregistrer le cours en PDF',
        defaultPath: path.join(app.getPath('documents'), safe + '.pdf'),
        filters: [{ name: 'PDF', extensions: ['pdf'] }]
      })
  if (canceled || !filePath) return { ok: false, canceled: true }
  const data = await event.sender.printToPDF({ preferCSSPageSize: true, printBackground: true })
  await fs.promises.writeFile(filePath, data)
  if (!test) shell.openPath(filePath)
  return { ok: true, path: filePath }
})

app.on('second-instance', (e, argv) => {
  if (win) {
    if (win.isMinimized()) win.restore()
    win.focus()
  }
  sendFile(backupFrom(argv))
})
app.on('open-file', (e, file) => {
  e.preventDefault()
  sendFile(file)
})

app.whenReady().then(() => {
  protocol.handle(SCHEME, serve)
  // Nothing in Amplio needs the camera, the microphone, the location or notifications.
  const allowed = new Set(['clipboard-sanitized-write', 'fullscreen', 'persistent-storage', 'pointerLock'])
  session.defaultSession.setPermissionRequestHandler((wc, permission, done) => done(allowed.has(permission)))
  session.defaultSession.setPermissionCheckHandler((wc, permission) => allowed.has(permission))
  // Downloads (backup file, PNG of a page): ask where to save them, starting in Documents.
  session.defaultSession.on('will-download', (e, item) =>
    item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('documents'), item.getFilename()) })
  )
  if (process.platform === 'darwin')
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]))
  else Menu.setApplicationMenu(null)
  pendingFile = null
  createWindow()
  sendFile(backupFrom(process.argv.slice(1)))
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) createWindow()
  })
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
