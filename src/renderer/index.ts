import { register, startAll } from "./plugins";
import noTyping from "./plugins/noTyping";
import quickCss from "./plugins/quickCss";
import { initUi } from "./ui";
import { initWebpack, onWebpackReady } from "./webpack";

// Add new plugins here
register(quickCss, noTyping);

console.log("%c[LarpClient] loaded", "color:#5865f2;font-weight:bold");

initWebpack();
onWebpackReady(() => {
    startAll();
    initUi();
});
