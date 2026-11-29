import { app, BrowserWindow, ipcMain, Menu, nativeImage, session, shell, Tray } from "electron";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

const DISCORD_URL = "https://discord.com/app";
const ICON = join(__dirname, "icon.png");
const TRAY_ICON = join(__dirname, "tray.png");

app.setName("LarpClient");
if (process.platform === "win32") app.setAppUserModelId("com.xomaim.larpclient");

// ---------- native settings (saved in %APPDATA%/LarpClient/settings.json) ----------
interface NativeSettings { minimizeToTray: boolean; startWithWindows: boolean; startMinimized: boolean; }
const SETTINGS_FILE = join(app.getPath("userData"), "settings.json");
let settings: NativeSettings = { minimizeToTray: true, startWithWindows: false, startMinimized: false };
try { if (existsSync(SETTINGS_FILE)) settings = { ...settings, ...JSON.parse(readFileSync(SETTINGS_FILE, "utf8")) }; } catch { }
const saveSettings = () => writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));

function applyStartup() {
    if (process.platform === "linux") return;
    app.setLoginItemSettings({ openAtLogin: settings.startWithWindows, args: ["--startup"] });
}

// ---------- single instance ----------
if (!app.requestSingleInstanceLock()) app.quit();

let win: BrowserWindow | null = null;
let tray: Tray | null = null;
let quitting = false;

function showWindow() {
    if (!win) return createWindow();
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
}

function createWindow() {
    const startHidden = process.argv.includes("--startup") && settings.startMinimized;
    win = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 940,
        minHeight: 500,
        title: "LarpClient",
        icon: ICON,
        show: !startHidden,
        backgroundColor: "#1e1f22",
        autoHideMenuBar: true,
        webPreferences: {
            preload: join(__dirname, "preload.js"),
            contextIsolation: true,
            sandbox: false,
            nodeIntegration: false
        }
    });

    // keep our name in the title bar
    win.on("page-title-updated", (e, title) => {
        e.preventDefault();
        win?.setTitle(title.replace(/Discord/g, "LarpClient"));
    });

    // Ctrl+Shift+L handled by the app itself, so Discord can't swallow it
    win.webContents.on("before-input-event", (e, input) => {
        if (input.type === "keyDown" && input.control && input.shift && input.key.toLowerCase() === "l") {
            e.preventDefault();
            win?.webContents.send("larp:open-settings");
        }
        if (input.type === "keyDown" && input.key === "F12") win?.webContents.toggleDevTools();
    });

    win.on("close", e => {
        if (!quitting && settings.minimizeToTray && tray) {
            e.preventDefault();
            win?.hide();
        }
    });
    win.on("closed", () => { win = null; });

    win.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//.test(url) && !/^https:\/\/([a-z]+\.)?discord\.com/.test(url)) {
            shell.openExternal(url);
            return { action: "deny" };
        }
        return { action: "allow" };
    });

    win.loadURL(DISCORD_URL);
}

function createTray() {
    tray = new Tray(nativeImage.createFromPath(TRAY_ICON));
    tray.setToolTip("LarpClient");
    tray.setContextMenu(Menu.buildFromTemplate([
        { label: "Open LarpClient", click: showWindow },
        { label: "LarpClient Settings", click: () => { showWindow(); win?.webContents.send("larp:open-settings"); } },
        { type: "separator" },
        { label: "Reload", click: () => win?.reload() },
        { label: "Quit", click: () => { quitting = true; app.quit(); } }
    ]));
    tray.on("click", showWindow);
}

// ---------- IPC for the settings page ----------
ipcMain.handle("larp:get-settings", () => settings);
ipcMain.handle("larp:set-settings", (_e, patch: Partial<NativeSettings>) => {
    settings = { ...settings, ...patch };
    saveSettings();
    applyStartup();
    return settings;
});
ipcMain.handle("larp:version", () => app.getVersion());

app.on("second-instance", showWindow);
app.on("before-quit", () => { quitting = true; });

app.whenReady().then(() => {
    session.defaultSession.webRequest.onBeforeRequest(
        { urls: ["https://*.discord.com/api/v*/science", "https://*.discord.com/api/v*/metrics*"] },
        (_details, cb) => cb({ cancel: true })
    );

    applyStartup();
    createTray();
    createWindow();
    app.on("activate", showWindow);
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin" && !tray) app.quit();
});
