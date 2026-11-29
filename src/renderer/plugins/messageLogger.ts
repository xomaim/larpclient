import type { Plugin } from "../plugins";
import { getDispatcher, Stores } from "../webpack";

// Keeps deleted and edited messages visible (like Vencord's MessageLogger).
// Deleted messages stay in chat struck through; edits show the old text underneath.

interface LogEntry { type: "deleted" | "edited"; time: number; author: string; channel: string; before: string; after?: string; }
export const log: LogEntry[] = [];

let dispatcher: any, original: any;
const deleted = new Set<string>();

function channelName(id: string) {
    const c = Stores.Channel?.getChannel(id);
    return c?.name ? "#" + c.name : (c?.recipients?.length ? "DM" : id);
}

function handle(action: any) {
    try {
        const me = Stores.User?.getCurrentUser()?.id;

        if (action?.type === "MESSAGE_DELETE") {
            const msg = Stores.Message?.getMessage(action.channelId, action.id);
            if (!msg || msg.author?.id === me || deleted.has(msg.id)) return action;
            deleted.add(msg.id);
            log.unshift({ type: "deleted", time: Date.now(), author: msg.author?.username ?? "?", channel: channelName(action.channelId), before: msg.content });
            const content = msg.content ? `~~${msg.content}~~\n-# 🗑️ deleted` : "-# 🗑️ deleted (attachment/embed)";
            // turn the delete into an update so the message stays on screen
            return { type: "MESSAGE_UPDATE", message: { id: msg.id, channel_id: action.channelId, content } };
        }

        if (action?.type === "MESSAGE_UPDATE" && typeof action.message?.content === "string") {
            const m = action.message;
            const old = Stores.Message?.getMessage(m.channel_id, m.id);
            if (old && old.author?.id !== me && !deleted.has(m.id) && old.content !== m.content && m.edited_timestamp) {
                log.unshift({ type: "edited", time: Date.now(), author: old.author?.username ?? "?", channel: channelName(m.channel_id), before: old.content, after: m.content });
                m.content = `${m.content}\n-# ✏️ was: ${old.content.replace(/\n/g, " ")}`;
            }
        }
    } catch (e) { console.error("[LarpClient] MessageLogger", e); }
    if (log.length > 500) log.length = 500;
    return action;
}

export default {
    name: "MessageLogger",
    description: "Keep deleted and edited messages visible in chat",
    start() {
        dispatcher = getDispatcher();
        if (!dispatcher) throw new Error("dispatcher not found");
        original = dispatcher.dispatch;
        dispatcher.dispatch = function (action: any, ...rest: any[]) {
            return original.call(this, handle(action), ...rest);
        };
    },
    stop() { if (dispatcher && original) dispatcher.dispatch = original; },
    settingsUi() {
        const box = document.createElement("div");
        box.className = "larp-list";
        const render = () => {
            box.innerHTML = "";
            if (!log.length) { box.textContent = "Nothing logged yet this session."; return; }
            for (const e of log.slice(0, 100)) {
                const row = document.createElement("div");
                row.className = "larp-log";
                const head = document.createElement("b");
                head.textContent = `${e.type === "deleted" ? "🗑️" : "✏️"} ${e.author} in ${e.channel} · ${new Date(e.time).toLocaleTimeString()}`;
                const body = document.createElement("div");
                body.textContent = e.type === "deleted" ? e.before : `${e.before}  →  ${e.after}`;
                row.append(head, body);
                box.appendChild(row);
            }
        };
        render();
        return box;
    }
} satisfies Plugin;
