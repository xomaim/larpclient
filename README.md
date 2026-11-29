# LarpClient

A Discord client mod built on [Vencord](https://github.com/Vendicated/Vencord) (GPL-3.0, see LICENSE).

## Requirements
- Node.js 18+ (22 recommended)
- pnpm (`npm i -g pnpm` or `corepack enable`)
- Discord desktop app installed

## Setup
```sh
git clone https://github.com/xomaim/larpclient
cd larpclient
pnpm install --frozen-lockfile
pnpm build          # desktop build -> dist/
pnpm inject         # patch it into your Discord install
```
Restart Discord fully afterwards.

## Dev
- `pnpm dev` – rebuild on file changes (then Ctrl+R in Discord)
- `pnpm buildWeb` – browser extension / userscript build
- `pnpm uninject` – remove from Discord
- Custom plugins go in `src/userplugins/<name>/index.ts`

Original Vencord readme: README.vencord.md
