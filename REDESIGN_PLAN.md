# Phase 3 · Portfolio guide

The [companion implementation and audit](AI_COMPANION.md) supersedes the older chatbot and avatar notes below. The shared public profile, document restrictions, interactive showroom, wind tunnel, Classic mode and optional sound remain. No voice features or external photo processing.

- Completed the baseline audit, local fact selection and bounded Gemini fallback, validated room and entry actions, visitor-controlled tours and visual review in Chromium. See the [showroom guide](docs/review/companion/showroom.jpg).
- Milestones 4–6 use the revised stylized target. [The 3D guide](docs/review/companion/arrival.jpg) is visible on arrival, selectable in the hall and [wind tunnel](docs/review/companion/tunnel.jpg), and responds to conversation and navigation. The Projects guide can open the current project's highlights with visitor confirmation. Classic and fallback views retain text access. The figure uses the existing portrait as a visual reference, with approximate body proportions. No additional photos are needed now.
- Next verify touch and GPU behavior on physical devices. The optional multi-view GLB upgrade and its acceptance checks are in AI_COMPANION.md.
- Before deployment verify provider access, configure service-wide budgets and review the Git privacy note below. Run node --test scripts/companion.test.cjs alongside lint, type and production checks.

# Phase 2 · Inside the collection

## Live 3D navigation · current implementation

The initial Phase 2 milestone relied on fixed illustrated views. The following changes supersede its showroom and project rendering notes. The pre-change checkpoint is 305b91d.

- The default showroom now uses a real-time Three.js hall, a Ferrari 458 mesh, projected floor reflections, six pairs of moving doors and a movable camera. The Three.js vault and original Porsche reveal still precede the hall, so the car changes at the handoff. The earlier guided images and entry points remain available during loading and as a fallback on asset or WebGL failure.
- Start at /#showroom. Drag to orbit, scroll or pinch to zoom, or click the glass, wheel and bodywork for Experience, Skills and Projects. Clicking a door approaches it. Walk, drag to look, use the mobile pad or WASD, or tap the floor. Walking into a bay enters that section. The arrow keys and the two chevrons approach the six doors. Enter or the named button opens the nearby destination. Home or the recenter button restores the opening view. The top navigation and /portfolio still offer instant access.
- The wind tunnel is a second interactive 3D scene. Project selection changes the paint and camera. Drag to turn the view, tap the vehicle to toggle the actual project details, or switch the airflow off. The ribbons are illustrative splines. The other exhibits still have fixed cameras with interactive HTML. This is a walkthrough, with no vehicle driving physics.
- studio.ts builds both environments, loads the locally hosted Draco-compressed model, creates light probes and reflection shaders and handles disposal. drive.ts owns the hall camera, movement constraints, ray intersections, door animation and input. Showroom.tsx exposes accessible controls and fallback states. wind.ts and WindCar.tsx manage the test cell. See ASSETS.md for model license, attribution and decoder source. No new npm dependency. Keep the credit links and files alongside the model.
- The hall draws only on demand, including movement and door animation. Visiting a section hides and pauses it to preserve position on return. The project scene renders while airflow runs, with motion suppressed under reduced motion. The hall and project drawing buffers are capped at 1.79 and 0.98 megapixels. The model plus decoder and contact shadow add about 1.9 MiB on demand. Check the cost of two live contexts plus the passage on real mobile devices.
- Browser review covered orbit, door traversal, object picks, returning to the same canvas, touch controls, reduced motion, missing GLB, Classic access and rotating the project vehicle. Next production build, lint and TypeScript passed. First-load JS was 129 kB on / and 110 kB on /portfolio. The app requests the 3D code and model separately. Reproduce in Chromium and physical Safari before release. Follow up on physical-device GPU load, the change of vehicle at the entrance and extending more rooms into navigable spaces.
- Local captures show the [live hall](docs/review/live/home.jpg), [orbit](docs/review/live/orbit.jpg), [headlights](docs/review/live/beams.jpg), [open door](docs/review/live/door.jpg), [phone](docs/review/live/phone.jpg) and [wind tunnel](docs/review/live/wind.jpg). Screenshots capture camera positions only. Check motion in the running site.

## Concept and inventory

Follow the car from the turntable to its cockpit, the test facility and the gallery upstairs. A visitor should always know what a physical cue will open, with the same destinations reachable by name. The showroom stays the home position. Classic mode is a separate choice. The intro, sound control, lighting, camera studies and chat survive across the new flow.

The source of truth is src/data/profile.ts, shared by both modes and the assistant. The older personal_bio.txt is not the site profile. The following is a coverage map, not a second copy of the descriptions.

