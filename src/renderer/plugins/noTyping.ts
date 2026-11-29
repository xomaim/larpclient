import type { Plugin } from "../plugins";
import { findByProps } from "../webpack";

// Hides that you're typing (like Vencord's SilentTyping).
let mod: any, original: any;

export default {
    name: "SilentTyping",
    description: "Don't send 'is typing...' to others",
    start() {
        mod = findByProps("startTyping", "stopTyping");
        if (!mod) throw new Error("typing module not found");
        original = mod.startTyping;
        mod.startTyping = () => { };
    },
    stop() {
        if (mod && original) mod.startTyping = original;
    }
} satisfies Plugin;
