import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "dist");
const bundlePath = path.join(distDir, "app.bundle.js");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";

if (!fs.existsSync(bundlePath)) {
  console.log("[server] dist/app.bundle.js not found — running build...");
  execFileSync(process.execPath, [path.join(__dirname, "scripts", "build.mjs")], {
    stdio: "inherit"
  });
}

const PUBLIC_ENV_KEYS = [
  "NUVIO_SUPABASE_URL",
  "NUVIO_SUPABASE_ANON_KEY",
  "NUVIO_SUPABASE_FALLBACK_URL",
  "YOUTUBE_PROXY_URL",
  "TV_LOGIN_WEB_BASE_URL",
  "INTRODB_API_URL",
  "ANISKIP_API_URL",
  "ANIME_SKIP_API_URL",
  "IMDB_RATINGS_API_BASE_URL",
  "IMDB_TAPFRAME_API_BASE_URL",
  "AVATAR_PUBLIC_BASE_URL",
  "UNIQUE_CONTRIBUTIONS_BASE_URL",
  "DONATIONS_BASE_URL",
  "DONATIONS_DONATE_URL",
  "SPONSOR_NAMES",
  "TMDB_API_KEY",
  "TRAKT_CLIENT_ID",
  "SIMKL_CLIENT_ID",
  "SIMKL_APP_NAME",
  "PREMIUMIZE_CLIENT_ID",
  "PROBE_MODE",
  "PROBE_CLIENT_CONCURRENCY",
  "MEDIA_URL_HOST_RESOLVE_ENABLED",
  "OFFLINE_DOWNLOAD_RELAY_ENABLED",
  "PROBE_ENDPOINT",
  "REMUX_MODE",
  "REMUX_CLIENT_CACHE_MAX_MIB",
  "REMUX_ENDPOINT",
  "TRANSCODE_MODE",
  "TRANSCODE_ENDPOINT",
  "AUTOMATION_SHORTCUT_URL"
];

function buildEnvScript() {
  const payload = {};
  for (const key of PUBLIC_ENV_KEYS) {
    if (process.env[key] !== undefined && process.env[key] !== "") {
      payload[key] = process.env[key];
    }
  }
  payload.YOUTUBE_PROXY_URL = payload.YOUTUBE_PROXY_URL || "youtube-proxy.html";
  payload.INTRODB_API_URL = payload.INTRODB_API_URL || "https://api.introdb.app/";
  payload.ANISKIP_API_URL = payload.ANISKIP_API_URL || "https://api.aniskip.com/v2/";
  payload.ANIME_SKIP_API_URL = payload.ANIME_SKIP_API_URL || "https://api.anime-skip.com/";
  payload.PROBE_MODE = payload.PROBE_MODE || "off";
  return `(function(){var r=typeof globalThis!=="undefined"?globalThis:window;r.__NUVIO_ENV__=Object.assign({},r.__NUVIO_ENV__||{},${JSON.stringify(payload)});})();\n`;
}

const app = express();
app.use(express.json({ limit: "256kb" }));

app.get("/nuvio.env.js", (_req, res) => {
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(buildEnvScript());
});

app.post("/api/debug/log", (req, res) => {
  const { kind, message, stack } = req.body || {};
  console.warn(`[client:${kind || "error"}]`, String(message || "").slice(0, 500));
  if (stack) {
    console.warn(String(stack).slice(0, 1000));
  }
  res.status(204).end();
});

app.use(express.static(distDir, { index: "index.html" }));

const STATIC_PREFIXES = ["/api/", "/assets/", "/css/", "/res/"];
const STATIC_EXT_RE = /\.(?:js|mjs|cjs|css|map|json|xml|wasm|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|webmanifest|txt|vtt|srt)$/i;

app.get("*", (req, res) => {
  if (
    STATIC_PREFIXES.some((prefix) => req.path.startsWith(prefix)) ||
    STATIC_EXT_RE.test(req.path)
  ) {
    return res.status(404).type("text/plain").send("Not found");
  }
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`[server] NuvioWeb listening on http://${HOST}:${PORT}`);
});
