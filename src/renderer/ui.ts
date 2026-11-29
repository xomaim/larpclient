import { isEnabled, plugins, setEnabled } from "./plugins";

// LarpClient settings: a full-screen page, opened from
//  - a "LarpClient" item added to Discord's own settings sidebar
//  - the tray menu
//  - Ctrl+Shift+L
declare const LarpNative: {
    getSettings(): Promise<any>;
    setSettings(p: any): Promise<any>;
    version(): Promise<string>;
    onOpenSettings(cb: () => void): void;
};

const CSS = `
#larp-settings{position:fixed;inset:0;z-index:100000;background:#0008;display:flex;align-items:center;justify-content:center;font-family:var(--font-primary,sans-serif)}
#larp-settings .larp-box{width:min(760px,92vw);height:min(86vh,900px);background:#1e1f22;color:#dbdee1;border-radius:12px;display:flex;flex-direction:column;box-shadow:0 12px 40px #000a;overflow:hidden}
#larp-settings header{display:flex;align-items:center;gap:12px;padding:16px 20px;background:linear-gradient(90deg,#7c3aed,#a855f7);color:#fff}
#larp-settings header h1{margin:0;font-size:20px;flex:1}
#larp-settings header button{background:#0003;border:0;color:#fff;border-radius:6px;padding:6px 12px;cursor:pointer;font-size:14px}
#larp-settings main{overflow:auto;padding:16px 20px;flex:1}
#larp-settings h2{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#b5bac1;margin:18px 0 8px}
.larp-card{background:#2b2d31;border-radius:8px;padding:12px 14px;margin-bottom:10px}
.larp-head{display:flex;align-items:center;gap:10px}
.larp-head .larp-txt{flex:1}
.larp-head b{color:#fff}
.larp-desc{font-size:13px;opacity:.75;margin-top:2px}
.larp-extra{margin-top:10px}
.larp-input{width:100%;background:#1e1f22;color:#dbdee1;border:1px solid #3f4147;border-radius:6px;padding:8px;box-sizing:border-box;font-size:14px}
.larp-code{height:140px;font-family:monospace;resize:vertical}
.larp-row{display:flex;flex-direction:column;gap:6px;font-size:13px}
.larp-list{max-height:220px;overflow:auto;font-size:13px;background:#1e1f22;border-radius:6px;padding:8px}
.larp-log{padding:6px 0;border-bottom:1px solid #3f4147;word-break:break-word}
.larp-switch{appearance:none;width:40px;height:24px;border-radius:12px;background:#80848e;position:relative;cursor:pointer;transition:.15s;flex:none}
.larp-switch:checked{background:#7c3aed}
.larp-switch::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.15s}
.larp-switch:checked::after{left:19px}
#larp-sidebar-item{cursor:pointer;padding:6px 10px;margin:2px 0;border-radius:4px;color:#c4b5fd;font-weight:600;display:flex;align-items:center;gap:8px}
#larp-sidebar-item:hover{background:#7c3aed33}
`;

let root: HTMLDivElement | null = null;

function card(title: string, desc: string, toggle?: { checked: boolean; onChange(v: boolean): void }, extra?: HTMLElement) {
    const c = document.createElement("div");
    c.className = "larp-card";
    const head = document.createElement("div");
    head.className = "larp-head";
    const txt = document.createElement("div");
    txt.className = "larp-txt";
    const b = document.createElement("b"); b.textContent = title;
    const d = document.createElement("div"); d.className = "larp-desc"; d.textContent = desc;
    txt.append(b, d);
    head.appendChild(txt);
    if (toggle) {
        const sw = document.createElement("input");
        sw.type = "checkbox"; sw.className = "larp-switch"; sw.checked = toggle.checked;
        sw.onchange = () => toggle.onChange(sw.checked);
        head.appendChild(sw);
    }
    c.appendChild(head);
    if (extra) { extra.classList.add("larp-extra"); c.appendChild(extra); }
    return c;
}

