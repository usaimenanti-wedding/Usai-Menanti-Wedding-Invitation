import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./helpers/template-loader.mjs";
const { SekarPendopo } = load("src/builder/templates/SekarPendopo.tsx");
const { defaultSekarPendopoProps: defaults } = load("src/builder/templates/SekarPendopo.data.ts");
const { PublicGuestActionsContext, PublicActionsContext, PreviewViewContext } = load(
  "src/components/public/PreviewView.tsx",
);
const { supportsEmbeddedGuestActions } = load("src/components/public/embeddedGuestActions.ts");
const { validateLanding } = await import("../server/domain/landing.mjs");
function renderPublic({ rsvpEnabled = true, wishesEnabled = true } = {}) {
  return renderToStaticMarkup(
    React.createElement(
      PublicActionsContext.Provider,
      { value: true },
      React.createElement(
        PublicGuestActionsContext.Provider,
        {
          value: {
            rsvpEnabled,
            wishesEnabled,
            content: React.createElement(
              "div",
              { "data-cloud-guest-actions": true },
              "Server-backed guest actions",
            ),
          },
        },
        React.createElement(
          PreviewViewContext.Provider,
          { value: "content" },
          React.createElement(SekarPendopo),
        ),
      ),
    ),
  );
}
test("new Javanese invitation embeds the real cloud guest form once and removes demo fields for guests", () => {
  assert.equal(supportsEmbeddedGuestActions([{ type: "template-sekar-pendopo" }]), true);
  const html = renderPublic();
  assert.equal((html.match(/data-cloud-guest-actions/g) || []).length, 1);
  assert.doesNotMatch(html, /Pratinjau kehadiran/);
  assert.match(html, /id="sp-doa"/);
});
test("disabled RSVP and wishes remove the guest section and its navigation target", () => {
  const html = renderPublic({ rsvpEnabled: false, wishesEnabled: false });
  assert.doesNotMatch(html, /id="sp-doa"|Server-backed guest actions/);
  assert.match(html, /Kenangan/);
});

test("Javanese demo contains its own four generated assets, no borrowed soundtrack and an editable profile", () => {
  for (const src of [
    defaults.coverImage,
    defaults.bridePhoto,
    defaults.groomPhoto,
    ...defaults.gallery,
    "/template-media/sekar-pendopo/melati-v1.png",
  ]) {
    assert.ok(src.startsWith("/template-media/sekar-pendopo/"));
    assert.ok(existsSync(resolve("public", src.slice(1))));
  }
  assert.equal(defaults.musicSrc, "");
  const html = renderToStaticMarkup(
    React.createElement(SekarPendopo, {
      data: {
        bride: "Pengantin",
        bridePhoto: "/uploads/bride.jpg",
        akad: {
          ...defaults.akad,
          mapsUrl: "https://www.google.com/maps/search/?api=1&query=Yogyakarta",
        },
      },
    }),
  );
  assert.match(html, /Pengantin/);
  assert.match(html, /src="\/uploads\/bride.jpg"/);
  assert.match(html, /href="https:\/\/www.google.com\/maps/);
  assert.doesNotMatch(html, /src="https?:/);
});
test("empty customer album hides its navigation target", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      PreviewViewContext.Provider,
      { value: "content" },
      React.createElement(SekarPendopo, { data: { gallery: [] } }),
    ),
  );
  assert.doesNotMatch(html, /id="sp-album"|Kenangan<\//);
});
test("Website Studio accepts the independently registered Heritage template", () => {
  const catalog = [
    {
      slug: "sekar-pendopo",
      name: "Sekar Pendopo",
      category: "Heritage",
      cover: "/template-thumbnails/sekar-pendopo-v1.svg",
      description: "Pendopo Jawa",
      visible: true,
      featured: true,
      prices: { template: 99000, guestbook: 125000 },
    },
  ];
  assert.doesNotThrow(() => validateLanding({ catalog }));
});

test("active invitation renders individual transparent layers instead of the flattened scene", () => {
  const { SEKAR_LAYERS } = load("src/builder/templates/SekarScene.data.ts");
  assert.equal(new Set(Object.values(SEKAR_LAYERS)).size, 9);
  for (const src of Object.values(SEKAR_LAYERS)) {
    const bytes = readFileSync(resolve("public", src.slice(1)));
    if (src.endsWith(".png"))
      assert.ok([4, 6].includes(bytes[25]), "PNG cutout retains an alpha channel");
  }
  const html = renderToStaticMarkup(React.createElement(SekarPendopo));
  for (const layer of [
    "backdrop",
    "pendopo",
    "gates",
    "banana-one",
    "banana-two",
    "lotus-0",
    "kamboja-left",
    "water",
  ]) {
    assert.ok(html.includes('data-scene-layer="' + layer + '"'), layer);
  }
  assert.doesNotMatch(html, /src="[^"]*pendopo-v1\.jpg"/);
});
test("personal cover and backdrop images survive the layered demo upgrade", () => {
  const html = renderToStaticMarkup(
    React.createElement(SekarPendopo, {
      data: { coverImage: "/uploads/cover.jpg", heroBgImage: "/uploads/background.jpg" },
    }),
  );
  assert.match(html, /src="\/uploads\/cover.jpg"/);
  assert.match(html, /src="\/uploads\/background.jpg"/);
});

test("floral scene includes individual blossoms and garlands with a sequenced push-through timeline", () => {
  const { SekarScene } = load("src/builder/templates/SekarScene.tsx");
  const { SEKAR_OPENING } = load("src/builder/templates/SekarScene.data.ts");
  const html = renderToStaticMarkup(
    React.createElement(SekarScene, { gates: true, entering: true }),
  );
  assert.match(html, /data-entering="true"/);
  assert.equal((html.match(/class="sp-single-bloom sp-single-bloom-/g) || []).length, 8);
  assert.equal((html.match(/class="sp-jasmine-strand sp-jasmine-strand-/g) || []).length, 4);
  assert.ok(SEKAR_OPENING.zoomDelay > 0);
  assert.ok(SEKAR_OPENING.zoomDelay < SEKAR_OPENING.doorDuration);
  assert.ok(SEKAR_OPENING.veilDelay > SEKAR_OPENING.doorDuration);
  assert.ok(
    SEKAR_OPENING.completeMs >= (SEKAR_OPENING.veilDelay + SEKAR_OPENING.veilDuration) * 1000,
  );
  const full = renderToStaticMarkup(React.createElement(SekarPendopo));
  assert.doesNotMatch(full, /<aside[^>]*sp-desktop-poster/);
});
