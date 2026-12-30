import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyFileIfExists(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

const optionalCodecStubPlugin = {
  name: "optional-codec-stubs",
  setup(buildApi) {
    const optionalPrefixes = [
      "@libav.js/",
      "@mediabunny/",
      "@wasm-audio-decoders/",
      "libbitsub/"
    ];
    buildApi.onResolve({ filter: /^(@libav\.js|@mediabunny|@wasm-audio-decoders|libbitsub)\// }, (args) => {
      if (optionalPrefixes.some((prefix) => args.path.startsWith(prefix))) {
        return { path: args.path, namespace: "optional-codec-stub" };
      }
      return null;
    });
    buildApi.onLoad({ filter: /.*/, namespace: "optional-codec-stub" }, (args) => ({
      contents: `
        const unavailable = () => { throw new Error("Optional codec module not bundled: ${args.path}"); };
        export default unavailable;
        export const AACDecoder = unavailable;
        export const registerAc3Decoder = () => false;
        export const registerDtsDecoder = () => false;
        export const registerTrueHdDecoder = () => false;
        export const registerProresDecoder = () => false;
        export const registerAacEncoder = () => false;
      `,
      loader: "js"
    }));
  }
};

function writeStaticSupportFiles() {
  // core-js polyfill shim for modern browsers
  fs.writeFileSync(
    path.join(distDir, "core-js.bundle.js"),
    "/* Modern browser runtime: core-js polyfill bundle not required. */\n",
    "utf8"
  );

  // Minimal valid web app manifest
  const manifest = {
    name: "Nuvio",
    short_name: "Nuvio",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0d0d",
    theme_color: "#0d0d0d",
    icons: [
      {
        src: "assets/brand/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "assets/brand/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ]
  };
  fs.writeFileSync(
    path.join(distDir, "manifest.webmanifest"),
    JSON.stringify(manifest, null, 2),
    "utf8"
  );

  // Minimal no-op service worker (registration is skipped on localhost anyway)
  fs.writeFileSync(
    path.join(distDir, "sw.js"),
    "self.addEventListener('install', () => self.skipWaiting());\nself.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));\n",
    "utf8"
  );

  // Default nuvio.env.js placeholder (server.js serves dynamic values at /nuvio.env.js)
  fs.writeFileSync(
    path.join(distDir, "nuvio.env.js"),
    "globalThis.__NUVIO_ENV__ = globalThis.__NUVIO_ENV__ || {};\n",
    "utf8"
  );
}

function copyRepoRuntimeLibs() {
  const libs = [
    [
      path.join(rootDir, "node_modules", "hls.js", "dist", "hls.min.js"),
      path.join(distDir, "assets", "libs", "hls.min.js")
    ],
    [
      path.join(rootDir, "node_modules", "dashjs", "dist", "dash.all.min.js"),
      path.join(distDir, "assets", "libs", "dash.all.min.js")
    ],
    [
      path.join(rootDir, "node_modules", "lottie-web", "build", "player", "lottie_light.min.js"),
      path.join(distDir, "assets", "libs", "lottie_light.min.js")
    ]
  ];
  for (const [src, dest] of libs) {
    copyFileIfExists(src, dest);
  }
}

async function runBuild() {
  const buildStamp = new Date().toISOString();
  fs.rmSync(distDir, { recursive: true, force: true });
  ensureDir(distDir);

  copyFileIfExists(path.join(rootDir, "index.html"), path.join(distDir, "index.html"));
  copyFileIfExists(path.join(rootDir, "boot-guard.js"), path.join(distDir, "boot-guard.js"));
  copyFileIfExists(
    path.join(rootDir, "docs", "youtube-proxy.html"),
    path.join(distDir, "youtube-proxy.html")
  );
  copyDir(path.join(rootDir, "css"), path.join(distDir, "css"));
  copyDir(path.join(rootDir, "assets"), path.join(distDir, "assets"));
  copyDir(path.join(rootDir, "res"), path.join(distDir, "res"));
  writeStaticSupportFiles();
  copyFileIfExists(
    path.join(rootDir, "manifest.webmanifest"),
    path.join(distDir, "manifest.webmanifest")
  );
  copyRepoRuntimeLibs();

  await build({
    entryPoints: [path.join(rootDir, "js", "app.js")],
    outfile: path.join(distDir, "app.bundle.js"),
    bundle: true,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    sourcemap: false,
    minify: false,
    logLevel: "info",
    define: {
      __NUVIO_BUILD_STAMP__: JSON.stringify(buildStamp),
      __NUVIO_BUILD_ENV__: "{}",
      __NUVIO_APP_VERSION__: JSON.stringify("1.0.0"),
      __NUVIO_REMUX_ASSET_ID__: JSON.stringify(buildStamp),
      __NUVIO_CRYPTO_JS_SOURCE__: JSON.stringify(""),
      __NUVIO_PLUGIN_WORKER_PATH__: JSON.stringify("plugin-worker.js")
    },
    plugins: [optionalCodecStubPlugin]
  });

  console.log(`[build] Built dist/app.bundle.js (${buildStamp})`);
}

runBuild().catch((error) => {
  console.error("[build] Failed:", error);
  process.exit(1);
});
