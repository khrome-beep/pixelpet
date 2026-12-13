// Bridge between the game page and the app. Only a few, fixed commands are exposed.
const { contextBridge, ipcRenderer } = require('electron');
const info = ipcRenderer.sendSync('pp:info');
const ALLOWED = new Set(['place','getBounds','setBounds','show','hide','ignore','displays','quit','reload','checkUpdate','applyUpdate']);
contextBridge.exposeInMainWorld('ppNative', {
  version: info.version,
  dev: info.dev,
  invoke: (cmd, ...args) => ALLOWED.has(cmd) ? ipcRenderer.invoke('pp:' + cmd, ...args) : Promise.reject(new Error('blocked'))
});
