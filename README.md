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

## Use
- Press **Ctrl+Shift+L** in the app to open the LarpClient panel (toggle plugins, custom CSS).
- Discord telemetry (`/science`, `/metrics`) is blocked.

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
