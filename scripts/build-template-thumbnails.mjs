import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { resolve, join, extname } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

// Editable, deterministic thumbnail artwork. Original photography is never retouched.
// All placed images are embedded so SVG thumbnails render safely in <img> tags.
const root = process.cwd(),
  output = resolve("public/template-thumbnails");
const scratch = mkdtempSync(join(tmpdir(), "kb-thumbnails-"));
mkdirSync(output, { recursive: true });
const esc = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const cache = new Map();
function asset(file) {
  if (cache.has(file)) return cache.get(file);
  const alpha = extname(file) === ".png" && /(floral|orchid|foliage|blossoms)/.test(file);
  const target = join(scratch, `asset-${cache.size}.${alpha ? "png" : "jpg"}`);
  execFileSync(
    "/usr/bin/sips",
    [
      "-Z",
      alpha ? "600" : "1200",
      "-s",
      "format",
      alpha ? "png" : "jpeg",
      ...(!alpha ? ["-s", "formatOptions", "80"] : []),
      resolve("public", file.replace(/^\//, "")),
      "--out",
      target,
    ],
    { stdio: "ignore" },
  );
  const dimensions = execFileSync(
    "/usr/bin/sips",
    ["-g", "pixelWidth", "-g", "pixelHeight", target],
    { encoding: "utf8" },
  );
  const value = {
    uri: `data:image/${alpha ? "png" : "jpeg"};base64,${readFileSync(target).toString("base64")}`,
    w: Number(dimensions.match(/pixelWidth: (\d+)/)[1]),
    h: Number(dimensions.match(/pixelHeight: (\d+)/)[1]),
  };
  cache.set(file, value);
  return value;
}
let definitions = [],
  sources = [],
  n = 0,
  usedAssets = new Map();
function image(
  file,
  x,
  y,
  w,
  h,
  { fit = "xMidYMid slice", filter = "", opacity = 1, clip = "" } = {},
) {
  const a = asset(file);
  let id = usedAssets.get(file);
  if (!id) {
    id = `asset-${n++}`;
    usedAssets.set(file, id);
    definitions.push(`<image id="${id}" href="${a.uri}" width="${a.w}" height="${a.h}"/>`);
  }
  sources.push(file);
  return `<g opacity="${opacity}" ${filter ? `filter="url(#${filter})"` : ""} ${clip ? `clip-path="url(#${clip})"` : ""}><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${a.w} ${a.h}" preserveAspectRatio="${fit}" overflow="hidden"><use href="#${id}"/></svg></g>`;
}
// Compose the actual runtime foliage and isolated flower heads at the same positions.
// This deliberately avoids the older colourful floral assets that the invitation no longer uses.
const liveFlowers = readFileSync(resolve("src/builder/templates/TamanCeritaFlowers.tsx"), "utf8");
function tamanFlowers(variant, x, y, w, h) {
  const width = variant === "corner" ? 1187 : 1207;
  const height = variant === "corner" ? 1325 : 1303;
  const block = liveFlowers.match(
    new RegExp(`const ${variant}: Blossom\\[\\] = \\[([\\s\\S]*?)\\];`),
  )?.[1];
  if (!block) throw new Error(`Missing runtime floral arrangement: ${variant}`);
  const flowers = [
    ...block.matchAll(
      /\{\s*x:\s*(\d+),\s*y:\s*(\d+),\s*width:\s*(\d+),\s*height:\s*(\d+),\s*tile:\s*(\d+)\s*\}/g,
    ),
  ].map((match) => match.slice(1).map(Number));
  if (flowers.length !== 6) throw new Error(`Unexpected flower layout: ${variant}`);
  if (!definitions.some((def) => def.includes('id="live-flowers"')))
    definitions.push(
      '<filter id="live-flowers" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="1.35"/><feComponentTransfer><feFuncR type="linear" slope="1.0573" intercept="-.04365"/><feFuncG type="linear" slope="1.0573" intercept="-.04365"/><feFuncB type="linear" slope="1.0573" intercept="-.04365"/></feComponentTransfer></filter>',
    );
  const foliage = image(
    `/template-media/taman-cerita/${variant}-foliage-v1.png`,
    0,
    0,
    width,
    height,
    { fit: "none" },
  );
  const heads = flowers
    .map(
      ([cx, cy, bw, bh, tile]) =>
        `<svg x="${cx - bw / 2}" y="${cy - bh / 2}" width="${bw}" height="${bh}" viewBox="${(tile % 3) * 512} ${Math.floor(tile / 3) * 512} 512 512" preserveAspectRatio="none" overflow="hidden">${image("/template-media/taman-cerita/blossoms-clean-v1.png", 0, 0, 1536, 1024, { fit: "none" })}</svg>`,
    )
    .join("");
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" data-flower-art="live-template"><g filter="url(#live-flowers)">${foliage}${heads}</g></svg>`;
}
const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const line = (x, y, x2, y2, color = "#bd9e70", opacity = 1) =>
  `<path d="M${x} ${y}H${x2}" stroke="${color}" opacity="${opacity}"/>`;
const text = (value, x, y, size = 60, color = "#f6efe4", extra = "") =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" ${extra}>${esc(value)}</text>`;
const small = (value, x, y, color = "#f6efe4", anchor = "start", size = 18) =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,sans-serif" font-size="${size}" letter-spacing="4" text-anchor="${anchor}">${esc(value.toUpperCase())}</text>`;
const center = (v, y, size, color, extra = "") =>
  text(v, 450, y, size, color, `text-anchor="middle" ${extra}`);
const rule = (y, color = "#b79a6b", from = 64, to = 836) => line(from, y, to, y, color);
const footer = (category, color = "#f6efe4") =>
  rule(1118, color) +
  small(category, 64, 1158, color) +
  small("Usai Menanti", 836, 1158, color, "end", 15);
const frame = (color = "#bea275", inset = 28) =>
  rect(inset, inset, 900 - 2 * inset, 1200 - 2 * inset, "none", `stroke="${color}" opacity=".65"`);
const arch = (id, x, y, w, h) => {
  definitions.push(
    `<clipPath id="${id}"><path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z"/></clipPath>`,
  );
};
const chamfer = (id, x, y, w, h, c = 26) => {
  const p = `${x + c},${y} ${x + w - c},${y} ${x + w},${y + c} ${x + w},${y + h - c} ${x + w - c},${y + h} ${x + c},${y + h} ${x},${y + h - c} ${x},${y + c}`;
  definitions.push(`<clipPath id="${id}"><polygon points="${p}"/></clipPath>`);
  return `<polygon points="${p}" fill="none" stroke="#ceb16d" stroke-width="9"/>`;
};
const shade = (start = 0.1, end = 0.87) => {
  definitions.push(
    `<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#101613" stop-opacity="${start}"/><stop offset=".42" stop-color="#101613" stop-opacity=".03"/><stop offset="1" stop-color="#101613" stop-opacity="${end}"/></linearGradient>`,
  );
  return rect(0, 0, 900, 1200, "url(#shade)");
};
function leaves(color = "#8da58e") {
  return `<g stroke="${color}" stroke-width="2" fill="${color}" fill-opacity=".06"><path d="M30 895Q25 620 160 382Q237 248 292 176" fill="none"/><path d="M70 715Q-28 658 18 540Q122 602 70 715ZM117 552Q24 476 91 365Q185 449 117 552ZM191 364Q120 267 208 172Q278 281 191 364ZM71 716Q176 617 248 658Q170 768 71 716ZM117 552Q212 433 298 472Q239 587 117 552ZM191 364Q288 259 372 295Q304 403 191 364Z"/></g>`;
}
const defsBase = `<filter id="bw" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/></filter><pattern id="kawung" width="126" height="126" patternUnits="userSpaceOnUse"><g fill="none" stroke="#c19d5c" stroke-width="1" opacity=".17"><ellipse cx="63" cy="30" rx="15" ry="33"/><ellipse cx="63" cy="96" rx="15" ry="33"/><ellipse cx="30" cy="63" rx="33" ry="15"/><ellipse cx="96" cy="63" rx="33" ry="15"/></g></pattern>`;
const thumbs = [];
function save(slug, name, category, theme, build) {
  definitions = [];
  sources = [];
  n = 0;
  usedAssets = new Map();
  const body = build();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="1200" viewBox="0 0 900 1200" role="img" aria-labelledby="title desc"><title id="title">${esc(name)}</title><desc id="desc">${esc(theme)}</desc><defs>${defsBase}${definitions.join("")}</defs>${body}</svg>`;
  const filename = `${slug}-v${slug === "mekar-cerita" ? 2 : 1}.svg`;
  writeFileSync(join(output, filename), svg);
  thumbs.push({
    slug,
    name,
    category,
    theme,
    file: `/template-thumbnails/${filename}`,
    sources: [...new Set(sources)],
  });
}

save(
  "mekar-cerita",
  "Mekar Cerita",
  "Botanical",
  "Ivory storybook, peach florals and an arched wedding portrait.",
  () => {
    arch("portrait", 170, 295, 560, 670);
    return (
      rect(0, 0, 900, 1200, "#fcf6ed") +
      frame("#b9927b") +
      small("A wedding story", 450, 96, "#816652", "middle") +
      center("Mekar", 184, 80, "#3d4436") +
      center("Cerita", 265, 86, "#8e5d56", 'font-style="italic"') +
      image("/template-media/taman-cerita/couple-garden-v1.jpg", 170, 295, 560, 670, {
        clip: "portrait",
      }) +
      tamanFlowers("corner", -70, 120, 310, 430) +
      tamanFlowers("bouquet", 600, 730, 340, 340) +
      center("Bagas & Laras", 1048, 38, "#816652", 'font-style="italic"') +
      footer("Botanical", "#816652")
    );
  },
);
save(
  "janji-joglo",
  "Janji Joglo",
  "Heritage",
  "Blush, terracotta arches, white orchids and traditional Javanese wedding attire.",
  () => {
    arch("portrait", 162, 337, 576, 630);
    return (
      rect(0, 0, 900, 1200, "#f7e4df") +
      `<path d="M65 1080V440Q65 80 450 40Q835 80 835 440V1080" fill="none" stroke="#b97468" stroke-width="3"/>` +
      small("Dalam restu, kita bertemu", 450, 135, "#8a3a2e", "middle", 16) +
      center("Janji Joglo", 255, 86, "#8a3a2e", 'font-style="italic"') +
      image("/template-media/joglo/couple-v1.jpg", 162, 337, 576, 630, { clip: "portrait" }) +
      image("/template-media/joglo/orchid-corner-v1.png", 10, 260, 290, 420, {
        fit: "xMidYMid meet",
      }) +
      `<g transform="translate(900 1250) rotate(180)">` +
      image("/template-media/joglo/orchid-corner-v1.png", 0, 220, 280, 400, {
        fit: "xMidYMid meet",
      }) +
      "</g>" +
      center("Nawang & Pramudya", 1047, 36, "#8a3a2e", 'font-style="italic"') +
      footer("Heritage", "#8a3a2e")
    );
  },
);
save(
  "sela-monokrom",
  "Sela Monokrom",
  "Editorial",
  "Black-and-white photography with a restrained editorial masthead.",
  () =>
    rect(0, 0, 900, 1200, "#151515") +
    image("/template-media/sela/mobile-v1.jpg", 0, 0, 900, 1200, { filter: "bw" }) +
    shade(0.25, 0.94) +
    small("Sela Monokrom", 64, 83) +
    rule(113, "#f8f5ed") +
    text("Seno", 64, 914, 112) +
    text("& Kalina", 64, 1034, 112, "#f6efe4", 'font-style="italic"') +
    small("18 Juli 2027", 64, 1093) +
    footer("Editorial"),
);
save(
  "janji-satu-tim",
  "Janji Satu Tim",
  "Cinematic",
  "Persib royal blue, candid jersey photography and elegant wedding typography.",
  () =>
    rect(0, 0, 900, 1200, "#09263c") +
    image("/template-photos/satu-tim/hero-crest-original-v5.png", 0, 0, 900, 1040, {
      fit: "xMaxYMid slice",
    }) +
    shade(0.1, 0.96) +
    rect(0, 1098, 900, 102, "#0b527f") +
    small("Janji Satu Tim", 64, 88) +
    text("Farhan", 64, 902, 102) +
    text("& Talitha", 64, 1004, 102, "#fff9ed", 'font-style="italic"') +
    footer("Cinematic"),
);
save(
  "rona-ivory",
  "Rona Ivory",
  "Editorial",
  "Ivory paper, forest-green accents and understated editorial framing.",
  () => {
    arch("portrait", 172, 142, 556, 680);
    return (
      rect(0, 0, 900, 1200, "#f6f3e9") +
      rect(0, 0, 900, 22, "#233c2e") +
      frame("#b4a681", 44) +
      small("Rona Ivory", 450, 98, "#29402f", "middle") +
      image("/template-photos/adrian-clara/couple.jpg", 172, 142, 556, 680, { clip: "portrait" }) +
      center("Adrian", 921, 82, "#233c2e") +
      center("& Clara", 1013, 82, "#233c2e", 'font-style="italic"') +
      footer("Editorial", "#29402f")
    );
  },
);
save(
  "laras-abadi",
  "Laras Abadi",
  "Luxury",
  "Architectural ivory, large fine serif names and contemporary garden photography.",
  () =>
    rect(0, 0, 900, 1200, "#f5f1e8") +
    small("Laras Abadi", 64, 90, "#303b32") +
    text("A / R", 836, 96, 48, "#303b32", 'text-anchor="end"') +
    rule(126, "#afb2a0") +
    image("/template-media/anindra-raditya/mobile-v1.jpg", 64, 170, 772, 680) +
    text("Anindra", 64, 955, 94, "#252c28") +
    text("& Raditya", 64, 1055, 94, "#252c28", 'font-style="italic"') +
    footer("Luxury", "#303b32"),
);
save(
  "rimbun-kasih",
  "Rimbun Kasih",
  "Botanical",
  "Sage line botanicals, ivory and an arched garden portrait.",
  () => {
    arch("portrait", 175, 310, 550, 650);
    return (
      rect(0, 0, 900, 1200, "#f5f0e5") +
      leaves() +
      `<g transform="translate(900 1200) rotate(180)">${leaves()}</g>` +
      small("Rimbun Kasih", 450, 104, "#35513c", "middle") +
      center("Mahesa", 198, 80, "#233d2b") +
      center("& Lintang", 278, 76, "#233d2b", 'font-style="italic"') +
      image("/template-media/botanical/couple-garden-v1.jpg", 175, 310, 550, 650, {
        clip: "portrait",
        fit: "xMidYMin slice",
      }) +
      center("Tumbuh, bersama.", 1053, 34, "#64785f", 'font-style="italic"') +
      footer("Botanical", "#35513c")
    );
  },
);
save(
  "senja-sinema",
  "Senja Sinema",
  "Cinematic",
  "Champagne film-poster typography over warm evening wedding photography.",
  () =>
    rect(0, 0, 900, 1200, "#141310") +
    image("/template-media/cinematic-indonesia/couple-portrait-v1.jpg", 0, 0, 900, 1200) +
    shade(0.2, 0.96) +
    small("Senja Sinema", 64, 86, "#e2c791") +
    rule(116, "#d0b47d") +
    text("Tirta", 64, 935, 112) +
    text("& Kinanti", 64, 1035, 106, "#e2c791", 'font-style="italic"') +
    footer("Cinematic", "#e2c791"),
);
save(
  "pusaka-cinta",
  "Pusaka Cinta",
  "Heritage",
  "Burgundy kawung and a chamfered antique-gold Javanese portrait frame.",
  () => {
    const border = chamfer("portrait", 158, 300, 584, 620, 30);
    return (
      rect(0, 0, 900, 1200, "#5b1a22") +
      rect(0, 0, 900, 1200, "url(#kawung)") +
      frame("#c9ae6a") +
      small("Pusaka Cinta", 450, 117, "#d1b674", "middle") +
      center("Adhitama", 207, 72, "#fff3dc", 'font-style="italic"') +
      center("& Sekar", 283, 72, "#fff3dc", 'font-style="italic"') +
      image("/template-photos/heritage/couple.jpg", 158, 300, 584, 620, { clip: "portrait" }) +
      border +
      center("12 September 2027", 1030, 26, "#d1b674") +
      footer("Heritage", "#d1b674")
    );
  },
);
save(
  "sakinah-melayu",
  "Sakinah Melayu",
  "Islamic Luxury",
  "Deep emerald, pointed Malay arches, white modest wedding attire and fine gold rules.",
  () => {
    definitions.push(
      '<clipPath id="portrait"><path d="M150 900V430Q150 260 450 150Q750 260 750 430V900Z"/></clipPath>',
    );
    return (
      rect(0, 0, 900, 1200, "#123d32") +
      frame("#c5a46d") +
      small("Sakinah Melayu", 450, 104, "#d9bf89", "middle") +
      image("/template-photos/islamic-luxury/couple.jpg", 150, 170, 600, 730, {
        clip: "portrait",
      }) +
      `<path d="M134 912V430Q134 245 450 132Q766 245 766 430V912" fill="none" stroke="#c5a46d" stroke-width="2"/>` +
      center("Asma & Fadli", 1012, 74, "#fff9ec") +
      footer("Islamic Luxury", "#d9bf89")
    );
  },
);
save(
  "ruang-berdua",
  "Ruang Berdua",
  "Minimalis",
  "Graphic black-and-white design with open space and a clean photographic window.",
  () =>
    rect(0, 0, 900, 1200, "#f7f5ef") +
    small("Ruang Berdua", 64, 88, "#191919") +
    rule(121, "#191919") +
    text("Arga", 64, 255, 122, "#191919") +
    text("& Nadira", 64, 370, 118, "#191919", 'font-style="italic"') +
    image("/template-photos/minimalis/facing.jpg", 64, 432, 772, 590, { filter: "bw" }) +
    footer("Minimalis", "#191919"),
);
save(
  "bingkai-rasa",
  "Bingkai Rasa",
  "Cinematic",
  "Warm brown photographic album with ivory serif lettering and a fine picture frame.",
  () =>
    rect(0, 0, 900, 1200, "#231811") +
    image("/template-media/delia-indonesia/couple-walk-v1.jpg", 0, 0, 900, 1200) +
    shade(0.13, 0.96) +
    frame("#e1cfad", 32) +
    small("Bingkai Rasa", 64, 94, "#e7d5b1") +
    text("Banyu", 64, 947, 108) +
    text("& Pramesti", 64, 1048, 100, "#f6efe4", 'font-style="italic"') +
    footer("Cinematic", "#e7d5b1"),
);
save(
  "cahaya-janji",
  "Cahaya Janji",
  "Cinematic",
  "A split photographic invitation in charcoal and ivory, with warm natural couple portraits.",
  () =>
    rect(0, 0, 900, 1200, "#141412") +
    small("Cahaya Janji", 64, 86) +
    image("/template-photos/ayu-dimas/couple.jpg", 64, 135, 772, 665) +
    rule(848, "#afaaa0") +
    text("Ayu", 64, 955, 99) +
    text("& Dimas", 64, 1051, 99, "#f6efe4", 'font-style="italic"') +
    footer("Cinematic"),
);

writeFileSync(join(output, "manifest.json"), JSON.stringify(thumbs, null, 2) + "\n");
writeFileSync(
  join(output, "DESIGN-NOTES.md"),
  "# Template thumbnail artwork\n\n13 distinct 900 × 1200 SVG covers, using the exact existing wedding photos and floral assets. No faces, outfits, or jersey marks were regenerated or retouched. Photography is fitted and clipped within editable vector compositions.\n\nTwo composition families were considered: full photographic posters and paper/frame-led portraits. The final set assigns them by invitation concept rather than applying one generic skin. Typography uses system Georgia and Arial for reliable self-contained rendering; no network fonts are required. All photography and transparent flowers are embedded in each SVG. Metadata and file names use the new template identities.\n\nCatalog, landing cards, detail/recommendation images and builder covers share these assets. Safe margins keep primary names readable at approximately 300–360 px card widths. Render in a 3:4 frame without special cover cropping.\n\nSources and concepts are recorded in manifest.json. Regenerate with `node scripts/build-template-thumbnails.mjs` on macOS (uses sips solely for export sizing/format).\n",
);
console.log(`Created ${thumbs.length} embedded thumbnail covers.`);
