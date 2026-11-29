import type { Plugin } from "../plugins";
import { findByProps, Stores } from "../webpack";

// Like Vencord's FakeNitro: lets you pick any emoji/sticker, and sends the ones
// you can't really use as image links instead.

let userStore: any, origGetUser: any;
let msgActions: any, origSend: any;
let realPremium = 0;

function fakeUser(u: any) {
    if (u && !u.__larpNitro) {
        realPremium = u.premiumType ?? 0;
        try {
            Object.defineProperty(u, "premiumType", { get: () => 2, set: () => { }, configurable: true });
            u.__larpNitro = true;
        } catch { }
    }
    return u;
}

function convert(channelId: string, msg: any) {
    if (realPremium === 2 || !msg) return;
    const guildId = Stores.Channel?.getChannel(channelId)?.guild_id;

    if (typeof msg.content === "string") {
        msg.content = msg.content.replace(/<(a?):(\w+):(\d+)>/g, (full: string, anim: string, name: string, id: string) => {
            const emoji = Stores.Emoji?.getCustomEmojiById?.(id);
            const usable = emoji && emoji.guildId === guildId && !anim && emoji.available !== false;
            if (usable) return full;
            return `[${name}](https://cdn.discordapp.com/emojis/${id}.${anim ? "gif" : "webp"}?size=48&name=${name})`;
        });
        msg.invalidEmojis = [];
        if (Array.isArray(msg.validNonShortcutEmojis)) msg.validNonShortcutEmojis = [];
    }
}

function convertStickers(channelId: string, msg: any, extra: any) {
    if (realPremium === 2 || !extra?.stickerIds?.length) return;
    const guildId = Stores.Channel?.getChannel(channelId)?.guild_id;
    const keep: string[] = [];
    for (const id of extra.stickerIds) {
        const s = Stores.Sticker?.getStickerById?.(id);
        if (s && (s.guild_id === guildId || !s.guild_id)) { keep.push(id); continue; }
        msg.content = `${msg.content ? msg.content + " " : ""}https://media.discordapp.net/stickers/${id}.webp?size=160`;
    }
    extra.stickerIds = keep;
}

export default {
    name: "FakeNitro",
    description: "Use any emoji/sticker everywhere (sent as image links if you don't have Nitro)",
    start() {
        userStore = Stores.User;
        origGetUser = userStore.getCurrentUser;
        userStore.getCurrentUser = function (...a: any[]) { return fakeUser(origGetUser.apply(this, a)); };
        fakeUser(origGetUser.call(userStore));

        msgActions = findByProps("sendMessage", "editMessage");
        if (!msgActions) throw new Error("message actions not found");
        origSend = msgActions.sendMessage;
        msgActions.sendMessage = function (channelId: string, msg: any, waitForChannel: any, extra: any, ...rest: any[]) {
            try { convert(channelId, msg); convertStickers(channelId, msg, extra); } catch (e) { console.error("[LarpClient] FakeNitro", e); }
            return origSend.call(this, channelId, msg, waitForChannel, extra, ...rest);
        };
    },
    stop() {
        if (userStore && origGetUser) userStore.getCurrentUser = origGetUser;
        if (msgActions && origSend) msgActions.sendMessage = origSend;
        const u = origGetUser?.call(userStore);
        if (u?.__larpNitro) { delete u.premiumType; u.premiumType = realPremium; delete u.__larpNitro; }
    }
} satisfies Plugin;
