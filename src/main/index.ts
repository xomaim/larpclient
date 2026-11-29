import { app, BrowserWindow, session, shell } from "electron";
import { join } from "path";

const DISCORD_URL = "https://discord.com/app";

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 940,
        minHeight: 500,
        title: "LarpClient",
        backgroundColor: "#313338",
        autoHideMenuBar: true,
        webPreferences: {
            preload: join(__dirname, "preload.js"),
            contextIsolation: true,
            sandbox: false, // preload needs fs to read renderer.js
            nodeIntegration: false
        }
    });

    // open external links in the real browser
    win.webContents.setWindowOpenHandler(({ url }) => {
        if (/^https?:\/\//.test(url) && !url.startsWith("https://discord.com")) {
            shell.openExternal(url);
            return { action: "deny" };
        }
        return { action: "allow" };
    });

    win.loadURL(DISCORD_URL);
}

app.whenReady().then(() => {
    // block Discord telemetry (same idea as Vencord's NoTrack)
    session.defaultSession.webRequest.onBeforeRequest(
        { urls: ["https://*.discord.com/api/v*/science", "https://*.discord.com/api/v*/metrics*"] },
        (_details, cb) => cb({ cancel: true })
    );

    createWindow();
    app.on("activate", () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});
