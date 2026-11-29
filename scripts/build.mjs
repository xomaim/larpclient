import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "fs";

const common = { bundle: true, minify: false, sourcemap: "inline", logLevel: "info" };

mkdirSync("dist", { recursive: true });
copyFileSync("build/icon.png", "dist/icon.png");
copyFileSync("build/tray.png", "dist/tray.png");

await Promise.all([
    build({ ...common, entryPoints: ["src/main/index.ts"], outfile: "dist/main.js", platform: "node", format: "cjs", external: ["electron"] }),
    build({ ...common, entryPoints: ["src/preload/index.ts"], outfile: "dist/preload.js", platform: "node", format: "cjs", external: ["electron"] }),
    build({ ...common, entryPoints: ["src/renderer/index.ts"], outfile: "dist/renderer.js", platform: "browser", format: "iife" })
]);
