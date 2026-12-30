import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./helpers/template-loader.mjs";
const { HeningAntara } = load("src/builder/templates/HeningAntara.tsx");
const { defaultHeningAntaraProps: defaults } = load("src/builder/templates/HeningAntara.data.ts");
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
          React.createElement(HeningAntara),
        ),
      ),
    ),
  );
}
test("new cinematic invitation embeds the real cloud guest form once and removes demo fields for guests", () => {
  assert.equal(supportsEmbeddedGuestActions([{ type: "template-hening-antara" }]), true);
  const html = renderPublic();
  assert.equal((html.match(/data-cloud-guest-actions/g) || []).length, 1);
  assert.doesNotMatch(html, /Pratinjau kehadiran/);
  assert.match(html, /id="ha-doa"/);
});
test("disabled RSVP and wishes remove the guest chapter and its navigation target", () => {
  const html = renderPublic({ rsvpEnabled: false, wishesEnabled: false });
  assert.doesNotMatch(html, /id="ha-doa"|Server-backed guest actions/);
  assert.match(html, /Album/);
});
test("the independent demo uses five local generated photographs and the user-provided soundtrack", () => {
  assert.equal(new Set(defaults.gallery).size, 5);
  for (const src of [
    defaults.coverImage,
    defaults.heroBgImage,
    defaults.groomPhoto,
    defaults.bridePhoto,
    ...defaults.gallery,
  ]) {
    assert.ok(src.startsWith("/template-media/hening-antara/"));
    assert.ok(existsSync(resolve("public", src.slice(1))), src);
  }
  assert.equal(defaults.musicSrc, "/template-audio/hening-antara/di-sepertiga-malam.mp3");
  assert.ok(existsSync(resolve("public", defaults.musicSrc.slice(1))));
});
test("website studio can save the new catalogue entry without altering other template settings", () => {
  const catalog = [
    {
      slug: "hening-antara",
      name: "Hening di Antara",
      category: "Cinematic",
      cover: "/template-thumbnails/hening-di-antara-v1.svg",
      description: "Undangan cinematic baru",
      visible: true,
      featured: true,
      prices: { template: 99000, guestbook: 125000 },
    },
  ];
  assert.deepEqual(validateLanding({ catalog }), { catalog });
});

test("previous built-in couple photographs upgrade to separate sessions throughout the actual renderer", () => {
  const media = "/template-media/hening-antara/";
  const html = renderToStaticMarkup(
    React.createElement(HeningAntara, {
      data: {
        coverImage: media + "bersama-v1.jpg",
        heroBgImage: media + "perjalanan-v1.jpg",
        quoteImage: media + "jeda-v2.jpg",
        bridePhoto: media + "humaira-v2.jpg",
        closingPhoto: media + "bersama-v1.jpg",
        gallery: [
          media + "bersama-v1.jpg",
          media + "jeda-v1.jpg",
          media + "humaira-v1.jpg",
          media + "perjalanan-v1.jpg",
        ],
      },
    }),
  );
  assert.doesNotMatch(
    html,
    /src="\/template-media\/hening-antara\/(?:bersama-v1|jeda-v[12]|perjalanan-v1|humaira-v[12])\.jpg"/,
  );
  assert.match(html, /humaira-courtyard-walk-v1\.jpg/);
  assert.match(html, /rasyid-hills-walk-v1\.jpg/);
  const custom = renderToStaticMarkup(
    React.createElement(HeningAntara, {
      data: {
        coverImage: "/uploads/personal-cover.jpg",
        bridePhoto: "/uploads/personal-bride.jpg",
      },
    }),
  );
  assert.match(custom, /src="\/uploads\/personal-cover\.jpg"/);
  assert.match(custom, /src="\/uploads\/personal-bride\.jpg"/);
});
