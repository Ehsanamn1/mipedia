import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { Script } from "node:vm";

const html = readFileSync("site/index.html", "utf8");
const manifest = JSON.parse(readFileSync("site/manifest.webmanifest", "utf8"));
const logoPath = "site/assets/mipedia-mark.svg";

assert.ok(html.includes('<html lang="fa" dir="rtl">'), "The application must be Persian and RTL.");
assert.ok(html.includes("Vazirmatn"), "Vazirmatn must be loaded and used.");
assert.ok(html.includes('id="mediaGrid"'), "The direct media workspace must be present.");
assert.ok(html.includes('id="uploadBtn"'), "The media upload control must be present.");
assert.ok(html.includes("indexedDB.open"), "Local-first persistence must be configured.");
assert.ok(existsSync(logoPath), "The MIPedia brand mark must exist.");
assert.ok(readFileSync(logoPath, "utf8").includes("<svg"), "The brand mark must be an SVG.");
assert.equal(manifest.lang, "fa");
assert.equal(manifest.dir, "rtl");
assert.equal(manifest.display, "standalone");

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.ok(scripts.length > 0, "The application script must exist.");
for (const [index, match] of scripts.entries()) {
  new Script(match[1], { filename: `site/index.html#script-${index + 1}` });
}

console.log("MIPedia static validation passed: Persian RTL, Vazirmatn, app shell, local persistence, brand asset, manifest, and JavaScript syntax.");
