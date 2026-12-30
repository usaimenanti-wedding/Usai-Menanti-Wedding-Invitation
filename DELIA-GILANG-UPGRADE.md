# Banyu & Pramesti — UI and UX refinement

Preserves the original chocolate, ivory and muted gold palette, script names, arched portraits, content fields and music configuration. The latest photo-led revision replaces default wedding media with six generated, consistent fictional Indonesian portraits and candid moments. Existing custom uploads keep priority; display names are now Banyu Daniswara and Pramesti Kinasih.

- Responsive spacing and wider desktop layout; larger framed portraits with safer face positioning.
- Scrollable cover for short screens, compact invitation button and one guest recipient.
- Smooth scrolling and an active chapter navigation on mobile, desktop, preview and editor; reduced motion preferences respected.
- Streamlined quotation section and numbered story layout, better event hierarchy and wrapping dress code swatches.
- Native modal photo gallery with keyboard arrows, Escape, touch swipe and focus return.
- Public RSVP and wishes use the existing guest action backend once inside this template. Catalog demo submissions stay in memory and appear below the form; editor/unconnected forms stay disabled. Demo sends disable after success to avoid duplicate submissions.
- Calendar follows targetDate instead of a hardcoded day, with Indonesia timezone for floating datetimes. Missing Maps URLs use venue/address search. Invalid countdown dates display zeros.
- Clipboard success waits for actual clipboard completion; failed copies offer retry. Registry controls have accessible labels and disabled end states. Audio control follows browser play/pause events.

Latest photo-led revision: all eleven content chapters and the cover each use one full-bleed photo, following the latest request. The gallery has staggered photo frames. Readable dark overlays and ivory cards preserve form and event usability. Catalog and builder covers use the new local couple photo. Sources and complete generation prompts: `public/template-media/delia-indonesia/PHOTO-NOTES.md`.

Validation: TypeScript, production build, 18 focused tests (Delia, shared scrolling, Cinematic regression). Browser checked at desktop and 390 × 844: opening, chapter navigation, demo wish displayed, photo modal navigation/close. Latest browser checks also confirmed all six gallery images loaded, photo modal 6/6 opened without cropping, all eleven photo backdrops rendered, and no horizontal overflow at 390 px. Live RSVP network submission was not sent during testing.

Latest refinement: gallery photo 05 now uses `details-handhold-v2.jpg`, showing a relaxed mutual hand-hold. Groom parents: Harjanto Daniswara and Ratri Puspawati. Bride parents: Sugiharto Kartadipa and Yuningsih Setyaningrum. All six names were checked against existing project templates before use. Catalog, builder label and gift account display names follow the new couple; old route IDs remain for compatibility. Demo Instagram handles were cleared.
