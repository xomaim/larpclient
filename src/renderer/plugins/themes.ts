import { store, type Plugin } from "../plugins";

// Built-in themes. They override Discord's colour variables (old + new names).
function theme(bg0: string, bg1: string, bg2: string, bg3: string, accent: string, text = "#dbdee1") {
    return `
:root, .theme-dark, .theme-darker, .theme-midnight, .theme-light, .visual-refresh {
  --background-primary: ${bg1} !important;
  --background-secondary: ${bg2} !important;
  --background-secondary-alt: ${bg3} !important;
  --background-tertiary: ${bg0} !important;
  --background-floating: ${bg0} !important;
  --background-nested-floating: ${bg2} !important;
  --background-base-lowest: ${bg0} !important;
  --background-base-lower: ${bg1} !important;
  --background-base-low: ${bg2} !important;
  --background-surface-high: ${bg2} !important;
  --background-surface-higher: ${bg3} !important;
  --background-surface-highest: ${bg3} !important;
  --background-mod-subtle: ${bg3}88 !important;
  --background-mod-normal: ${bg3} !important;
  --channeltextarea-background: ${bg2} !important;
  --modal-background: ${bg1} !important;
  --chat-background: ${bg1} !important;
  --input-background: ${bg2} !important;
  --brand-500: ${accent} !important;
  --brand-experiment: ${accent} !important;
  --text-link: ${accent} !important;
  --text-normal: ${text} !important;
  --text-default: ${text} !important;
}`;
}

export const THEMES: Record<string, string> = {
    "None": "",
    "Midnight (OLED black)": theme("#000000", "#050505", "#0d0d0f", "#17171a", "#5865f2"),
    "Larp Purple": theme("#120b1f", "#1a1029", "#221636", "#2d1d47", "#a855f7", "#ece4ff"),
    "Ocean": theme("#06131f", "#0b1c2c", "#10263a", "#163249", "#38bdf8", "#e0f2fe"),
    "Forest": theme("#0b140d", "#111d14", "#17271b", "#1f3324", "#4ade80", "#e3f5e7"),
    "Blood Red": theme("#140707", "#1d0b0b", "#271010", "#341616", "#ef4444", "#fde8e8"),
    "Nord": theme("#242933", "#2e3440", "#3b4252", "#434c5e", "#88c0d0", "#eceff4")
};

const selected = store("theme", "Larp Purple");
let style: HTMLStyleElement | null = null;

function apply() {
    if (style) style.textContent = THEMES[selected.get()] ?? "";
}

export default {
    name: "Themes",
    description: "Pick a ready-made colour theme",
    enabledByDefault: true,
    start() {
        style = document.createElement("style");
        style.id = "larpclient-theme";
        document.head.appendChild(style);
        apply();
    },
    stop() { style?.remove(); style = null; },
    settingsUi() {
        const sel = document.createElement("select");
        sel.className = "larp-input";
        for (const name of Object.keys(THEMES)) {
            const o = document.createElement("option");
            o.value = o.textContent = name;
            o.selected = name === selected.get();
            sel.appendChild(o);
        }
        sel.onchange = () => { selected.set(sel.value); apply(); };
        return sel;
    }
} satisfies Plugin;
