import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const requiredId = "G-B5627RD3TF";
const ignore = new Set(["node_modules", ".next", ".git", "dist", "build"]);

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (ignore.has(entry)) continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) yield* walk(path);
    else if (/\.(tsx|ts|jsx|js|html|mdx?)$/.test(entry)) yield path;
  }
}

let found = false;
for (const file of walk(".")) {
  if (readFileSync(file, "utf8").includes(requiredId)) {
    found = true;
    break;
  }
}

if (!found) {
  console.error(`GA4 guard failed: missing ${requiredId}`);
  process.exit(1);
}
const layout = readFileSync("src/app/layout.tsx", "utf8");
if (!layout.includes("analytics_storage: _c === 'rejected' ? 'denied' : 'granted'")) {
  console.error("Consent guard failed: Agents IA must grant Analytics by default (opt-out rule).");
  process.exit(1);
}

console.log(`GA4 and consent guard OK: ${requiredId}`);