- Showroom and collector’s lounge — name, original headline, profile portrait, three about paragraphs. Interests include sports, film and TV, languages, music and food. The lounge also contains email, GitHub and LinkedIn. No personal document or graduation dates. No separate extracurricular record or project URLs are present.
- Driver’s seat — six positions for Georgia Tech CS 7470 Graduate Head TA, Contextual Computing Group Student Researcher & Developer (PopSign), Adobe Acrobat iOS, Cox Enterprises, Brain Trauma Assessment Protocol at Georgia Tech VIP and VDart. Every role retains company, title, date range, and all accomplishments. Research is also represented by the segmentation and retrieval projects.
- Wind tunnel — SemEval-2027 RETECO, Constellation, Deep Learning for Vertebra Segmentation, SkillForge, Personal Portfolio Website, Sentiment Analysis of Amazon Reviews, Greenplate, SwapSpot, Business Supply Express and DineSmart. Include the description, full technology list, highlights and optional notes of each. Project names keep their identifying years, with no date fields. The airflow and cars are exhibit design only.
- Engine workshop — languages, frameworks, libraries, tools, methodologies and certifications. Six component positions, with plain text access to every item. No scores.
- Heritage gallery — Georgia Tech M.S. and B.S. in Computer Science, statuses, GPAs and all specializations. Fifteen relevant courses form a separate collection, independent of either degree.
- Chat stays in the shared layout. The original Gemini server endpoint retains its privacy handling. No avatar, voice, external product demos or employer data.

## Phase 1 history

The private collection

An engineered threshold, then one low, wide hero shot under a suspended softbox. Graphite metal, neutral whites, warm machined highlights and reflected amber unify both rooms. Keep direct routes to career information. Voice and avatars are out of scope.

## Foundation • complete

- Branch cinematic-collection starts at ca6ee9e on main. Original site, profile, assets and route are recoverable there.
- Keep Next App Router, TypeScript, React, server-rendered portfolio HTML and the Node /api/ask route. Deploy as a Next server with GEMINI_API_KEY. No static export. No dedicated hosting config was present. README mentions Vercel.
- src/data/profile.ts feeds the site and chatbot. The standalone personal_bio.txt predates the degrees and internships in the app. Do not use it to overwrite newer facts. No PDF or project URLs were attached to the original entries.
- Hybrid projection. Retain baked lighting and car detail in original WebP plates. Use the existing Three.js installation for the entrance, including real moving solids, locking hardware and perspective travel. No need to ship a vehicle mesh to the classic route. See ASSETS.md.
- Use physically aligned highlights, good black levels with shadow detail and small pools of bloom only at practical sources. Mechanism edges should catch a hard key. Keep all typography in HTML or vector outlines.

## Original Phase 1 roadmap (see Phase 2 progress below)

1. Completed the threshold and showroom. Check the review frames below before changing alignment.
2. Completed guided angles, portfolio routes and first desktop and mobile validation.
3. Later, pair projects with exhibits, add the workshop and studio, then archive and lounge. Require consistent camera references, material samples, vehicle provenance and mobile alternatives for each. Extend scene actions for exhibit navigation before adding rooms.
4. Future refinement should cover measured device quality tiers, better reflections and additional real geometry if suitable licensed assets become available. Prioritize actual device testing.

Use npm ci, npm run dev and localhost:3000. Check npm run lint, npx tsc --noEmit and npm run build before handoff. Stop development before building because they share .next.

## Threshold and showroom • implemented

- src/components/collection/Collection.tsx handles vault, opening and view actions. Share /#vault, /#showroom, /#wheel or /#rear. VaultStage.tsx decodes responsive images, imports the renderer and tears it down on arrival. The entrance has a 4.55 s clock with a bounded wait and a skip path. Web Audio cues in sound.ts are opt-in.
- vault.ts uses the plate's pixel coordinate system and a moving perspective camera. mechanism.ts contains the extruded gear pair, bolt and piston groups. The horizontal floor reprojects the plate with light spill. The showroom uses directed photographic angles, with no freely orbitable vehicle. The reflection is approximate and the threshold is a shallow set.
- Chromium previews caught a lens border during travel, weak metal reflections and mobile control collisions. Corrected the timing, added studio reflections and changed mobile controls. Check smaller phones and the transition again after UI changes.

## Classic portfolio • implemented

- /portfolio is server-rendered from the same profile. All six roles, ten expandable project entries, both degrees and all skill groups are available. Do not publish degree dates or offer a résumé file. The chat UI retains the original request format, history and endpoint.
- Retired unused legacy visual modules and restored lint during production builds. The original modules remain on main. No backend migration is needed.

## Review checkpoint

