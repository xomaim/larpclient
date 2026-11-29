// Minimal version of Vencord's webpack helpers: grab Discord's webpack require
// and search loaded modules by their exports.

export let wreq: any;
const listeners: (() => void)[] = [];

export function onWebpackReady(cb: () => void) {
    if (wreq) cb(); else listeners.push(cb);
}

export function initWebpack() {
    const tryGrab = () => {
        const chunk = (window as any).webpackChunkdiscord_app;
        if (!chunk?.push) return false;
        chunk.push([[Symbol("larpclient")], {}, (r: any) => { wreq = r; }]);
        chunk.pop();
        if (!wreq) return false;
        listeners.splice(0).forEach(cb => { try { cb(); } catch (e) { console.error("[LarpClient]", e); } });
        return true;
    };
    const timer = setInterval(() => tryGrab() && clearInterval(timer), 100);
}

export function find(filter: (exp: any) => boolean): any {
    if (!wreq?.c) return null;
    for (const id in wreq.c) {
        const exp = wreq.c[id]?.exports;
        if (!exp || exp === window) continue;
        try {
            if (filter(exp)) return exp;
            if (exp.default && filter(exp.default)) return exp.default;
            for (const key in exp) {
                const v = exp[key];
                if (v && typeof v === "object" && filter(v)) return v;
            }
        } catch { }
    }
    return null;
}

export const findByProps = (...props: string[]) =>
    find(m => typeof m === "object" && props.every(p => m[p] !== undefined));

export const findStore = (name: string) =>
    find(m => m?.getName?.() === name || m?.constructor?.displayName === name);
