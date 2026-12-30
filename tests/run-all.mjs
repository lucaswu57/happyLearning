import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const runUnit = args.has("--unit") || (!args.has("--e2e"));
const runE2e = args.has("--e2e") || (!args.has("--unit"));

const unitTests = [
  "tests/crypto.mjs",
  "tests/dance-poses.mjs",
  "tests/lessons-data.mjs",
  "tests/ai.mjs",
  "tests/multimodal-mastery.mjs",
  "tests/vision-buddy.mjs",
  "tests/livebook-fusion.mjs",
  "tests/server.mjs",
];

const e2eTests = [
  "tests/browser.mjs",
  "tests/expansion.mjs",
  "tests/music-voice.mjs",
  "tests/picture-art.mjs",
  "tests/school.mjs",
];

function detectChannel() {
  if (process.env.PW_CHANNEL) return process.env.PW_CHANNEL;
  if (process.platform !== "win32") return undefined;
  const edgePaths = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  if (edgePaths.some((p) => existsSync(p))) return "msedge";
  return undefined;
}

function runNode(script, env = {}, extraArgs = []) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, ...extraArgs], {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, ...env },
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${script} failed with exit code ${code}`));
    });
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet.
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not start within ${timeoutMs}ms: ${url}`);
}

if (runUnit) {
  console.log("=== Running unit tests ===");
  for (const t of unitTests) {
    console.log(`\n> node ${t}`);
    await runNode(t);
  }
}

if (runE2e) {
  const viteBin = path.join(root, "node_modules", "vite", "bin", "vite.js");
  if (!existsSync(path.join(root, "dist", "index.html"))) {
    console.log("\n=== Building dist/ before E2E tests ===");
    await runNode(viteBin, {}, ["build"]);
  }
  const port = process.env.GARDEN_PORT || "5182";
  const url = process.env.GARDEN_URL || `http://127.0.0.1:${port}`;
  console.log(`\n=== Starting preview server at ${url} ===`);
  const server = spawn(
    process.execPath,
    [viteBin, "preview", "--host", "127.0.0.1", "--port", port, "--strictPort"],
    { cwd: root, stdio: "pipe" },
  );
  try {
    await waitForServer(url);
    const channel = detectChannel();
    const e2eEnv = channel
      ? { GARDEN_URL: url, PW_CHANNEL: channel }
      : { GARDEN_URL: url };
    console.log(
      `=== Running Playwright E2E tests${channel ? ` (channel: ${channel})` : ""} ===`,
    );
    for (const t of e2eTests) {
      console.log(`\n> node ${t}`);
      await runNode(t, e2eEnv);
    }
  } finally {
    server.kill();
  }
}

console.log("\nALL SELECTED TESTS PASSED.");