Start with [entrance](docs/review/entrance.jpg), [release](docs/review/bolts.jpg), [reveal](docs/review/reveal.jpg), [threshold](docs/review/threshold.jpg), [arrival](docs/review/showroom.jpg), [wheel](docs/review/wheel.jpg) and [rear](docs/review/rear.jpg). Compare [mobile entrance](docs/review/mobile-entrance.jpg), [mobile showroom](docs/review/mobile-showroom.jpg), [high beams](docs/review/mobile-lights.jpg) and [classic portfolio](docs/review/portfolio.jpg). The screenshots are outside public and add no page weight.

- Production build, standalone TypeScript and Next lint passed on Node 22.22.2. Both page routes were prerendered. The API remains dynamic. The app uses the existing Next.js 15.3.8 lockfile version. Added Manrope Variable and declared Sharp as a development dependency for the image converter. No paid calls or deployment.
- Next reported 110 kB first-load JS per route. A fresh 1280 × 800 local Chromium visit to / transferred 755,097 bytes of subresources including both initial desktop images, the font and about 138 kB of deferred renderer chunks. This excludes the HTML document. The two detailed views load on demand. The frame buffer caps at 2.6 million pixels and resolution drops after four slow intervals. Idle entrance draws on resize. The animation stops and WebGL resources are disposed after arrival.
- Chromium at 1440 × 900, 1366 × 768 and 390 × 844 measured about 4.54–4.55 s from first room style update to cleanup. A parallel requestAnimationFrame counter observed 282–283 callbacks in 4.7 s. These are local headless scheduling measurements, not physical GPU frame rates or network benchmarks.
- Manually inspected captured frames. Checked keyboard angle changes, history, reload, skip, sound control, high beams, reduced motion, missing entrance asset and unavailable WebGL. Tested classic anchors, legacy /#education redirection, expandable projects, the removal of document access, and hrefs for email, GitHub and LinkedIn. External profiles were not tested for availability. No per-project destinations are present in the profile.
- Chat UI submission and response used a local stub. An empty request to the real endpoint returned 400. A mocked model tested history, profile grounding, a 503 retry and response parsing in the original route. Live Gemini quota, availability and answer quality are unverified.

## Original follow-up list (superseded by Phase 2)

1. Review automotive branding before release. Check on real iOS Safari, Android Chrome, slower GPUs and a wide monitor. Listen on physical speakers. Test the deployed chatbot with an authorized model key and budget. Check the hosting provider's supported Next.js releases before deployment.
2. Refine contact shadows between real-time hardware and the baked jambs. Thin gear highlights can shimmer. The floor spill approximates reflections and the interior reveals a change in floor texture at the sill. High beams use an aligned light overlay. The hall has three curated views and fixed reflections, without a continuous 3D orbit or accurate simulation of optics. Responsive framing varies and panoramic or square displays can crop details.
3. Follow roadmap items 3 and 4. Start with a single project exhibit using the existing profile and confirm real project URLs before adding external actions. For free inspection, source a redistribution-cleared, optimized car with separate glass, wheels, brakes, body and lamp meshes, then calibrate against the hall reference and retain the current imagery for lightweight devices.

## Profile and privacy update

- The profile now covers Graduate Head TA duties, Contextual Computing Group research including PopSign, SemEval-2027 RETECO, Constellation, and the revised experience and skills. Education uses status only. The public contact remains the Georgia Tech address.
- Keep the website self-contained. No downloadable résumé, no degree dates, and no personal document in public. The original uploaded document stayed outside the project. The previous generated PDF and generator were removed. Older local commits still contain the generated file, so use a clean snapshot or squash before publishing the branch history.
- The chat route handles direct requests for degree dates or documents locally and checks generated answers. Verified both spellings of résumé, CV requests, date questions, normal TA questions, and a simulated model reply. Both PDF filenames returned HTTP 404 on the isolated production preview. Updated review screenshots. The rebuilt Next.js pages report 110 kB and 111 kB first-load JS.

## Initial Phase 2 progress (historical)

- 1077683 is the pre-Phase 2 checkpoint. Inventory complete. New imagery uses alternate photographic compositions registered to accessible DOM regions. The same WebP converter prepares each view.
- destinations.ts maps hashes to rooms, indices and plates. Select by stable names, keep the six classic anchors, and retain #wheel, #rear, #vault and #showroom.
- 859f8bc records the room registry, content plan and first seven new assets. 314c394 connects all destinations, object controls, portrait glass and driver door, plus both forms of travel. The final refinement pass corrects double exposure during the door cut, adds the working paddle, adjusts viewing angles across screen sizes and gives scrolling text a fading lower edge.
- The showroom window opens the driver's seat, the hood opens the wind tunnel and the front wheel opens the engine bench. All six destinations remain accessible from the top navigation or Explore on narrow displays. Classic portfolio explicitly opens /portfolio. Shared chat stays mounted across rooms.
- The driver’s seat was the first priority. The real dimensions of an in-dash display naturally frame a job description. Select a role from the list, tap the steering wheel paddle on landscape displays, use the segmented controls or press the arrow keys. Roles change without replaying the journey.
- In the tunnel three car studies cycle across ten projects. Switch off the airflow tracing or expand a project for highlights and notes. In the workshop select any of six registered parts. In the gallery choose a lit bay to read a degree, or open the separate course catalogue. In the lounge use the book for interests or the lamp for contact.

