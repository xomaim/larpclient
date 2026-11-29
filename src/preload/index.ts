import { webFrame } from "electron";
import { readFileSync } from "fs";
import { join } from "path";

// Run our renderer bundle in Discord's own page context (main world),
// so it can reach Discord's webpack modules. Same trick Vencord uses.
const code = readFileSync(join(__dirname, "renderer.js"), "utf8");
webFrame.executeJavaScript(code + "\n//# sourceURL=larpclient-renderer.js");
