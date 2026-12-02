// shadcn registry (2026-12-02): public/r/*.json must carry the same code as the source files it was built from.
// Rebuild with `npm run registry:build` after changing a motion part or registry.json.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const registry = JSON.parse(read("registry.json"));

for (const item of registry.items) {
  test(`registry item ${item.name} is built and in sync`, () => {
    const built = JSON.parse(read(`public/r/${item.name}.json`));
    assert.equal(built.name, item.name);
    assert.deepEqual(built.css ?? null, item.css ?? null);
    assert.deepEqual(built.cssVars ?? null, item.cssVars ?? null);
    for (const f of item.files ?? []) {
      const b = built.files.find((x) => x.path === f.path);
      assert.ok(b, `${f.path} missing from public/r/${item.name}.json`);
      assert.equal(b.content, read(f.path), `${f.path} changed: run npm run registry:build`);
    }
  });
}

test("motion tokens in the registry match global.css", () => {
  const css = read("src/styles/global.css");
  const tokens = registry.items.find((i) => i.name === "oiyo-motion").cssVars.theme;
  for (const [k, v] of Object.entries(tokens)) assert.ok(css.includes(`--${k}: ${v};`), `--${k} differs from global.css`);
});
