# Collection assets

The six Phase 1 plates are original OpenAI image generation outputs created in this session. No purchased assets, third-party photos, music or downloaded car models. Use is subject to the account's applicable OpenAI terms. No separate stock attribution was supplied. The visible automotive emblems and car designs belong to their respective owners. The imagery illustrates an independent portfolio and implies no sponsorship. Review marks before commercial reuse.

| Location under public/collection | Purpose | Source generation ID |
|---|---|---|
| vault.webp | Landscape entrance projection | 81ba68e5-3277-4d79-80aa-1a3f87f29448 |
| vault-tall.webp | Portrait entrance projection | 997504c8-7dfa-4049-89f2-c3887fa7014e |
| hall.webp | Main three-quarter view | 7df8c320-a97d-4df4-8674-ab429841e5dd |
| hall-tall.webp | Vertical composition | a87d4f6e-b447-4645-98c8-7e5c7e89ee33 |
| wheel.webp | Brake and wheel study | b84b3dfa-54f1-44e6-891c-8d99fb38f5c4 |
| rear.webp | Wing and exhaust study | d3e593c2-26f6-4979-afee-2c56b4128f36 |

Use npm run plates -- NAME source.png with the basename from this table. Sharp encodes quality 92 WebP, retaining native dimensions of 1672 × 941 or 941 × 1672. For larger replacements double both dimensions at the same crop. Keep the center seam, jambs and piston centers aligned to the original projection coordinates or recalibrate the rig. The hall variants and close-ups use the landscape hall as reference. Preserve the silver GT3, amber calipers and black wheels, oval key light and positions of illuminated features. These are illustrative renders, with potential small differences across angles.

Manrope Variable is self-hosted via @fontsource-variable/manrope, SIL OFL 1.1. Lucide icons use ISC and MIT. Three.js uses MIT. See public/collection/notices.txt for required notices copied from the installed packages. Existing public/images files are supplied by the site owner, unchanged, with no additional redistribution rights assumed.

Original project code supplies the SR and name outlines (Brand.tsx, public/sr.svg), gear and lighting geometry (mechanism.ts and vault.ts) and Web Audio effects (sound.ts). No third-party audio.

## Phase 2

New original OpenAI image generation outputs, under the same terms and automotive mark caveat above. These are full-frame illustration assets. No stock photo attribution or paid media. All receive Sharp WebP encoding at quality 92. Replace via the same plate script and preserve the indicated framing.

| Plate under public/collection | Purpose and registration | Generation ID |
|---|---|---|
| cockpit.webp | GT3 console, display bounds 35–94% horizontal and 22–79% vertical | 544e43f5-bd44-4e8a-948f-b27c249f89fa |
| aero.webp | Red wind tunnel reference, side elevation | c2ab0a91-0cc4-4f23-a445-a16d421bba84 |
| green.webp | Green GT, same camera as aero | 1e2924f4-77af-4c27-917d-58a057f307a0 |
| silver.webp | Silver prototype, same camera as aero | bdf27073-252a-45f4-828f-9cf5cc83e82c |
| bench.webp | Engine with six registered inspection points | 9f9b82f5-6c6d-48c4-90e7-6c2df6955ff1 |
| lounge.webp | Lounge with car through window and open book | 566f9620-9c5c-42b8-a0d8-72d0e5cdcfea |
| heritage.webp | Two museum bays, car centers at 27% and 73% | d2c9f1c3-15c0-4efe-9ec4-636312abd53b |
| console.webp | Portrait console, glass bounds 6–94% horizontal and 16–81% vertical | 97fe3685-f732-4dd1-85dd-ef2ec4d3c0f9 |
| threshold.webp | Open door, approach to the dashboard | af86cf3b-08a9-4bd2-a8e3-ff4e9ce8be3b |

The service passage is drawn by the original WebGL shader in passage.ts. Wind tunnel ribbons are original SVG paths. Both are illustrative.

## Live showroom

- public/collection/drive/458.glb and ao.png come from [Three.js](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf). The [Ferrari 458 Italia by vicent091036](https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6) is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) per the [Three.js asset inventory](https://github.com/mrdoob/three.js/issues/23089) and [creator credit](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_materials_car.html). GLB unchanged, paint, lights and appearance changed at runtime. Attribution is linked from the 3D view in drive/credits.txt. The manufacturer is unaffiliated.
- The glTF Draco decoder WASM and wrapper are copied from the installed Three.js examples/jsm/libs/draco/gltf directory. Retain drive/DRACO-LICENSE.txt (Apache 2.0, Google Draco project).

## Phase 3

The stylized host in portrait.ts and host.ts uses original procedural Three.js geometry and joint animation. The owner-supplied public/images/profile.jpeg was viewed locally as a visual reference for the face, hair, chain and polo. The guide itself does not fetch the photo. Body proportions, trousers and shoes are artistic approximations. No commercial avatar service, motion library or additional license was used. The unused optional host.glb path is reserved for an approved redistributable character. Keep all private reference photos outside public and Git. See AI_COMPANION.md.
