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
    if (id === "framer-motion")
      return {
        motion,
        MotionConfig: ({ children }) => children,
        AnimatePresence: ({ children }) => children,
      };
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

const {
  PinviteBotanical,
  createBotanicalPreviewBackend,
  defaultPinviteBotanicalProps: defaults,
} = load("src/builder/templates/PinviteBotanical.tsx");
const { PreviewViewContext, PublicActionsContext } = load("src/components/public/PreviewView.tsx");
function render({ view = "content", live = false, data = {}, editing = false } = {}) {
  return renderToStaticMarkup(
    React.createElement(
      PublicActionsContext.Provider,
      { value: live },
      React.createElement(
        PreviewViewContext.Provider,
        { value: view },
        React.createElement(PinviteBotanical, { data, editing }),
      ),
    ),
  );
}
test("Botanical retains custom couple and event data with separate cover and content views", () => {
  const cover = render({
    view: "cover",
    data: { bride: "Putri", groom: "Rizal", coverImage: "/couple.jpg" },
  });
  assert.match(cover, /Sampul undangan/);
  assert.match(cover, /Pernikahan Rizal dan Putri/);
  assert.match(cover, /src="\/couple.jpg"/);
  assert.doesNotMatch(cover, /Navigasi undangan/);
  const content = render({
    data: {
      akad: { ...defaults.akad, venue: "Taman Harmoni", address: "Bandung", time: "09.00 WIB" },
    },
  });
  assert.match(content, /Taman Harmoni/);
  assert.match(content, /09.00 WIB/);
  assert.match(content, /query=Taman%20Harmoni%20Bandung/);
  assert.match(content, /aria-label="Navigasi undangan"/);
  assert.match(content, /aria-current="location"/);
  assert.match(content, /aria-label="Buka foto 6"/);
  const oldCover = render({ data: { coverImage: "/custom-wedding.jpg" } });
  assert.match(oldCover, /src="\/custom-wedding.jpg"[^>]+bt-opening-photo/);
  const separateHero = render({ data: { coverImage: "/cover.jpg", heroImage: "/wide-hero.jpg" } });
  assert.match(separateHero, /src="\/wide-hero.jpg"[^>]+bt-opening-photo/);
});
test("optional empty stories have no dead navigation target", () => {
  const html = render({ data: { stories: [] } });
  assert.doesNotMatch(html, /id="story"/);
  assert.doesNotMatch(html, /<span>Cerita<\/span>/);
});
test("demo forms are enabled only for catalog previews; published guest actions stay separate", () => {
  const demo = render();
  assert.match(demo, /Mode contoh/);
  assert.doesNotMatch(demo, /<fieldset disabled/);
  const live = render({ live: true, view: null, editing: true });
  assert.match(live, /href="#guest-actions"/);
  assert.doesNotMatch(live, /Mode contoh/);
  assert.doesNotMatch(live, /name="attendance"/);
  const unconnected = render({ view: null, editing: true });
  assert.match(unconnected, /<fieldset disabled/);
  assert.doesNotMatch(unconnected, /Mode contoh/);
});
test("preview wishes appear once, preserve seeds and reset with a fresh preview", async () => {
  const seed = [{ name: "Dewi", time: "Contoh", text: "Selamat berbahagia." }];
  const backend = createBotanicalPreviewBackend(seed);
  const entry = {
    requestId: "example-1",
    name: "Rani",
    text: "Semoga bahagia selalu.",
    attendance: "Hadir",
    guests: 2,
  };
  await backend.submit(entry);
  await backend.submit(entry);
  const wishes = await backend.listWishes();
  assert.equal(wishes.length, 2);
  assert.equal(wishes[0].name, "Rani");
  assert.equal(seed.length, 1);
  wishes[0].text = "mutated externally";
  assert.equal((await backend.listWishes())[0].text, entry.text);
  assert.equal((await createBotanicalPreviewBackend(seed).listWishes()).length, 1);
});
