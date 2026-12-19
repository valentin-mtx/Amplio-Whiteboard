// The only bridge between the page and the system: a version flag, the PDF export, quitting and files opened
// with Amplio Whiteboard.
const { contextBridge, ipcRenderer } = require('electron')
const handlers = []
let waiting = []
ipcRenderer.on('open-file', (e, file) => {
  if (handlers.length) handlers.forEach(f => f(file))
  else waiting.push(file)
})
contextBridge.exposeInMainWorld('amplioDesktop', {
  platform: process.platform,
  savePDF: name => ipcRenderer.invoke('save-pdf', String(name || '')),
  quit: () => ipcRenderer.invoke('quit'),
  onOpenFile: f => {
    handlers.push(f)
    waiting.forEach(x => f(x))
    waiting = []
  }
})
