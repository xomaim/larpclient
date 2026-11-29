import { build } from "esbuild";

const common = { bundle: true, minify: false, sourcemap: "inline", logLevel: "info" };

await Promise.all([
    build({ ...common, entryPoints: ["src/main/index.ts"], outfile: "dist/main.js", platform: "node", format: "cjs", external: ["electron"] }),
    build({ ...common, entryPoints: ["src/preload/index.ts"], outfile: "dist/preload.js", platform: "node", format: "cjs", external: ["electron"] }),
    build({ ...common, entryPoints: ["src/renderer/index.ts"], outfile: "dist/renderer.js", platform: "browser", format: "iife" })
]);
