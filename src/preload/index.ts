import { contextBridge, ipcRenderer, webFrame } from "electron";
import { readFileSync } from "fs";
import { join } from "path";

// Small bridge so the settings page can talk to the main process (tray / startup).
contextBridge.exposeInMainWorld("LarpNative", {
    getSettings: () => ipcRenderer.invoke("larp:get-settings"),
    setSettings: (patch: any) => ipcRenderer.invoke("larp:set-settings", patch),
    version: () => ipcRenderer.invoke("larp:version"),
    onOpenSettings: (cb: () => void) => ipcRenderer.on("larp:open-settings", () => cb())
});

// Run our renderer bundle in Discord's page (main world) so it can reach Discord's modules.
const code = readFileSync(join(__dirname, "renderer.js"), "utf8");
webFrame.executeJavaScript(code + "\n//# sourceURL=larpclient-renderer.js");
