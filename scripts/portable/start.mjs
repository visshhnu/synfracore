#!/usr/bin/env node
// SynfraCore E1 — run the Node build made by scripts/portable/build.mjs.
//
//   npm run start:offline   → .env.offline, listens on 127.0.0.1:3000 only
//   npm run start:node      → env from the shell (or --env-file), 0.0.0.0 unless HOSTNAME is set
//
// Offline mode always binds to the loopback address: "local only" is
// enforced here, not just written on the banner.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "./env-file.mjs";

const mode = process.argv[2];
if (mode !== "node" && mode !== "offline") {
  console.error("usage: start.mjs node|offline [--env-file PATH] [--port N]");
  process.exit(2);
}
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const envFile = arg("--env-file") ?? (mode === "offline" ? ".env.offline" : undefined);
const env = { ...process.env, NODE_ENV: "production", SYNFRA_BUILD_TARGET: mode };
if (envFile) {
  if (!existsSync(envFile)) {
    console.error(`start: ${envFile} not found.`);
    process.exit(2);
  }
  Object.assign(env, loadEnvFile(envFile), { SYNFRA_BUILD_TARGET: mode, NODE_ENV: "production" });
}
env.PORT = arg("--port") ?? env.PORT ?? "3000";
if (mode === "offline") {
  if (env.OFFLINE_MODE !== "true") {
    console.error("start: OFFLINE_MODE=true missing from the env file.");
    process.exit(2);
  }
  env.HOSTNAME = "127.0.0.1";
} else {
  delete env.OFFLINE_MODE;
  env.HOSTNAME = env.HOSTNAME ?? "0.0.0.0";
}

const server = join(process.cwd(), ".next", "standalone", "server.js");
if (!existsSync(server)) {
  console.error(`start: ${server} not found — run npm run build:${mode} first.`);
  process.exit(2);
}
console.log(`start: ${mode} on http://${env.HOSTNAME}:${env.PORT}${mode === "offline" ? " (Offline mode — local only)" : ""}`);
const child = spawn(process.execPath, [server], { stdio: "inherit", env });
const stop = () => child.kill("SIGTERM");
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
child.on("exit", (code) => process.exit(code ?? 0));
