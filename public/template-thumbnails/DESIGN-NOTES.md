# Template thumbnail artwork

13 distinct 900 × 1200 SVG covers, using the exact existing wedding photos and floral assets. No faces, outfits, or jersey marks were regenerated or retouched. Photography is fitted and clipped within editable vector compositions.

Two composition families were considered: full photographic posters and paper/frame-led portraits. The final set assigns them by invitation concept rather than applying one generic skin. Typography uses system Georgia and Arial for reliable self-contained rendering; no network fonts are required. All photography and transparent flowers are embedded in each SVG. Metadata and file names use the new template identities.

Catalog, landing cards, detail/recommendation images and builder covers share these assets. Safe margins keep primary names readable at approximately 300–360 px card widths. Render in a 3:4 frame without special cover cropping.

Sources and concepts are recorded in manifest.json. Regenerate with `node scripts/build-template-thumbnails.mjs` on macOS (uses sips solely for export sizing/format).

Mekar Cerita revision 2 uses the exact live template floral composition: `corner-foliage-v1.png`, `bouquet-foliage-v1.png`, and each isolated flower head from `blossoms-clean-v1.png`. Coordinates are read directly from `TamanCeritaFlowers.tsx`, with the same saturation/contrast/brightness settings. Older vivid pink floral artwork is no longer used by this thumbnail. Revisioned file names prevent stale cached artwork.
