# The Garden of Love

Imported from the user's Template_Garden.html as a new standalone template, slug `garden`, element `template-garden`. The source document's embedded workflow comments were treated as reference material, not as task instructions.

The original sage/ivory/gold floral art direction, ten full-screen scenes, full-screen transitions, swaying ornaments, petals, portraits, gallery, and soundtrack are preserved. Names remain Raka & Alya as supplied. The original HTML file is unchanged.

Editor fields support couple names, full names, parents, portraits, cover background, wedding date/countdown, story, event times/venues, map link, gallery, bank accounts and music. The template uses the existing guest-name context. No additional guest strip is inserted above the cover.

Assets: 67 unique embedded images/audio files extracted into public/template-media/garden. GSAP 3.12.5 is served locally in its vendor subdirectory; Google Fonts and Google Maps remain external. The supplied embedded soundtrack is Aeris — Evening at the Tram Station, per source attribution.

The HTML runs in an iframe sandbox without same-origin access. Copy actions bridge to the parent with source checking. Editable text is escaped and media protocols are constrained. RSVP and wishes use the platform guest-actions section on published invitations; preview shows clearly labelled sample messages and never writes browser-only guestbook data or opens the source's sample WhatsApp number. Gallery supports previous/next, Escape, focus trapping and focus return.

Validation: TypeScript passes; 4 Garden integration/data tests pass; production build passes. Browser checks: desktop cover and couple slide; mobile 390 × 844 cover; navigation through all content scenes to gallery; open gallery, next image and close; sample wishes tab. Music plays after opening and can be paused. Browser viewport restored after checks.

Preview: http://127.0.0.1:8080/template-preview/garden

## Visual and UX refinement

The garden concept, sage–ivory–gold palette, original floral artwork, couple photos and full-screen slide structure are preserved. The content uses clearer serif hierarchy, more readable body text, consistent spacing, larger touch targets and stronger contrast. The cover now includes the wedding date, and the paired arch event cards show each event's date, time and venue separately.

The bottom journey bar offers previous/next, section name, progress and a labelled section picker. The picker avoids sending guests back to the cover, and previous/next boundaries remain clear. Touch, wheel and keyboard navigation preserve native scrolling inside long content. Reduced-motion mode avoids ornamental slide transforms and long entrance animations.

The location scene switches between akad and reception, including each event's separate address and Maps link. The gallery opens complete images with object-fit:contain, a photo counter, previous/next, swipe, focus trapping, Escape and focus return. Background controls are inert while the gallery is open.

RSVP no longer asks guests to enter names or wishes into unused fields before moving to the platform form. Preview CTAs are disabled and sample wishes are labelled. Published-invitation actions still use the existing platform form. Music volume is softer.

Validation: six Garden tests, TypeScript and production build pass. Browser checks include the new section picker, events, akad/reception location switch, full-image gallery and next/close, sample wishes, mobile cover/events/gallery at 390x844. Browser viewport restored; music paused after testing.

A pre-upgrade snapshot is retained at design-sources/garden/before-visual-upgrade.html.


## Botanical quality and motion v2

The source backgrounds were 503 × 900 pixels and old photo-frame ornaments roughly 402 × 620. Large floral corners were about 681 × 760 and 734 × 800. New standalone transparent botanical art is saved at:
- public/template-media/garden/floral-corner-v2.png — 1187 × 1325, alpha.
- public/template-media/garden/floral-bouquet-v2.png — 1207 × 1303, alpha.

Mode: built-in image generation edit using the two original corner bouquets as references. Prompt set: recreate the same ivory/champagne roses, ranunculus/peonies, sage eucalyptus and olive foliage with finely defined petals, leaf veins and clean transparent edges; asymmetric upper-left and lower-right arrangements; botanical engraving with restrained watercolor shading, no frame/text/background. Originals remain preserved.

The new cutouts replace the varied low-detail flower layers throughout the scenes. Cover and portrait arches and decorative dividers now render natively in CSS/SVG, keeping fine lines sharp. Light scenes use scalable ivory/sage background washes instead of the small raster backgrounds. The cover's soft garden-bokeh image remains deliberately diffuse. Portrait photos themselves were not regenerated.

The former moving-ornament morph transition is replaced with a restrained opacity crossfade, subtle background settling and shorter text travel. Shared flowers preload/decode before opening; only visible ornaments sway. Trackpad momentum is latched to one slide change per gesture, with native scrolling retained inside long content. Keyboard repeats are ignored, reduced-motion stays supported.

Validation: eight Garden tests pass, including image dimensions/transparency and a wheel-gesture regression test. Production build passes. Browser checks: desktop cover/intro, keyboard slide transition, native portrait frames, mobile couple/events at 390 × 844. The browser scroll helper did not advance the slide; wheel behavior is verified by the gesture regression test rather than a physical-trackpad claim. Viewport reset after testing.
