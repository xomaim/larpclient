export interface Plugin {
    name: string;
    description: string;
    enabledByDefault?: boolean;
    start(): void;
    stop?(): void;
}

const KEY = "larpclient:plugins";

function loadSettings(): Record<string, boolean> {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}

export const plugins: Plugin[] = [];
const running = new Set<string>();

export function isEnabled(p: Plugin) {
    return loadSettings()[p.name] ?? p.enabledByDefault ?? false;
}

export function setEnabled(p: Plugin, on: boolean) {
    const s = loadSettings();
    s[p.name] = on;
    localStorage.setItem(KEY, JSON.stringify(s));
    on ? startPlugin(p) : stopPlugin(p);
}

export function startPlugin(p: Plugin) {
    if (running.has(p.name)) return;
    try { p.start(); running.add(p.name); console.log(`[LarpClient] started ${p.name}`); }
    catch (e) { console.error(`[LarpClient] ${p.name} failed`, e); }
}

export function stopPlugin(p: Plugin) {
    if (!running.has(p.name)) return;
    try { p.stop?.(); } catch (e) { console.error(e); }
    running.delete(p.name);
}

export function register(...ps: Plugin[]) {
    plugins.push(...ps);
}

export function startAll() {
    plugins.filter(isEnabled).forEach(startPlugin);
}
