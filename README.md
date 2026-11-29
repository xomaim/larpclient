# LarpClient

A custom Discord desktop client made with Node.js, pnpm and Electron.
Some ideas (webpack hooking, module finders, plugins) come from
[Vencord](https://github.com/Vendicated/Vencord), so this is GPL-3.0 too.

## Run
```sh
pnpm install
pnpm start
```

## Make an installer
```sh
pnpm package
```
Output goes to `dist/`.

## Download
Get the installer: https://github.com/xomaim/larpclient/releases/download/latest/LarpClient-Setup.exe

## Features
- Themes (Midnight, Larp Purple, Ocean, Forest, Blood Red, Nord) + QuickCSS
- Bigger emojis & stickers
- FakeNitro (any emoji/sticker, sent as links if you don't have Nitro)
- Message logger (deleted/edited messages stay visible)
- Hidden channels list for the current server
- Silent typing
- Tray icon, minimize to tray, start with Windows
- Telemetry blocked
- Settings: Discord Settings -> "LarpClient", tray menu, or Ctrl+Shift+L

## Make a plugin
Create `src/renderer/plugins/myPlugin.ts`:
```ts
import type { Plugin } from "../plugins";
import { findByProps } from "../webpack";

export default {
    name: "MyPlugin",
    description: "Does a thing",
    start() { console.log("hi", findByProps("getCurrentUser")); },
    stop() { }
} satisfies Plugin;
```
Then add it to `register(...)` in `src/renderer/index.ts`.

## Layout
- `src/main` – Electron window (loads discord.com/app)
- `src/preload` – injects the renderer into Discord's page
- `src/renderer` – webpack helpers, plugin system, settings panel, plugins
