const fs = require("fs");
const esbuild = require("esbuild");

esbuild.buildSync({
    bundle: true,
    minify: true,
    entryPoints: ["src/index.ts"],
    outfile: "dist/bundle.js"
});

fs.cpSync("static", "dist", { recursive: true });