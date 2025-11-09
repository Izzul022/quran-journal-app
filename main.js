// main.js
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  mainWindow.loadFile('renderer/index.html');

  const menuTemplate = [
    {
      label: 'Menu',
      submenu: [
        { label: 'Home', click: function() { mainWindow.loadFile('renderer/index.html'); } },
        { label: 'Surah List', click: function() { mainWindow.loadFile('renderer/surah-list.html'); } },
        { label: 'My Journal', click: function() { mainWindow.loadFile('renderer/journal.html'); } },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }
  ];
  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);
}

app.on('ready', function() {
  createWindow();
});

function getFilePath() {
  return path.join(app.getPath('userData'), 'journal.json');
}

function readData() {
  try {
    if (!fs.existsSync(getFilePath())) {
      fs.writeFileSync(getFilePath(), JSON.stringify({ entries: [] }));
    }
    const content = fs.readFileSync(getFilePath());
    return JSON.parse(content);
  } catch (error) {
    return { entries: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(getFilePath(), JSON.stringify(data, null, 2));
}

ipcMain.handle('readJournal', function() {
  try {
    return readData();
  } catch (error) {
    return { entries: [] };
  }
});

ipcMain.handle('saveJournal', function(event, newEntry) {
  try {
    var data = readData();
    var found = false;
    for (var i = 0; i < data.entries.length; i++) {
      if (data.entries[i].surahNumber === newEntry.surahNumber) {
        data.entries[i] = newEntry;
        found = true;
        break;
      }
    }
    if (!found) {
      data.entries.push(newEntry);
    }
    writeData(data);
    return { success: true, message: "Saved successfully" };
  } catch (error) {
    return { success: false, message: "Failed to save." };
  }
});

ipcMain.handle('deleteJournal', function(event, surahNumber) {
  try {
    var data = readData();
    var newList = [];
    for (var i = 0; i < data.entries.length; i++) {
      if (data.entries[i].surahNumber !== surahNumber) {
        newList.push(data.entries[i]);
      }
    }
    data.entries = newList;
    writeData(data);
    return { success: true, message: "Deleted successfully" };
  } catch (error) {
    return { success: false, message: "Failed to delete." };
  }
});
