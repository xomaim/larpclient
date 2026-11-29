// Minimal version of Vencord's webpack helpers: grab Discord's webpack require
// and search loaded modules by their exports.

export let wreq: any;
const listeners: (() => void)[] = [];

export function onWebpackReady(cb: () => void) {
    if (wreq) cb(); else listeners.push(cb);
}

export function initWebpack() {
    const started = Date.now();
    const tryGrab = () => {
        const chunk = (window as any).webpackChunkdiscord_app;
        if (!chunk?.push) return false;
        chunk.push([[Symbol("larpclient")], {}, (r: any) => { wreq = r; }]);
        chunk.pop();
        // wait until Discord's core stores have loaded
        if (!wreq?.c || Object.keys(wreq.c).length < 1000) return false;
        if (!findStore("UserStore") && Date.now() - started < 20000) return false;
        listeners.splice(0).forEach(cb => { try { cb(); } catch (e) { console.error("[LarpClient]", e); } });
        return true;
    };
    const timer = setInterval(() => tryGrab() && clearInterval(timer), 250);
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
                if (v && (typeof v === "object" || typeof v === "function") && filter(v)) return v;
            }
        } catch { }
    }
    return null;
}

export const findByProps = (...props: string[]) =>
    find(m => typeof m === "object" && props.every(p => m[p] !== undefined));

const storeCache: Record<string, any> = {};
export function findStore(name: string) {
    if (storeCache[name]) return storeCache[name];
    const s = find(m => {
        if (!m || typeof m !== "object") return false;
        try { if (typeof m.getName === "function" && m.getName() === name) return true; } catch { }
        return m.constructor?.displayName === name || m.constructor?.persistKey === name;
    });
    if (s) storeCache[name] = s;
    return s;
}

// Common Discord modules
export const Stores = {
    get User() { return findStore("UserStore"); },
    get Message() { return findStore("MessageStore"); },
    get Channel() { return findStore("ChannelStore"); },
    get SelectedGuild() { return findStore("SelectedGuildStore"); },
    get SelectedChannel() { return findStore("SelectedChannelStore"); },
    get Permission() { return findStore("PermissionStore"); },
    get Guild() { return findStore("GuildStore"); },
    get Emoji() { return findStore("EmojiStore"); },
    get Sticker() { return findStore("StickersStore"); }
};

let dispatcher: any;
export function getDispatcher() {
    return dispatcher ??= findByProps("dispatch", "subscribe", "unsubscribe");
}
