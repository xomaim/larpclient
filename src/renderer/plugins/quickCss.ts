import { store, type Plugin } from "../plugins";

// Your own CSS, loaded after the theme.
const css = store("css", "");
let style: HTMLStyleElement | null = null;
const apply = () => { if (style) style.textContent = css.get(); };

export default {
    name: "QuickCSS",
    description: "Load your own custom CSS into Discord",
    enabledByDefault: true,
    start() {
        style = document.createElement("style");
        style.id = "larpclient-quickcss";
        document.head.appendChild(style);
        apply();
    },
    stop() { style?.remove(); style = null; },
    settingsUi() {
        const t = document.createElement("textarea");
        t.className = "larp-input larp-code";
        t.placeholder = "/* custom CSS */";
        t.value = css.get();
        t.oninput = () => { css.set(t.value); apply(); };
        return t;
    }
} satisfies Plugin;
