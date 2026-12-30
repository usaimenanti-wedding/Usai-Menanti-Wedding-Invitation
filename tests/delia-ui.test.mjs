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

const { PinviteDelia, defaultPinviteProps: defaults } = load(
  "src/builder/templates/PinviteDelia.tsx",
);
const { deliaCalendarUrl } = load("src/builder/templates/DeliaExperience.tsx");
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
          React.createElement(PinviteDelia, { data, editing }),
        ),
      ),
    ),
  );
}
test("Delia retains custom names, recipient and original media", () => {
  const html = render({
    view: "cover",
    data: { groom: "Rizal", bride: "Putri", coverImage: "/cover.jpg", guestName: "Rani" },
  });
  assert.match(html, /Rizal/);
  assert.match(html, /Putri/);
  assert.match(html, /Rani/);
  assert.match(html, /src="\/cover.jpg"/);
  assert.equal((html.match(/data-guest-recipient/g) || []).length, 1);
  assert.doesNotMatch(html, /Navigasi undangan/);
});
test("optional story and gallery have no dead navigation", () => {
  const html = render({ data: { gallery: [], stories: [] } });
  assert.doesNotMatch(html, /id="gallery"|id="story"|<span>Galeri<\/span>|<span>Kisah<\/span>/);
  assert.match(html, /aria-current="location"/);
});
test("public RSVP is embedded once without demo wishes", () => {
  const forms = {
    rsvpEnabled: true,
    wishesEnabled: true,
    content: React.createElement("div", { id: "guest-actions" }, "Actual public forms"),
  };
  const html = render({ live: true, forms });
  assert.equal((html.match(/id="guest-actions"/g) || []).length, 1);
  assert.doesNotMatch(html, /Mode contoh|Baru saja|Tio/);
  const disabled = render({
    live: true,
    forms: { ...forms, rsvpEnabled: false, wishesEnabled: false },
  });
  assert.doesNotMatch(disabled, /id="rsvp"|Actual public forms|<span>Ucapan<\/span>/);
  assert.equal(supportsEmbeddedGuestActions([{ type: "template-pinvite" }]), true);
  assert.equal(
    supportsEmbeddedGuestActions([{ type: "template-pinvite" }, { type: "heading" }]),
    false,
  );
});
test("demo form is catalog-only and calendar uses configured date", () => {
  assert.match(render(), /Mode contoh/);
  assert.match(render({ view: null, editing: true }), /<fieldset disabled/);
  const url = new URL(deliaCalendarUrl("2028-05-28T09:00:00", "A & B", "Taman", "Bandung"));
  assert.equal(url.searchParams.get("dates"), "20280528T020000Z/20280528T040000Z");
  assert.equal(url.searchParams.get("location"), "Taman, Bandung");
  assert.equal(
    new URL(deliaCalendarUrl("invalid", "A", "B", "C")).searchParams.has("dates"),
    false,
  );
  assert.match(render({ data: { targetDate: "invalid" } }), /00/);
});

const { resolveDeliaPhotoChapters } = load("src/builder/templates/DeliaPhotos.tsx");
test("full photo chapters respect older custom photo uploads without mixing unrelated demo couples", () => {
  const data = { coverImage: "/our-cover.jpg" };
  const result = resolveDeliaPhotoChapters({ ...defaults, ...data }, data);
  for (const photos of Object.values(result)) assert.deepEqual(photos, ["/our-cover.jpg"]);
  const overridden = resolveDeliaPhotoChapters({
    ...defaults,
    backgroundPhotos: { event: ["/venue.jpg", "/second.jpg"] },
  });
  assert.deepEqual(overridden.event, ["/venue.jpg", "/second.jpg"]);
  const overriddenHtml = render({
    data: { backgroundPhotos: { event: ["/venue.jpg", "/second.jpg"] } },
  });
  assert.match(overriddenHtml, /src="\/venue.jpg"/);
  assert.doesNotMatch(overriddenHtml, /src="\/second.jpg"/);
  const html = render({ data });
  assert.match(html, /data-photo-background="opening"/);
  assert.match(html, /data-photo-background="story"/);
  assert.match(html, /data-photo-background="event"/);
  assert.match(html, /data-photo-background="closing"/);
  const backgroundImages = [
    ...html.matchAll(/data-photo-background="[^"]+"[\s\S]*?<\/div><\/div>/g),
  ]
    .map((m) => m[0])
    .join(" ");
  assert.doesNotMatch(backgroundImages, /template-media\/delia-indonesia/);
});
test("every default wedding photo is a local consistent project asset", () => {
  for (const src of new Set([
    defaults.coverImage,
    defaults.groomPhoto,
    defaults.bridePhoto,
    ...defaults.gallery,
  ])) {
    assert.match(src, /^\/template-media\/delia-indonesia\//);
    assert.ok(existsSync(resolve("public", src.slice(1))), src);
  }
  const html = render();
  const backgrounds = [...html.matchAll(/data-photo-background="[^"]+"[\s\S]*?<\/div><\/div>/g)];
  assert.equal(backgrounds.length, 11);
  for (const background of backgrounds)
    assert.equal((background[0].match(/<img /g) || []).length, 1);
  const cover = render({ view: "cover" }).match(
    /data-photo-background="cover"[\s\S]*?<\/div><\/div>/,
  )?.[0];
  assert.ok(cover);
  assert.equal((cover.match(/<img /g) || []).length, 1);
  for (const id of [
    "opening",
    "quote",
    "mempelai",
    "story",
    "event",
    "dresscode",
    "gallery",
    "rsvp",
    "wishes",
    "gift",
    "closing",
  ])
    assert.match(html, new RegExp(`data-photo-background="${id}"`));
});
