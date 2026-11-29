import type { Plugin } from "../plugins";

// Your own CSS, saved in localStorage. Edit it from the LarpClient panel (Ctrl+Shift+L).
export const CSS_KEY = "larpclient:css";
let style: HTMLStyleElement | null = null;

export function applyCss() {
    if (!style) return;
    style.textContent = localStorage.getItem(CSS_KEY) || "";
}

export default {
    name: "QuickCSS",
    description: "Load custom CSS into Discord",
    enabledByDefault: true,
    start() {
        style = document.createElement("style");
        style.id = "larpclient-quickcss";
        document.head.appendChild(style);
        applyCss();
    },
    stop() {
        style?.remove();
        style = null;
    }
} satisfies Plugin;
