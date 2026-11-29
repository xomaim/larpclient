import { register, startAll } from "./plugins";
import blackProfiles from "./plugins/blackProfiles";
import bigEmojis from "./plugins/bigEmojis";
import fakeNitro from "./plugins/fakeNitro";
import hiddenChannels from "./plugins/hiddenChannels";
import messageLogger from "./plugins/messageLogger";
import noTyping from "./plugins/noTyping";
import quickCss from "./plugins/quickCss";
import themes from "./plugins/themes";
import { initUi } from "./ui";
import { initWebpack, onWebpackReady } from "./webpack";

// Add new plugins here (order = order in settings)
register(themes, blackProfiles, quickCss, bigEmojis, fakeNitro, messageLogger, hiddenChannels, noTyping);

console.log("%c[LarpClient] loaded", "color:#a855f7;font-weight:bold;font-size:14px");

// settings UI + shortcut load as soon as the page exists, even if plugins fail
const whenDom = (cb: () => void) =>
    document.body ? cb() : document.addEventListener("DOMContentLoaded", cb, { once: true });
whenDom(() => {
    try { initUi(); } catch (e) { console.error("[LarpClient] UI failed", e); }
});

initWebpack();
onWebpackReady(() => {
    console.log("[LarpClient] Discord modules found, starting plugins");
    startAll();
    toast("LarpClient loaded · Ctrl+Shift+L for settings");
});

function toast(text: string) {
    const t = document.createElement("div");
    t.textContent = text;
    t.style.cssText = "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:100001;background:#7c3aed;color:#fff;padding:10px 16px;border-radius:8px;font:600 14px sans-serif;box-shadow:0 6px 20px #0008";
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 4000);
}
