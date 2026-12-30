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
const { default: PremiumInvitation, defaultUltraMewahNames: defaults } = load(
  "src/builder/templates/PinviteUltraMewah.tsx",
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
          React.createElement(PremiumInvitation, { data }),
        ),
      ),
    ),
  );
}
test("Anindra renders its own cover and configurable couple names", () => {
  const html = render(null, false, "cover", { bride: "Tes Wanita", groom: "Tes Pria" });
  assert.match(html, /Tes Wanita/);
  assert.match(html, /Tes Pria/);
  assert.match(html, /Buka undangan/);
  assert.doesNotMatch(html, /id="event"/);
});
test("Anindra places server guest actions exactly once and does not show sample wishes publicly", () => {
  const html = render(
    {
      content: React.createElement(
        "form",
        { "data-live-guest-form": "true" },
        "Server-backed guest actions",
      ),
      rsvpEnabled: true,
      wishesEnabled: true,
    },
    true,
  );
  assert.equal((html.match(/data-live-guest-form=/g) || []).length, 1);
  assert.match(html, /id="rsvp"[\s\S]*data-live-guest-form/);
  assert.doesNotMatch(html, /CONTOH/);
});
test("Anindra respects disabled guest features and rejects unsafe map URLs", () => {
  const html = render(
    { content: null, rsvpEnabled: false, wishesEnabled: false },
    true,
    "content",
    { akad: { ...defaults.akad, mapsUrl: "javascript:alert(1)" } },
  );
  assert.doesNotMatch(html, /id="rsvp"/);
  assert.doesNotMatch(html, /<span>Ucapan<\/span>/);
  assert.doesNotMatch(html, /javascript:/);
});
test("Anindra preview has sample wishes and every default photo and music file is packaged", () => {
  const html = render();
  assert.match(html, /CONTOH/);
  assert.match(html, /Konfirmasi kehadiran/);
  for (const src of [
    defaults.musicSrc,
    defaults.coverImage,
    defaults.sideImage,
    defaults.quoteImage,
    defaults.groomPhoto,
    defaults.bridePhoto,
    ...defaults.gallery,
  ])
    assert.ok(existsSync(resolve("public", src.slice(1))), src);
});
