'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const on = (ch) => (cb) => ipcRenderer.on(ch, (_e, p) => cb(p));
contextBridge.exposeInMainWorld('wp', {
  getInit: () => ipcRenderer.invoke('get-init'),
  onIcons: on('icons'),
  onInput: on('input'),
  onSettings: on('settings'),
  onPaused: on('paused'),
  onBigEvent: on('big-event'),
  setMode: (id, displayId) => ipcRenderer.send('set-mode', id, displayId),
  stepMode: (delta) => ipcRenderer.send('step-mode', delta),
  triggerBigEvent: () => ipcRenderer.send('trigger-big-event'),
  updateSettings: (p) => ipcRenderer.send('update-settings', p),
  reportError: (m) => ipcRenderer.send('renderer-error', m),
  openKofi: () => ipcRenderer.send('open-kofi')
});
