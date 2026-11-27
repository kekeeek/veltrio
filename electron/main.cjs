// Veltrio — processus principal Electron (Windows portable)
const { app, BrowserWindow, protocol, net, shell, session } = require("electron");
const path = require("path");
const { pathToFileURL } = require("url");
const fs = require("fs");

const DEV_URL = process.env.VELTRIO_DEV_URL; // défini par `npm run electron:dev`
const SCHEME = "app";
const HOST = "veltrio";
const APP_ORIGIN = `${SCHEME}://${HOST}`;
const DIST = path.join(__dirname, "..", "dist");

// Schéma "standard" : les chemins absolus (/assets/..) et la route admin secrète
// (history.pushState) fonctionnent comme sur le web, ce que file:// ne permet pas.
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

if (!app.requestSingleInstanceLock()) app.quit();

let win;
const isSafeExternal = (u) => { try { const p = new URL(u).protocol; return p === "https:" || p === "mailto:"; } catch { return false; } };
const isInternal = (u) => u.startsWith(APP_ORIGIN + "/") || (DEV_URL && u.startsWith(DEV_URL));

function createWindow() {
  const iconPath = path.join(__dirname, "..", "build", "icon.ico");
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1000, minHeight: 650, show: false,
    autoHideMenuBar: true, backgroundColor: "#f7f8fc",
    ...(fs.existsSync(iconPath) ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
    },
  });
  win.once("ready-to-show", () => win.show());

  // Pop-ups : https/mailto -> navigateur système. about:blank -> uniquement pour l'export PDF/impression.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === "about:blank" || url === "") {
      return { action: "allow", overrideBrowserWindowOptions: { width: 900, height: 700, autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } } };
    }
    if (isSafeExternal(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (isInternal(url)) return;
    e.preventDefault();
    if (isSafeExternal(url)) shell.openExternal(url);
  });

  win.loadURL(DEV_URL || `${APP_ORIGIN}/`);
}

app.whenReady().then(() => {
  protocol.handle(SCHEME, (request) => {
    const { pathname } = new URL(request.url);
    let rel = decodeURIComponent(pathname).replace(/^\/+/, "");
    let file = path.normalize(path.join(DIST, rel));
    if (!file.startsWith(DIST)) return new Response("Forbidden", { status: 403 });
    // Repli SPA : toute route sans fichier réel renvoie index.html
    if (!path.extname(rel) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      if (path.extname(rel)) return new Response("Not found", { status: 404 });
      file = path.join(DIST, "index.html");
    }
    return net.fetch(pathToFileURL(file).toString());
  });
  // Aucune permission d'appareil (caméra, micro, géoloc...) accordée
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