### Implementation and resumption

Run npm ci if needed, then npm run dev. Start at http://localhost:3000/#vault or go directly to /#showroom, /#experience/adobe, /#projects/constellation, /#skills/tools, /#education/coursework, /#about/interests or /#contact. Direct hashes, history traversal and reduced motion bypass travel. The previous redirect from root hashes to Classic is retired. Escape skips travel or returns to the hall. Inside a room the arrows change the item. In the hall they change the camera. The optional audio is locally synthesized with Web Audio. No Phase 2 dependency changes.

Keep changes to facts in src/data/profile.ts. Preserve the privacy decisions above. Use src/components/collection/destinations.ts for routing, predecode and asset selection, Collection.tsx for history, sound and interaction, Exhibit.tsx and tour.css for registered HTML controls, Travel.tsx for transitions and passage.ts for the shader. New job companies or project titles must yield unique slugs. Keep old slugs as aliases if renaming. Source illustrations, framing, generation IDs and mark caveats are in ASSETS.md. No temporary stock or demo material.

Retain the original Three.js entrance. Arrival in the cockpit uses a short cut through an open door into the glass display. Other trips use a procedural octagonal tunnel rendered by ray-plane intersections in WebGL 2, with a fade fallback. The passage reuses one context, caps its buffer at 1.45 million pixels and stops drawing after the trip. Only the visible tunnel runs the animated SVG airflow. All portfolio copy is regular HTML. Navigation warms the selected WebP on pointer or keyboard intent. The text can be read even if the illustrated backdrop fails.

### Production review

- Screenshots in [docs/review/phase2](docs/review/phase2) include desktop and mobile destinations, the opening doors, cockpit approach, tunnel and expanded project. Compare [showroom](docs/review/phase2/showroom.jpg), [driver’s seat](docs/review/phase2/experience.jpg) and [mobile driver’s seat](docs/review/phase2/mobile-experience.jpg). Phase 1 frames remain in the parent directory.
- Next.js 15.3.8 production build, Next lint, standalone TypeScript and git diff --check passed. First-load JS was 127 kB for / and 110 kB for /portfolio. Both routes prerender. /api/ask stays dynamic on the Node server. A local Chromium visit at 1366 × 768 transferred 776,792 bytes of initial subresources excluding HTML, including the vault, hall, font and deferred 3D renderer. The nine new WebPs are each about 150–297 kB and were absent from the initial request list.
- Trips target 1.55 and 1.65 seconds. The headless browser test observed the travel layer gone after about 1.57 and 2.07 seconds respectively, including screenshot and polling overhead. These measurements do not predict real GPU or network performance.
- Checked the production preview in Chromium at 320 × 568, 390 × 844, 768 × 1024, 844 × 390, 1440 × 900 and 1920 × 780. Checked every role, project detail, skill group, degree, coursework and lounge links on desktop and phone layouts. Exercised hash reloads, Back and Forward, arrows, skipping, reduced motion, mobile taps, disabled WebGL, a missing workshop image and scrolling text. Classic content and chat UI worked. Chat used a stub for ordinary messages. Direct privacy prompts used the actual server route. Three document paths and personal_bio.txt returned 404. No live Gemini queries, external profile availability checks or deployment.

### Next milestones and limits

1. Check touch scrolling, cropped edges, GPU cost and Web Audio on physical iOS and Android hardware and test on a slow network. Rerun npm run lint, npx tsc --noEmit and npm run build before handoff. Stop dev first or build a separate copy to avoid sharing .next. Check production model responses only with an approved budget.
2. The rooms use fixed camera illustrations, with small differences in branding, reflections and proportions across angles. The tunnel conveys forward camera travel. There is no full drivable vehicle, continuous 3D orbit or aerodynamic simulation. Consider a redistribution-cleared vehicle mesh and matched door animation for the next pass. Keep the HTML and static fallbacks. Do not simulate employer work or make up project links.
3. Before publishing, review marks, hosting compatibility and the earlier Git history warning. Preserve the private document boundary. No voice or avatar work is part of this milestone.
