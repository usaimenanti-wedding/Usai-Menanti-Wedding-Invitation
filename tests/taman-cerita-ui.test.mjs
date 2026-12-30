import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const require = createRequire(import.meta.url),
  cache = new Map();
// Server-render the actual template and contexts without browser-only motion or CSS.
const motion = new Proxy(
  {},
  {
    get:
      (_, tag) =>
      ({ children, initial, animate, whileInView, viewport, transition, ...props }) =>
        React.createElement(tag, props, children),
  },
);
function load(file) {
  file = resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} };
  cache.set(file, mod);
  const output = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const local = (id) => {
    if (id.endsWith(".css")) return {};
    if (id === "framer-motion") return { motion, useReducedMotion: () => false };
    if (id === "lucide-react")
      return new Proxy({}, { get: () => (props) => React.createElement("svg", props) });
    if (id.startsWith("@/") || id.startsWith(".")) {
      const target = id.startsWith("@/") ? resolve("src", id.slice(2)) : resolve(dirname(file), id);
      return load(existsSync(target + ".tsx") ? target + ".tsx" : target + ".ts");
    }
    return require(id);
  };
  new Function("require", "module", "exports", output)(local, mod, mod.exports);
  return mod.exports;
}
const { TamanCerita, defaultTamanCeritaProps: defaults } = load(
  "src/builder/templates/TamanCerita.tsx",
);
const { PublicGuestActionsContext, PublicActionsContext, PreviewViewContext } = load(
  "src/components/public/PreviewView.tsx",
);
function render(value = null, live = false, view = "content", data = {}) {
  return renderToStaticMarkup(
    React.createElement(
      PublicActionsContext.Provider,
      { value: live },
      React.createElement(
        PublicGuestActionsContext.Provider,
        { value },
        React.createElement(
          PreviewViewContext.Provider,
          { value: view },
          React.createElement(TamanCerita, { data }),
        ),
      ),
    ),
  );
}
test("Taman Cerita cover has one recipient greeting and configurable names", () => {
  const html = render(null, false, "cover", { bride: "Mawar", groom: "Rizal" });
  assert.match(html, /Mawar/);
  assert.match(html, /Rizal/);
  assert.equal((html.match(/Kepada yang terkasih/g) || []).length, 1);
  assert.doesNotMatch(html, /YTH\. BAPAK/);
});
test("Preview presents five chapters and clearly labelled interactive guest demos", () => {
  const html = render();
  for (const story of defaults.stories) assert.ok(html.includes(story.title));
  assert.equal((html.match(/<small>Contoh<\/small>/g) || []).length, 3);
  assert.equal((html.match(/<form/g) || []).length, 2);
  assert.match(html, /Data contoh tidak dikirim ke mempelai/);
  assert.match(html, /data-demo-guest-actions/);
});
test("Published guest form appears once and never includes sample wishes", () => {
  const html = render(
    {
      content: React.createElement("form", { "data-live-guest-form": "true" }, "Guest actions"),
      rsvpEnabled: true,
      wishesEnabled: true,
    },
    true,
  );
  assert.equal((html.match(/data-live-guest-form=/g) || []).length, 1);
  assert.match(html, /id="ucapan"[\s\S]*data-live-guest-form/);
  assert.doesNotMatch(html, /<small>Contoh/);
});
test("Disabled guest features disappear and unsafe links are rejected", () => {
  const html = render(
    { content: null, rsvpEnabled: false, wishesEnabled: false },
    true,
    "content",
    { akad: { mapsUrl: "javascript:alert(1)" }, musicSrc: "javascript:alert(1)" },
  );
  assert.doesNotMatch(html, /id="ucapan"|<span>Ucapan<\/span>|javascript:/);
});
test("Custom chapter photos and story copy render, and demo media are packaged", () => {
  const html = render(null, false, "content", {
    stories: [{ chapter: "01", title: "Kenangan kami", text: "Cerita pribadi" }],
    storyPhotos: ["/custom-story.jpg"],
  });
  assert.match(html, /Kenangan kami/);
  assert.match(html, /src="\/custom-story.jpg"/);
  for (const src of [
    defaults.coverImage,
    defaults.heroBgImage,
    defaults.bridePhoto,
    defaults.groomPhoto,
    ...defaults.storyPhotos,
    ...defaults.gallery,
    defaults.musicSrc,
    "/template-media/garden/floral-corner-v2.png",
    "/template-media/garden/floral-bouquet-v2.png",
    "/template-media/taman-cerita/corner-foliage-v1.png",
    "/template-media/taman-cerita/bouquet-foliage-v1.png",
    "/template-media/taman-cerita/blossoms-clean-v1.png",
  ])
    assert.ok(existsSync(resolve("public", src.slice(1))), src);
});

const { tamanCeritaMapLinks } = load("src/builder/templates/TamanCeritaMap.tsx");
const { supportsEmbeddedGuestActions } = load("src/components/public/embeddedGuestActions.ts");
test("Taman Cerita is embedded only as a standalone invitation, with existing templates preserved", () => {
  assert.equal(supportsEmbeddedGuestActions([{ type: "template-taman-cerita" }]), true);
  assert.equal(supportsEmbeddedGuestActions([{ type: "template-sela" }]), true);
  assert.equal(
    supportsEmbeddedGuestActions([{ type: "template-taman-cerita" }, { type: "heading" }]),
    false,
  );
  assert.equal(supportsEmbeddedGuestActions(undefined), false);
});
test("Configured mosque has two titled maps and Google Maps directions", () => {
  const html = render();
  assert.match(html, /Masjid Istiqamah Bandung/);
  assert.equal((html.match(/<iframe/g) || []).length, 2);
  assert.match(html, /title="Peta akad nikah/);
  assert.match(html, /title="Peta resepsi/);
  const links = tamanCeritaMapLinks(defaults.akad);
  assert.equal(new URL(links.embed).hostname, "www.google.com");
  assert.match(new URL(links.directions).searchParams.get("destination"), /Masjid Istiqamah/);
});
test("Maps reject untrusted origins and safely encode venue text", () => {
  const links = tamanCeritaMapLinks({
    venue: "Gedung & Aula",
    address: "Jl. Contoh #2",
    mapsUrl: "https://google.com.evil.test/maps?q=malicious",
  });
  assert.equal(new URL(links.search).hostname, "www.google.com");
  assert.equal(new URL(links.search).searchParams.get("query"), "Gedung & Aula, Jl. Contoh #2");
  assert.equal(new URL(links.embed).searchParams.get("q"), "Gedung & Aula, Jl. Contoh #2");
});
test("A published invitation without injected guest actions never pretends to submit locally", () => {
  const html = render(null, true);
  assert.doesNotMatch(html, /data-demo-guest-actions/);
  assert.match(html, /Formulir kehadiran dan ucapan belum tersedia/);
});
