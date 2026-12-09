# Fremantle atlas build notes (internal)

## Status at 2026-11-28 23:00
- freo-geo.json: REAL OSM data (BBBike Perth extract, extract bbox lon 115.67-116.13) for mainland coast, Swan River polygons+centerline; HAND-PLOTTED stylized: Rottnest outline+lakes, Parker Pt/Carnac islets, 3 harbour basins (fishingBoat/challenger/success), 2 moles (south/north).
- data.js: DONE, 12 places, 48 notes, route order set, gate-grep clean (picture/imagine/notice banned - checked).
- main.js/art.js/style.css: still Australia content - NOT yet adapted.
- git init done, commit "scaffold + freo geo + data".

## main.js adaptation checklist
1. Imports: drop topojson-client + au-states.json; import geo from './freo-geo.json'; art.js exports: defs, landmark, scene, compass (+replace southernCross with a ship/gull motif, update import).
2. Title: "Fremantle." tagline ideas "A port of old light." Stats: 12 places · 48 field notes. aria labels Australia->Fremantle. Notebook count 56->48 (two spots: write() 'All 56 collected' and showNotebook 'of 56 discoveries' and info text).
3. Map geometry: geoMercator base fit to window lon 115.42..115.88, lat -32.135..-31.935, canvas 760x620-ish, THEN apply lens expansion around town centre (~115.743,-32.056, canvas coords after affine) radius ~150px gain ~2.2 so the 12 pins spread for pills while Rottnest+river stay in frame. ALL geometry (coast, river, harbours, moles, islets, pins, trek) through same lens fn. Land = coast lines closed along EAST frame edge; sea = canvas bg. River = riverOuter polygons fill water. Harbours = water polys. Moles = land strips. Rottnest+islets = land islands (own fill).
4. Sea labels (map-geo spans): Indian Ocean, Rottnest Island, Swan River, Gage Roads (anchorage between Rottnest and port - nice chart touch), Cockburn Sound if window covers it.
5. miniScale/miniOffsets/labelOffsetSets(A-D)/visibleSets(A-D)/viewBoxes/anchor sets: new per 12 ids (mole,boats,beach,roundhouse,westend,prison,markets,strip,artscentre,monument,wrecks,quay). smallSet for minor places. Pins cluster in town -> leaders fan out; small screens zoom viewBox onto town cluster (cull plates per visibleSets, All places sheet covers rest - sanctioned pattern).
6. ocean-ink block: swell lines west, seabirds, a ship; replace s-cross with shipMark.
7. __plateTest.land(): '.state-shapes path' -> '.land-shapes path'.
8. tuneAmbience hz per new types; focalPoints per new type (12 types x4 pts in 850x680 scene space).
9. showInfo: Fremantle copy; map data credit: OpenStreetMap contributors (ODbL) + stylized illustration note; reference links from data.js (already per-place source/agency).
10. storage key 'australia-atlas-v1' -> 'fremantle-atlas-v1'; theme key likewise.

