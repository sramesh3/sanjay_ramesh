# The private collection

An engineered threshold, then one low, wide hero shot under a suspended softbox. Graphite metal, neutral whites, warm machined highlights and reflected amber unify both rooms. Keep direct routes to career information. Voice and avatars are out of scope.

## Foundation • complete

- Branch cinematic-collection starts at ca6ee9e on main. Original site, profile, assets and route are recoverable there.
- Keep Next App Router, TypeScript, React, server-rendered portfolio HTML and the Node /api/ask route. Deploy as a Next server with GEMINI_API_KEY. No static export. No dedicated hosting config was present. README mentions Vercel.
- src/data/profile.ts feeds the site and chatbot. The standalone personal_bio.txt predates the degrees and internships in the app. Do not use it to overwrite newer facts. No PDF or project URLs were attached to the original entries.
- Hybrid projection. Retain baked lighting and car detail in original WebP plates. Use the existing Three.js installation for the entrance, including real moving solids, locking hardware and perspective travel. No need to ship a vehicle mesh to the classic route. See ASSETS.md.
- Use physically aligned highlights, good black levels with shadow detail and small pools of bloom only at practical sources. Mechanism edges should catch a hard key. Keep all typography in HTML or vector outlines.

## Roadmap and resumption

1. Finish the threshold and shared showroom view. Test alignment of the frame, gears, panel shadows and transition end at landscape and portrait sizes.
2. Connect the three camera angles and portfolio routes. Keep the assistant available. Validate keyboard use, reduced motion, session return and missing assets. Measure the build and opening.
3. Later, pair projects with exhibits, add the workshop and studio, then archive and lounge. Require consistent camera references, material samples, vehicle provenance and mobile alternatives for each. Extend scene actions for exhibit navigation before adding rooms.
4. Future refinement should cover measured device quality tiers, better reflections and additional real geometry if suitable licensed assets become available. Prioritize actual device testing.

Use npm ci, npm run dev and localhost:3000. Check npm run lint, npx tsc --noEmit and npm run build before handoff. Stop development before building because they share .next.

## Threshold and showroom • implemented

- src/components/collection/Collection.tsx handles vault, opening and view actions. Share /#vault, /#showroom, /#wheel or /#rear. VaultStage.tsx decodes responsive images, imports the renderer and tears it down on arrival. The entrance has a 4.55 s clock with a bounded wait and a skip path. Web Audio cues in sound.ts are opt-in.
- vault.ts uses the plate's pixel coordinate system and a moving perspective camera. mechanism.ts contains the extruded gear pair, bolt and piston groups. The horizontal floor reprojects the plate with light spill. The showroom uses directed photographic angles, with no freely orbitable vehicle. The reflection is approximate and the threshold is a shallow set.
- Chromium previews caught a lens border during travel, weak metal reflections and mobile control collisions. Corrected the timing, added studio reflections and changed mobile controls. Check smaller phones and the transition again after UI changes.

## Classic portfolio • implemented

- /portfolio is server-rendered from the same profile. All five roles, nine expandable project entries, both degrees and all skill groups are available. Direct PDF in public and generator in scripts/resume.py. Review the résumé before publishing. The chat UI retains the original request format, history and endpoint.
- Next step is to retire unused legacy visual modules that fail lint, then run the production build and browser tests. No backend migration is needed.
