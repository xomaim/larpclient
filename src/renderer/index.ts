import { register, startAll } from "./plugins";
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
register(themes, quickCss, bigEmojis, fakeNitro, messageLogger, hiddenChannels, noTyping);

console.log("%c[LarpClient] loaded", "color:#a855f7;font-weight:bold;font-size:14px");

initWebpack();
onWebpackReady(() => {
    startAll();
    initUi();
});
