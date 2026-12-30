import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { validateLanding } from "../server/domain/landing.mjs";
const require = createRequire(import.meta.url);
function load(file, mocks) {
  const source = readFileSync(file, "utf8").replaceAll("import.meta.env.DEV", "true");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)(
    (id) => (Object.hasOwn(mocks, id) ? mocks[id] : require(id)),
    mod,
    mod.exports,
  );
  return mod.exports;
}
const site = load("src/lib/kb/siteContent.ts", {
  "@/lib/data/application-api": {},
  "@/lib/data/client": {},
  "@tanstack/react-query": {},
});
const { DEFAULT_LANDING, mergeLanding } = site;
test("complete landing defaults accepted by server; legacy content retains new sections", () => {
  assert.equal(validateLanding(DEFAULT_LANDING), DEFAULT_LANDING);
  const merged = mergeLanding({
    titleTop: "Judul lama",
    sections: { about: false },
    about: { title: "Baru" },
  });
  assert.equal(merged.titleTop, "Judul lama");
  assert.equal(merged.sections.about, false);
  assert.equal(merged.sections.cta, true);
  assert.equal(merged.about.title, "Baru");
  assert.equal(merged.about.button, DEFAULT_LANDING.about.button);
  assert.deepEqual(mergeLanding({ testimonials: { items: [] } }).testimonials.items, []);
});
test("section order is unique and complete after old or partial data", () => {
  assert.deepEqual(mergeLanding({ sectionOrder: ["cta", "cta", "invalid"] }).sectionOrder, [
    "cta",
    "about",
    "templates",
    "testimonials",
  ]);
});
test("reject malformed content, injected links, invalid rating, colors and duplicate catalog", () => {
  for (const content of [
    { heroImage: "javascript:alert(1)" },
    { footer: { instagram: "data:text/html,hello" } },
    { appearance: { accent: "url(https://bad)" } },
    { testimonials: { items: [{ name: "N", text: "T", rating: 9 }] } },
    { about: { features: "invalid" } },
    { sectionOrder: ["about", "about"] },
    {
      catalog: [
        { slug: "unregistered", name: "X", category: "Botanical", visible: true, featured: true },
      ],
    },
  ])
    assert.throws(() => validateLanding(content));
  const entry = {
    slug: "sela",
    name: "Sela Baru",
    category: "Editorial",
    cover: "/image.webp",
    description: "D",
    visible: true,
    featured: false,
  };
  assert.doesNotThrow(() => validateLanding({ catalog: [entry] }));
  assert.throws(() => validateLanding({ catalog: [entry, entry] }));
});
test("catalog overrides preserve registered template identity and visibility", () => {
  const base = [
    { slug: "sela", name: "Sela", category: "Editorial", cover: "/old.svg" },
    { slug: "heritage", name: "Pusaka", category: "Heritage", cover: "/p.svg" },
  ];
  const { resolveLandingCatalog } = load("src/lib/kb/landingCatalog.ts", {
    "./catalog": { CATALOG: base },
    "./pricing": load("src/lib/kb/pricing.ts", {}),
    "./siteContent": site,
  });
  const result = resolveLandingCatalog([
    { ...base[1], visible: false, featured: false },
    { ...base[0], name: "Nama Baru", visible: true, featured: true },
    { slug: "evil", name: "Unknown" },
  ]);
  assert.deepEqual(
    result.map((t) => t.slug),
    ["heritage", "sela"],
  );
  assert.equal(result[0].visible, false);
  assert.equal(result[1].name, "Nama Baru");
  assert.equal(base[0].name, "Sela");
});
test("full website publishes atomically, persists across reload, and rejects non-admin writes", async () => {
  const { mkdtemp, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { Application } = await import("../server/domain/application.mjs");
  const { JsonRepository } = await import("../server/data/repository.mjs");
  const dir = await mkdtemp(join(tmpdir(), "kb-landing-studio-"));
  try {
    const file = join(dir, "data.json");
    const app = new Application(new JsonRepository(file), {}, { adminIds: ["admin"] });
    const next = structuredClone(DEFAULT_LANDING);
    next.titleTop = "Judul disimpan";
    next.about.title = "Pengalaman baru";
    next.catalog = [
      {
        slug: "sela",
        name: "Sela Pilihan",
        category: "Editorial",
        cover: "/test.svg",
        description: "Pilihan",
        visible: true,
        featured: false,
      },
    ];
    await assert.rejects(() => app.landing({ id: "customer" }, next));
    await app.landing({ id: "admin" }, next);
    const fresh = new Application(new JsonRepository(file), {}, { adminIds: ["admin"] });
    assert.deepEqual(await fresh.publicLanding(), next);
    await assert.rejects(() =>
      fresh.landing({ id: "admin" }, { ...next, footer: { instagram: "javascript:alert(1)" } }),
    );
    assert.deepEqual(await fresh.publicLanding(), next);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
