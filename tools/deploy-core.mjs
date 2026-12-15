import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const webRoot = process.cwd();
const backendCoreDir = resolve(webRoot, "../wiiware-backend/cores/dolphin");
const webDir = resolve(webRoot, "web");
const webCoreDir = resolve(webDir, "cores/dolphin");

function sha256(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

const refreshOnly = process.argv.includes("--refresh-only");

if (!refreshOnly) {
  for (const name of ["dolphin-core-upstream.js", "dolphin-core-upstream.wasm"]) {
    const src = resolve(backendCoreDir, name);
    const dst = resolve(webCoreDir, name);
    if (!existsSync(src)) {
      throw new Error(`Missing built core artifact: ${src}`);
    }
    copyFileSync(src, dst);
    console.log(`Copied ${name} (${statSync(dst).size} bytes)`);
  }
}

const wasmPath = resolve(webCoreDir, "dolphin-core-upstream.wasm");
const wasmBytes = readFileSync(wasmPath);
if (!WebAssembly.validate(wasmBytes)) {
  throw new Error("Compiled WASM failed WebAssembly.validate()");
}
const wasmHash = createHash("sha256").update(wasmBytes).digest("hex");
const coreId = `sha256:${wasmHash}`;
console.log(`Validated WASM coreId: ${coreId}`);

const protoPath = resolve(webDir, "src/upstream-worker-protocol.js");
const proto = readFileSync(protoPath, "utf8");
const updatedProto = proto.replace(
  /export const DEFAULT_UPSTREAM_CORE_SHA256 = "[0-9a-f]{64}";/,
  `export const DEFAULT_UPSTREAM_CORE_SHA256 = "${wasmHash}";`
);
if (updatedProto === proto && !proto.includes(`"${wasmHash}"`)) {
  throw new Error("Could not locate DEFAULT_UPSTREAM_CORE_SHA256 in upstream-worker-protocol.js");
}
writeFileSync(protoPath, updatedProto);

for (const rel of [
  "cores/dolphin/dolphin-core-upstream.build.json",
  "provenance/dolphin-core-abi-v1.json"
]) {
  const p = resolve(webDir, rel);
  const json = JSON.parse(readFileSync(p, "utf8"));
  json.coreId = coreId;
  if (rel.endsWith(".build.json")) {
    json.createdAt = new Date().toISOString();
  }
  writeFileSync(p, `${JSON.stringify(json, null, 2)}\n`);
}

const manifestPath = resolve(webDir, "backend-runtime.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.coreId = coreId;
for (const entry of manifest.files) {
  const full = resolve(webDir, entry.path);
  if (!existsSync(full)) continue;
  entry.size = statSync(full).size;
  entry.sha256 = sha256(full);
}
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log("Updated protocol hash, build/ABI records, and backend-runtime.json");
