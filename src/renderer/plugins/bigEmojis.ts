import { store, type Plugin } from "../plugins";

const size = store("bigEmojis.size", 96);
let style: HTMLStyleElement | null = null;

function apply() {
    if (!style) return;
    const s = size.get();
    style.textContent = `
img.emoji.jumboable, [class*="emojiContainer"] img.jumboable { width: ${s}px !important; height: ${s}px !important; }
[class*="messageContent"] img.emoji:not(.jumboable) { width: 1.75rem !important; height: 1.75rem !important; vertical-align: -0.5rem !important; }
[class*="stickerAsset"], [class*="clickableSticker"] img, [class*="clickableSticker"] svg { width: ${s * 2.5}px !important; height: ${s * 2.5}px !important; }
`;
}

export default {
    name: "BiggerEmojis",
    description: "Show emojis and stickers in chat at a bigger size",
    enabledByDefault: true,
    start() {
        style = document.createElement("style");
        style.id = "larpclient-bigemojis";
        document.head.appendChild(style);
        apply();
    },
    stop() { style?.remove(); style = null; },
    settingsUi() {
        const wrap = document.createElement("label");
        wrap.className = "larp-row";
        const r = document.createElement("input");
        r.type = "range"; r.min = "48"; r.max = "160"; r.step = "8";
        r.value = String(size.get());
        const v = document.createElement("span");
        v.textContent = `Jumbo size: ${r.value}px`;
        r.oninput = () => { size.set(+r.value); v.textContent = `Jumbo size: ${r.value}px`; apply(); };
        wrap.append(v, r);
        return wrap;
    }
} satisfies Plugin;
