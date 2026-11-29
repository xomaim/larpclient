import { isEnabled, plugins, setEnabled } from "./plugins";
import { applyCss, CSS_KEY } from "./plugins/quickCss";

// Simple settings panel, toggled with Ctrl+Shift+L.
let panel: HTMLDivElement | null = null;

function render() {
    panel = document.createElement("div");
    panel.id = "larpclient-panel";
    panel.style.cssText = `position:fixed;top:60px;right:20px;z-index:99999;width:340px;max-height:80vh;overflow:auto;
        background:#2b2d31;color:#dbdee1;border-radius:8px;padding:16px;font-family:sans-serif;box-shadow:0 8px 24px #0008`;

    const title = document.createElement("h2");
    title.textContent = "LarpClient";
    title.style.cssText = "margin:0 0 12px;font-size:18px;color:#fff";
    panel.appendChild(title);

    for (const p of plugins) {
        const row = document.createElement("label");
        row.style.cssText = "display:flex;gap:8px;align-items:flex-start;margin-bottom:10px;cursor:pointer";
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = isEnabled(p);
        box.onchange = () => setEnabled(p, box.checked);
        const text = document.createElement("div");
        text.innerHTML = `<b></b><div style="font-size:12px;opacity:.7"></div>`;
        text.querySelector("b")!.textContent = p.name;
        text.querySelector("div")!.textContent = p.description;
        row.append(box, text);
        panel.appendChild(row);
    }

    const css = document.createElement("textarea");
    css.placeholder = "Custom CSS...";
    css.value = localStorage.getItem(CSS_KEY) || "";
    css.style.cssText = "width:100%;height:140px;background:#1e1f22;color:#dbdee1;border:0;border-radius:4px;padding:8px;font-family:monospace;box-sizing:border-box";
    css.oninput = () => { localStorage.setItem(CSS_KEY, css.value); applyCss(); };
    panel.appendChild(css);

    document.body.appendChild(panel);
}

export function initUi() {
    document.addEventListener("keydown", e => {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
            if (panel) { panel.remove(); panel = null; } else render();
        }
    });
}
