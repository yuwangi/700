const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // In development, load from Vite dev server
  // In production, might want to load static file or the local server URL
  // For this requirement, we assume the Docker stack is running.
  
  const devUrl = 'http://localhost:3700';
  
  // Clear cache and load with timestamp to force refresh
  win.webContents.session.clearCache().then(() => {
    win.loadURL(`${devUrl}?t=${Date.now()}`).catch((err) => {
      console.log('Error loading URL:', err);
    });
  });

  // win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
