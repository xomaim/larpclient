import type { Plugin } from "../plugins";
import { Stores } from "../webpack";

// Lists channels in the current server that you can't see (no View Channel permission).
const VIEW_CHANNEL = 1n << 10n;

export function getHiddenChannels() {
    const guildId = Stores.SelectedGuild?.getGuildId();
    if (!guildId) return null;
    const all = Stores.Channel?.getMutableGuildChannelsForGuild?.(guildId) ?? {};
    const out: { name: string; type: string; topic: string }[] = [];
    for (const c of Object.values<any>(all)) {
        if (c.type === 4) continue; // category
        let can = true;
        try { can = Stores.Permission.can(VIEW_CHANNEL, c); } catch { }
        if (!can) out.push({ name: c.name, type: c.type === 2 || c.type === 13 ? "🔊" : "#", topic: c.topic || "" });
    }
    return { guild: Stores.Guild?.getGuild(guildId)?.name ?? guildId, channels: out };
}

export default {
    name: "HiddenChannels",
    description: "Show names of channels you don't have access to in the current server",
    enabledByDefault: true,
    start() { },
    settingsUi() {
        const box = document.createElement("div");
        box.className = "larp-list";
        const res = getHiddenChannels();
        if (!res) { box.textContent = "Open a server first, then reopen settings."; return box; }
        const h = document.createElement("b");
        h.textContent = `${res.guild}: ${res.channels.length} hidden channel(s)`;
        box.appendChild(h);
        for (const c of res.channels) {
            const row = document.createElement("div");
            row.className = "larp-log";
            row.textContent = `🔒 ${c.type} ${c.name}${c.topic ? " — " + c.topic : ""}`;
            box.appendChild(row);
        }
        return box;
    }
} satisfies Plugin;