export async function openSettings() {
    if (root) return;
    root = document.createElement("div");
    root.id = "larp-settings";
    root.onclick = e => { if (e.target === root) closeSettings(); };

    const box = document.createElement("div");
    box.className = "larp-box";
    const header = document.createElement("header");
    header.innerHTML = `<h1>LarpClient</h1>`;
    const close = document.createElement("button");
    close.textContent = "Close (Esc)";
    close.onclick = closeSettings;
    header.appendChild(close);

    const main = document.createElement("main");

    // ---- app settings (tray / startup) ----
    const h1 = document.createElement("h2"); h1.textContent = "App";
    main.appendChild(h1);
    try {
        const s = await LarpNative.getSettings();
        const set = (k: string) => (v: boolean) => LarpNative.setSettings({ [k]: v });
        main.append(
            card("Minimize to tray", "Closing the window keeps LarpClient running in the system tray", { checked: s.minimizeToTray, onChange: set("minimizeToTray") }),
            card("Start with Windows", "Open LarpClient when you log in to your PC", { checked: s.startWithWindows, onChange: set("startWithWindows") }),
            card("Start minimized", "When starting with Windows, start hidden in the tray", { checked: s.startMinimized, onChange: set("startMinimized") })
        );
    } catch { }

    // ---- plugins ----
    const h2 = document.createElement("h2"); h2.textContent = "Plugins";
    main.appendChild(h2);
    for (const p of plugins) {
        let extra: HTMLElement | undefined;
        try { extra = p.settingsUi?.(); } catch (e) { console.error(e); }
        main.appendChild(card(p.name, p.description, { checked: isEnabled(p), onChange: v => setEnabled(p, v) }, extra));
    }

    const foot = document.createElement("div");
    foot.className = "larp-desc";
    foot.style.marginTop = "16px";
    LarpNative.version().then(v => { foot.textContent = `LarpClient v${v} · Shortcut: Ctrl+Shift+L`; }).catch(() => { });
    main.appendChild(foot);

    box.append(header, main);
    root.appendChild(box);
    document.body.appendChild(root);
}

export function closeSettings() {
    root?.remove();
    root = null;
}

// Add a "LarpClient" entry to Discord's own User Settings sidebar.
function injectSidebar() {
    if (document.getElementById("larp-sidebar-item")) return;
    // find the "Account" / "My Account" entry in Discord's settings sidebar.
    // Take the outermost element whose whole text is exactly that label.
    const labels = ["Account", "My Account"];
    const all = document.querySelectorAll<HTMLElement>('[role="tab"], [role="button"], [role="link"], a, [class*="item"], [class*="Item"]');
    for (let t of all) {
        const txt = t.textContent?.trim() ?? "";
        if (!labels.includes(txt)) continue;
        while (t.parentElement && t.parentElement.textContent?.trim() === txt) t = t.parentElement;
        if (!t.parentElement) continue;
        const item = document.createElement("div");
        item.id = "larp-sidebar-item";
        item.innerHTML = `<span style="background:#7c3aed;color:#fff;border-radius:4px;padding:0 5px;font-size:12px">L</span> LarpClient`;
        item.onclick = e => { e.stopPropagation(); openSettings(); };
        t.parentElement?.insertBefore(item, t);
        return;
    }
}

export function initUi() {
    const style = document.createElement("style");
    style.id = "larpclient-ui";
    style.textContent = CSS;
    document.head.appendChild(style);

    document.addEventListener("keydown", e => {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") root ? closeSettings() : openSettings();
        else if (e.key === "Escape" && root) { e.stopPropagation(); closeSettings(); }
    }, true);

    try { LarpNative.onOpenSettings(openSettings); } catch { }

    let pending = false;
    new MutationObserver(() => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => { pending = false; injectSidebar(); });
    }).observe(document.body, { childList: true, subtree: true });
}
