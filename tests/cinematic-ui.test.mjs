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
        useReducedMotion: () => false,
        useScroll: () => ({ scrollYProgress: 0 }),
        useSpring: (value) => value,
        useTransform: () => 0,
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
  PinviteCinematic,
  createCinematicPreviewBackend,
  validateCinematicProps,
  defaultPinviteCinematicProps: defaults,
} = load("src/builder/templates/PinviteCinematic.tsx");
const { PreviewViewContext, PublicActionsContext, PublicGuestActionsContext } = load(
  "src/components/public/PreviewView.tsx",
);
const { supportsEmbeddedGuestActions } = load("src/components/public/embeddedGuestActions.ts");
function render({ view = "content", live = false, forms = null, data = {}, editing = false } = {}) {
  return renderToStaticMarkup(
    React.createElement(
      PublicActionsContext.Provider,
      { value: live },
      React.createElement(
        PublicGuestActionsContext.Provider,
        { value: forms },
        React.createElement(
          PreviewViewContext.Provider,
          { value: view },
          React.createElement(PinviteCinematic, { data, editing }),
        ),
      ),
    ),
  );
}
test("Cinematic cover keeps configured names, full date and a single recipient", () => {
  const html = render({
    view: "cover",
    data: { groom: "Rizal", bride: "Putri", dateLong: "20 Mei 2028", coverImage: "/cover.jpg" },
  });
  assert.match(html, /Rizal/);
  assert.match(html, /Putri/);
  assert.match(html, /20 Mei 2028/);
  assert.match(html, /src="\/cover.jpg"/);
  assert.equal((html.match(/data-guest-recipient/g) || []).length, 1);
  assert.doesNotMatch(html, /Navigasi undangan/);
});
test("optional sections have no dead navigation and old custom event/media fields remain usable", () => {
  const html = render({
    data: {
      stories: [],
      gallery: [],
      heroImage: "/hero.jpg",
      akad: { ...defaults.akad, venue: "Taman Harmoni", address: "Bandung", time: "09.00 WIB" },
    },
  });
  assert.doesNotMatch(html, /id="story"/);
  assert.doesNotMatch(html, /<span>Kisah<\/span>/);
  assert.doesNotMatch(html, /id="gallery"/);
  assert.doesNotMatch(html, /<span>Galeri<\/span>/);
  assert.match(html, /Taman Harmoni/);
  assert.match(html, /09.00 WIB/);
  assert.match(html, /src="\/hero.jpg"/);
  assert.match(html, /query=Taman%20Harmoni%20Bandung/);
  assert.match(html, /aria-current="location"/);
});
test("public forms render exactly once in the intended chapter without a demo or duplicate wishes", () => {
  const forms = {
    rsvpEnabled: true,
    wishesEnabled: true,
    content: React.createElement(
      "section",
      { id: "guest-actions" },
      "Server-backed RSVP and wishes",
    ),
  };
  const html = render({ view: null, live: true, editing: true, forms });
  assert.equal((html.match(/id="guest-actions"/g) || []).length, 1);
  assert.doesNotMatch(html, /href="#guest-actions"/);
  assert.doesNotMatch(html, /Mode contoh/);
  assert.doesNotMatch(html, /Words to keep/);
  const disabled = render({
    live: true,
    forms: { ...forms, rsvpEnabled: false, wishesEnabled: false },
  });
  assert.doesNotMatch(disabled, /id="rsvp"/);
  assert.doesNotMatch(disabled, /<span>Ucapan<\/span>/);
  assert.doesNotMatch(disabled, /Server-backed RSVP/);
  assert.equal(supportsEmbeddedGuestActions([{ type: "template-pinvite-cinematic" }]), true);
  assert.equal(
    supportsEmbeddedGuestActions([{ type: "template-pinvite-cinematic" }, { type: "heading" }]),
    false,
  );
});
test("demo submissions are enabled only in catalog preview and never claim persistence", () => {
  assert.match(render(), /Mode contoh/);
  assert.doesNotMatch(render(), /<fieldset disabled/);
  const unconnected = render({ view: null, editing: true });
  assert.match(unconnected, /<fieldset disabled/);
  assert.doesNotMatch(unconnected, /Mode contoh/);
  assert.match(render({ view: null, editing: true, live: true }), /href="#guest-actions"/);
  assert.deepEqual(validateCinematicProps(defaults), []);
});
test("demo wishes remain isolated, idempotent and reset in a fresh preview", async () => {
  const initial = [{ name: "Dewi", text: "Selamat berbahagia.", time: "Contoh" }];
  const backend = createCinematicPreviewBackend(initial),
    entry = {
      requestId: "test-1",
      name: "Rani",
      text: "Bahagia selalu.",
      attendance: "Hadir",
      guests: 1,
    };
  await backend.submit(entry);
  await backend.submit(entry);
  const wishes = await backend.listWishes();
  assert.equal(wishes.length, 2);
  assert.equal(wishes[0].text, entry.text);
  wishes[0].text = "changed";
  assert.equal((await backend.listWishes())[0].text, entry.text);
  assert.equal(initial.length, 1);
  assert.equal((await createCinematicPreviewBackend(initial).listWishes()).length, 1);
});

test("responsive photo variants respect older custom cover and hero images", () => {
  const legacyCover = render({ view: "cover", data: { coverImage: "/my-wedding.jpg" } });
  assert.match(legacyCover, /src="\/my-wedding.jpg"/);
  assert.doesNotMatch(legacyCover, /cn-responsive-portrait/);
  const html = render({ data: { heroImage: "/my-hero.jpg" } });
  const opening = html.match(/<section[^>]*id="opening"[\s\S]*?<\/section>/)?.[0];
  assert.ok(opening);
  assert.match(opening, /src="\/my-hero.jpg"/);
  assert.doesNotMatch(opening, /cn-responsive-portrait/);
  assert.ok(
    validateCinematicProps({ ...defaults, heroPortraitImage: "javascript:bad" }).some((issue) =>
      issue.includes("URL"),
    ),
  );
});
