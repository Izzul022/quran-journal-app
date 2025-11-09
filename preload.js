// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  readJournal: function() {
    return ipcRenderer.invoke('readJournal');
  },
  saveJournal: function(entry) {
    return ipcRenderer.invoke('saveJournal', entry);
  },
  deleteJournal: function(surahNumber) {
    return ipcRenderer.invoke('deleteJournal', surahNumber);
  }
});
