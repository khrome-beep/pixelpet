const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage, shell } = require('electron');
const path = require('path');

const DEV = process.argv.includes('--dev');
let win = null, tray = null, quitting = false, autoUpdater = null;

if (!app.requestSingleInstanceLock()) { app.quit(); }
else app.on('second-instance', () => { if (win) { win.show(); win.focus(); } });

app.setAppUserModelId('com.pixelpet.app');

function createWindow() {
  const wa = screen.getPrimaryDisplay().workArea, w = 300, h = 260;
  win = new BrowserWindow({
    width: w, height: h, x: wa.x + wa.width - w - 20, y: wa.y + wa.height - h - 20,
    frame: false, transparent: true, hasShadow: false, resizable: false, alwaysOnTop: true,
    fullscreenable: false, maximizable: false, backgroundColor: '#00000000',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: false, devTools: DEV
    }
  });
  win.setAlwaysOnTop(true, 'floating');
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  // Closing the window (taskbar, Alt+F4, power button) really ends the app.
  win.on('close', () => { quitting = true; });
  win.on('closed', () => { win = null; app.quit(); });
}

function createTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, 'assets', 'icon.png')).resize({ width: 16, height: 16 });
  tray = new Tray(img);
  tray.setToolTip('Pixel Pet');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Show pet', click: () => { win && win.show(); } },
    { label: 'Hide pet', click: () => { win && win.hide(); } },
    { label: 'Reload', click: () => { win && win.webContents.executeJavaScript('try{save();keepTamer()}catch(e){};location.reload()').catch(() => {}); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { win ? win.webContents.executeJavaScript('try{quitApp()}catch(e){}').catch(() => app.quit()) : app.quit(); setTimeout(() => app.quit(), 2500); } }
  ]));
  tray.on('click', () => { if (!win) return; win.isVisible() ? win.focus() : win.show(); });
}

/* ---------- updates (GitHub Releases) ---------- */
function updater() {
  if (!app.isPackaged) return null;
  if (!autoUpdater) {
    autoUpdater = require('electron-updater').autoUpdater;
    autoUpdater.autoDownload = false;
    autoUpdater.autoInstallOnAppQuit = true;
  }
  return autoUpdater;
}
const noteText = n => !n ? '' : (Array.isArray(n) ? n.map(x => x.note || '').join(' ') : String(n)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
async function checkUpdate() {
  const u = updater(), from = 'v' + app.getVersion();
  if (!u) return { status: 'updates only work in the installed app', to: from };
  try {
    const r = await u.checkForUpdates();
    if (!r || !r.isUpdateAvailable) return { status: 'up to date', to: from };
    await u.downloadUpdate();
    return { changed: true, from, to: 'v' + r.updateInfo.version, notes: noteText(r.updateInfo.releaseNotes) };
  } catch (e) { return { status: String((e && e.message) || e).split('\n')[0].slice(0, 80), to: from }; }
}

/* ---------- commands from the game ---------- */
ipcMain.on('pp:info', e => { e.returnValue = { version: app.getVersion(), dev: DEV }; });
const H = (n, f) => ipcMain.handle('pp:' + n, (_e, ...a) => f(...a));
H('getBounds', () => win ? win.getBounds() : null);
H('setBounds', b => { if (win && b) win.setBounds({ x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) }); });
H('place', o => {
  if (!win) return;
  o = o || {}; const b = win.getBounds(), w = Math.round(o.width || b.width), h = Math.round(o.height || b.height);
  if (o.anchor === 'bottom_right') {
    const wa = screen.getDisplayMatching(b).workArea, m = o.margin || 20;
    win.setBounds({ x: wa.x + wa.width - w - m, y: wa.y + wa.height - h - m, width: w, height: h });
  } else win.setBounds({ x: b.x, y: b.y, width: w, height: h });
});
H('show', () => { win && (win.show(), win.focus()); });
H('hide', () => { win && win.hide(); });
H('ignore', (ign, opts) => { win && win.setIgnoreMouseEvents(!!ign, ign ? { forward: !!(opts && opts.forward) } : undefined); });
H('displays', () => screen.getAllDisplays().map(d => ({ id: d.id, bounds: d.bounds, workArea: d.workArea, scaleFactor: d.scaleFactor })));
H('quit', () => { quitting = true; app.quit(); });
H('reload', () => { win && win.webContents.reload(); });
H('checkUpdate', checkUpdate);
H('applyUpdate', () => { const u = updater(); if (u) setImmediate(() => { quitting = true; u.quitAndInstall(true, true); }); else app.quit(); });

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow(); createTray();
  // quietly fetch a new version in the background; it installs the next time the app quits
  setTimeout(async () => { const u = updater(); if (u) { try { const r = await u.checkForUpdates(); if (r && r.isUpdateAvailable) await u.downloadUpdate(); } catch (e) {} } }, 15000);
});
app.on('window-all-closed', () => app.quit());
