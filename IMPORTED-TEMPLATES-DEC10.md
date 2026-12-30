# Ivory Botanical and Premium Romance

Two new standalone templates imported from the user's HTML files. Original files in Downloads are unchanged. Comments and documentation inside those files were treated as source material rather than instructions.

- `ivory-botanical`: Undangan Pernikahan (1).html. Preserves split desktop layout, cover transition, botanical ornaments, hero slideshow, six gallery images, story, events and guest information.
- `premium-romance`: undangan-premium (1) (1).html. Preserves wax-seal cover, floral assets, full-photo hero, motion effects, smooth scrolling, five-image Swiper gallery and portrait frames.

Data is normalized into editable template defaults in src/builder/templates/html/*.json and registered in the catalog, element registry, renderers, type guards and content editor. Names, parents, portraits, dates, events, story, galleries, accounts and music are editable. Names and photos remain as supplied.

53 embedded images were extracted into public/template-media/ivory-botanical and public/template-media/premium-romance. Premium's pinned GSAP 3.12.5, ScrollTrigger, Lenis 1.1.13 and Swiper 11.1.4 are served locally. Google Fonts and map embeds remain external. Neither source supplied a usable music file; music is empty until selected in the editor. Broken example feature links and the sample gift WhatsApp number are disabled.

Both HTML documents run in sandboxed frames without same-origin access. Guest names come from the parent context; copy actions use a source-checked parent bridge. Preview messages are explicitly examples. RSVP/wishes actions route to platform guest actions when live and explain preview behavior otherwise. Browser-only localStorage submissions and custom source endpoints are not used.

Validation: TypeScript, production build and seven tests in tests/imported-pair.test.mjs. Browser: Ivory desktop cover/open, hero, gallery open/close; Premium cover/open, carousel gallery, lightbox next/close; Premium mobile cover 390x844; duplicate generated recipient strip removed. Temporary viewport override reset.

Preview:
http://127.0.0.1:8080/template-preview/ivory-botanical
http://127.0.0.1:8080/template-preview/premium-romance
