import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
const require = createRequire(import.meta.url),
  cache = new Map();
function load(file) {
  file = resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  const code = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const local = (id) => {
    if (id === "nanoid") return { nanoid: () => "test-node" };
    if (id.startsWith("@/") || id.startsWith(".")) {
      const target = id.startsWith("@/") ? resolve("src", id.slice(2)) : resolve(dirname(file), id);
      return load(existsSync(target + ".tsx") ? target + ".tsx" : target + ".ts");
    }
    return require(id);
  };
  new Function("require", "module", "exports", code)(local, module, module.exports);
  return module.exports;
}
const { CATALOG, getCatalogItem, buildTemplateElements } = load("src/lib/kb/catalog.ts");
const { TEMPLATES } = load("src/builder/templates.ts");
const { ELEMENT_LIST, elementsByCategory, ELEMENT_REGISTRY } = load("src/builder/registry.tsx");
const retired = [
  "pinvite-islamic-modern",
  "pinvite-minimal-modern",
  "pinvite-jewel-tones",
  "premium-romance",
  "ivory-botanical",
  "garden",
  "pinvite-diani-putih",
  "warta-dua-hati",
  "surat-kabar-v16",
  "paspor-dua-hati",
  "pinvite-lumen",
  "pinvite-diani-cinematic",
  "cinematic-delia",
];
test("removed templates cannot be listed, previewed or built as new invitations", () => {
  for (const slug of retired) {
    assert.equal(
      CATALOG.some((t) => t.slug === slug),
      false,
    );
    assert.equal(
      TEMPLATES.some((t) => t.id === slug),
      false,
    );
    assert.equal(getCatalogItem(slug), undefined);
    assert.deepEqual(buildTemplateElements(slug), []);
  }
});
test("removed templates disappear from editor palette while saved node definitions remain readable", () => {
  const palette = Object.values(elementsByCategory()).flat();
  for (const slug of retired) {
    const type = "template-" + slug;
    assert.equal(
      ELEMENT_LIST.some((t) => t.type === type),
      false,
    );
    assert.equal(
      palette.some((t) => t.type === type),
      false,
    );
    if (slug !== "cinematic-delia") assert.ok(ELEMENT_REGISTRY[type]);
  }
});
test("current Taman Cerita and Islamic Luxury remain selectable", () => {
  for (const slug of ["taman-cerita", "islamic-luxury"]) {
    assert.ok(getCatalogItem(slug));
    assert.ok(buildTemplateElements(slug).length);
  }
  assert.ok(ELEMENT_LIST.some((t) => t.type === "template-taman-cerita"));
});