## art.js adaptation
- Keep ink #4b3626, defs (paper/ink filters, sky/water gradients, hatch/stipple), day-drift CSS vars contract (--rock/--water/--shell etc + sky0/sky1/sun/water0/water1 stop classes).
- New palette helpers: limestone #d9c7a7, harbour teal #2f7f86, signal red #b5502f.
- landmark(type,small) for 12 types: mole (lighthouse+breakwater), boats (fishing boats+lobster pots), beach (sand+Kidogo+swimmers?), roundhouse (12-sided building+flag), westend (terrace facades+verandahs), prison (cell block+gatehouse), markets (arched hall), strip (café tables+umbrellas), artscentre (gothic gables), monument (obelisk+pines), wrecks (Batavia stern+cannon), quay (cranes+sheds).
- scene(p): same wrap contract as Australia (sky rect, stars, dusk overlay, ground, hotspot focal compat 850x680).
- compass: keep (reuse Australia's).

## Verification + release (same as Australia)
- vite dev on 5173; dbgG/dbgA/label-audit2/font-scan/verify-part scripts are Australia-specific: adapt data ids inside scripts (they import from data.js? check - dbgG reads DOM via playwright + __plateTest, mostly generic; check hardcoded place lists like smallSet expectations).
- Gates: package tgz + frames tgz to parent. Publish after 8.5+ both gates: Netlify NEW site (NOT australia site c06784b9), badge off, private repo rajeshceg3/fremantle-atlas via browser-created repo + PAT push, Raindrop save, Talkboard registry bump, live byte verify.
- DO NOT touch the existing live Fremantle 3D world.

## v1 probe (23:04) - pipeline alive, defects to fix next run
- Pipeline works: real coast, Rottnest, river poly, lens spreads pins (~125x70px), zero console errors, scenes render.
- DEFECT 1 (biggest): map content + pills overflow the RIGHT edge of viewport at 1440. Town sits at svg x~77% (lon 115.74 in window 115.44-115.83); east-side pills (artscentre, prison, strip, monument, markets, quay, boats) with +x offsets run off-canvas. Fixes: shrink WIN east to ~115.80; move fitExtent right edge in; give east-cluster pills LEFT-pointing offsets (anchor end) so they fan into the sea/land interior; keep start-anchors only where there is room.
- DEFECT 2: river polygon looks detached from the sea at the harbour mouth (lens squeezes the mouth). Check riverOuter vs coast join near -32.05,115.73; maybe extend a hand-drawn mouth channel polygon between the moles so the river reads as meeting the sea.
- DEFECT 3: 'Victoria Quay' pill overlaps 'Swan River' label; 'The Round House' pill collides with a pill behind it. Re-space A offsets.
- DEFECT 4: shipMark renders as chunky dark blob at 1.3 scale - lighten (no fill or thinner).
- DEFECT 5: Carnac islet renders half-clipped at bottom window edge - either pull window south to -32.15 or drop Carnac.
- DEFECT 6: moles (land strips) barely visible - darken outline/fill, or draw as ink jetties.
- Also check 390 crop viewBox (freo-v1-390.png shot taken, not yet inspected) and scene shot (freo-v1-scene.png).
- Probe harness: vite+probe must run in ONE bash call (detached servers get killed): (npx vite --port 5174 & sleep 4; node scripts/probe1.mjs; kill). Scripts dir has probe1.mjs (errors+measure+3 screenshots to /downloads).

## v1 more findings (23:04)
- 390 crop (viewBox B 150 140 460 420): town cluster sits at the RIGHT edge of the crop; prison/strip pills fall outside; big empty sea left. Next run: dump svg-space pin coords (projection outputs, not screen), recenter B/C/D viewBoxes on the town cluster + fix B offsets (mole/roundhouse/quay visible, prison/strip need in-crop offsets).
- Scene check (South Mole, 390): renders at Australia craft level - breakwater, lighthouse, hotspot ring, day-drift sky all working. Journey UI intact.
- Ship silhouette mark on map reads as dark blob: restyle shipMark (line art only, no filled hull) or replace with a simple sail triangle.

## v3 state (2026-11-29 09:30, expedition builder)
- All v1 defects fixed: right-edge overflow (window east to 115.90 + fitExtent [[44,26],[712,614]]), river mouth channel polygon, pill overlaps (auto-placed offsets all 4 sets via scripts/opt.mjs), shipMark line art, Carnac speck (small-isles lighter + hidden in crops), moles inked+darker.
- Land fill rebuilt: coastMain join + north-end extension out of window (Garden Island excluded; it closed wrong as mainland).
- Crop viewBoxes recentered: B '300 150 400 380', C '330 165 350 314', D '280 155 430 355'; .atlas-svg.crop overflow:hidden.
- anchorStart gained 'quay'. Verified: 5 viewports clean, 12-stop sheet, journey walk, dark relight, zero console errors.
# Mauritania atlas notes
Source recovered 9 Dec 2026 from the Dec 4 GitHub branch plus the live r3 bundle (data, art, copy and r2/r3 CSS/JS re-applied; built output matches live after normalising identifiers).
r4 (9 Dec): queue done: uppercase removed from .atlas-stats, .sheet-eyebrow, .ref-kicker; dead .tropic-label removed; region labels 15px, opacity 1, hidden under 670px height; hotspot clamped inside viewport; dark walk + hotspot-390 + dark-walk scripts added; single-tap-check last place = ouadane.
r5 (9 Dec): Gate 4 + Rules HOLD fix: no nested narration scroll (portrait phones: page grows and scrolls once; landscape: page scrolls, scene pinned), fade mask and "More text below" chip removed. scripts/story-fast.mjs measures all 224 states.
