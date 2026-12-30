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
const { CATALOG, getCatalogItem, buildTemplateElements, templateName } =
  load("src/lib/kb/catalog.ts");
const { TEMPLATES } = load("src/builder/templates.ts");
const { ELEMENT_REGISTRY } = load("src/builder/registry.tsx");
const { templateMetadata, displayTemplateBrand } = load("src/lib/kb/catalogMetadata.ts");
const categories = new Set([
  "Elegant",
  "Luxury",
  "Modern",
  "Islamic",
  "Cinematic",
  "Minimalis",
  "Botanical",
  "Heritage",
  "Islamic Luxury",
  "Editorial",
]);
test("all active template identities use unique names and existing categories", () => {
  assert.equal(CATALOG.length, 16);
  assert.equal(new Set(CATALOG.map((item) => item.name)).size, CATALOG.length);
  for (const item of CATALOG) {
    assert.doesNotMatch(item.name + " " + item.description, /pinvite/i);
    assert.ok(categories.has(item.category));
    const definition = TEMPLATES.find((template) => template.id === item.slug);
    assert.ok(definition, item.slug);
    assert.equal(definition.name, item.name);
    assert.equal(definition.category, item.category);
    const nodes = buildTemplateElements(item.slug);
    assert.ok(nodes.length);
    assert.equal(
      ELEMENT_REGISTRY[nodes[0].type].label,
      item.sourceSlug ? CATALOG.find((t) => t.slug === item.sourceSlug).name : item.name,
    );
  }
});
test("SEO, social cards and preview metadata contain only the new public identity", () => {
  for (const item of CATALOG) {
    for (const preview of [false, true]) {
      const meta = templateMetadata(item, preview);
      assert.doesNotMatch(JSON.stringify(meta), /pinvite/i);
      assert.ok(meta.find((tag) => tag.title)?.title.includes(item.name));
      assert.equal(meta.find((tag) => tag.property === "article:section")?.content, item.category);
      assert.equal(meta.find((tag) => tag.name === "description")?.content, item.description);
      assert.ok(meta.find((tag) => tag.name === "twitter:title")?.content.includes(item.name));
      assert.equal(
        meta.some((tag) => tag.name === "robots"),
        preview,
      );
    }
  }
});
test("existing purchases, aliases and saved node types retain compatibility", () => {
  for (const [legacy, canonical] of [
    ["pinvite-diani", "ayu-dimas"],
    ["pinvite-heritage", "heritage"],
    ["pinvite-islamic-luxury", "islamic-luxury"],
  ]) {
    assert.equal(getCatalogItem(legacy)?.name, getCatalogItem(canonical)?.name);
    assert.ok(buildTemplateElements(legacy).length);
    assert.doesNotMatch(templateName(legacy), /pinvite/i);
  }
  assert.equal(templateName("pinvite-islamic-modern"), "Islamic Modern");
  assert.equal(templateName(null), "Tanpa template");
});
test("old footer branding is cleaned and custom business branding is preserved", () => {
  assert.equal(displayTemplateBrand("PINVITE BOTANICAL", "Rimbun Kasih"), "Usai Menanti");
  assert.equal(displayTemplateBrand("PINVITE MINIMALIS", "Ruang Berdua"), "Usai Menanti");
  assert.equal(displayTemplateBrand("Usai Menanti", "Rimbun Kasih"), "Usai Menanti");
  assert.equal(displayTemplateBrand("", "Ruang Berdua"), "Usai Menanti");
});

test("legacy template brands use Usai Menanti while custom brands stay intact", () => {
  for (const brand of [undefined, "Kisah Berdua", "KISAH BERDUA", "Rimbun Kasih", "Ruang Berdua", "CINEMATIC WEDDING"]) {
    assert.equal(displayTemplateBrand(brand), "Usai Menanti");
  }
  assert.equal(displayTemplateBrand("Studio Pelanggan"), "Studio Pelanggan");
  for (const item of CATALOG) {
    const svg = readFileSync(resolve("public", item.cover.slice(1)), "utf8");
    assert.doesNotMatch(svg, /kisah berdua/i);
  }
});

test("all catalog thumbnails are standalone portrait artwork shared with the editor", () => {
  const manifest = JSON.parse(readFileSync("public/template-thumbnails/manifest.json", "utf8"));
  assert.equal(manifest.length, CATALOG.length);
  for (const item of CATALOG) {
    assert.match(item.cover, /^\/template-thumbnails\/[a-z-]+-v\d+\.svg$/);
    const file = resolve("public", item.cover.slice(1));
    assert.ok(existsSync(file));
    const svg = readFileSync(file, "utf8");
    assert.match(svg, /viewBox="0 0 900 1200"/);
    assert.ok(svg.includes(`<title id="title">${item.name}</title>`));
    assert.match(svg, /href="data:image\/(jpeg|png);base64,/);
    assert.doesNotMatch(svg, /<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/);
    assert.equal(TEMPLATES.find((t) => t.id === item.slug)?.cover, item.cover);
    const entry = manifest.find((entry) => entry.file === item.cover);
    assert.equal(entry?.name, item.name);
    for (const photo of entry.sources) assert.ok(existsSync(resolve("public", photo.slice(1))));
  }
});

test("Mekar Cerita thumbnail uses the actual runtime floral layers", () => {
  const manifest = JSON.parse(readFileSync("public/template-thumbnails/manifest.json", "utf8"));
  const entry = manifest.find((item) => item.slug === "mekar-cerita");
  assert.ok(entry.sources.includes("/template-media/taman-cerita/corner-foliage-v1.png"));
  assert.ok(entry.sources.includes("/template-media/taman-cerita/bouquet-foliage-v1.png"));
  assert.ok(entry.sources.includes("/template-media/taman-cerita/blossoms-clean-v1.png"));
  assert.ok(
    !entry.sources.some(
      (src) => src.includes("floral-corner-colour") || src.includes("floral-bouquet-colour"),
    ),
  );
  const svg = readFileSync(resolve("public", entry.file.slice(1)), "utf8");
  assert.equal((svg.match(/data-flower-art="live-template"/g) || []).length, 2);
});
