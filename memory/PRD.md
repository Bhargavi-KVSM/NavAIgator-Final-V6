# NavAIgator — PRD & Change Log

## Origin
Existing React PWA (multi-block indoor navigation for MRECW) cloned from
GitHub repo `Bhargavi-KVSM/NavAIgator-emergent-v4` into /app. Backend is a
trivial FastAPI scaffold (unchanged). All app logic is in the frontend.

## Hard Preservation Constraints (do NOT change)
- Floor maps & assets (`frontend/src/assets/**`, `data/floorsData.js`)
- A* routing / route calculation (`utils/pathfinding.js findPath`)
- Existing textual navigation guidance wording
- Colour theme, typography (Outfit/Figtree), components, layout style, nav flow

## Modifications implemented (2026-06-08)
1. **Mobile responsiveness** — root `w-screen`→`w-full` (no horizontal overflow
   at 320/375/390/430). Floor-stepper made scrollable/offset on mobile. Header
   given `relative z-20`. Verified no overflow.
2. **Search bar separation** — header stacking context (`z-20`, `bg-white/80`),
   desktop column gap `md:gap-4`, SearchBar dropdown made solid white `z-50`
   (`components/SearchBar.jsx`) so it no longer merges with the map.
3. **Slower animations (~3x)** — `App.css` route draw `2.2s`→`6.6s`; floor fade
   transitions `0.35`→`0.9` (`Navigator.jsx`, `FloorMap.jsx`); guided step pace
   `STEP_DWELL_MS = 3600ms` (was 2600ms floor auto-cycle). Route/A* untouched.
4. **Voice reads textual steps** — removed the "Follow the blue line" summary
   speech. Guided playback now speaks `instructions[stepIndex].text` (the exact
   displayed step). `generateInstructions` gained a non-visible `floor` field per
   step for floor sync only (displayed text unchanged).
5. **Pause / Replay controls** — added to the existing Route panel next to
   "Speak directions": `nav-pause-btn` (Pause/Resume + halts voice & progression),
   `nav-replay-btn` (re-speaks current step). Current step highlighted in the list.
   On mobile the Route panel is a bottom sheet (`route-panel-handle`) so controls
   are reachable; desktop keeps the static right panel.

## Status
- All 5 changes verified by testing agent (iteration_1.json): frontend 100%, no issues.
- Existing maps, routing, search, floor switching intact.

## Backlog / Future (not requested)
- P2: Auto-scroll current step into view within the list.
- P2: Optional adjustable playback speed control.

## Iteration 3 — Active-navigation UX refactor + reload fix (2026-06-08)
- Rebuilt the active-navigation screen as a Google-Maps-style **3-zone** experience:
  TOP = single current instruction + Repeat/Pause/Restart/Mute (+ "Step X of N");
  MIDDLE = unobstructed floor plan (no cross-block banner, no panel);
  BOTTOM = destination + distance•time + current Block•Floor.
- **Removed the "Your Journey" (RoutePanel)** from active nav entirely (file kept but unused).
- Added explicit **START NAVIGATION** gate — navigation no longer auto-starts on selection;
  route is previewed on the map, guidance/voice begin only on press (keyboard dismissed on start).
- **Progressive guidance** (one step at a time, ~3.6s, voice reads current step) preserved & gated to active mode.
- **Restart** now confirms ("Restart navigation?"); **Arrival screen** with Navigate Again / Give Feedback.
- **Feedback**: new backend `POST /api/feedback` (Mongo `db.feedback`) + simple stars+text modal.
- Category flow toast: "Destination selected. Please select your starting point to continue." + missing-input validation toasts.
- **Reload bug FIXED**: `public/sw.js` rewritten to network-first + SPA index.html fallback for navigations (cache bumped to `navaigator-v2`). Refreshing /navigate no longer yields blank/404/broken pages.
- Preserved: floor maps, A* routing, corridor-only routing, staircase/lift logic, blocks, theme, mobile responsiveness (no overflow at 320/375/390/430), PWA.
- Verified by testing agent (iteration_2.json): frontend 12/12, backend 5/5.

## Iteration 4 — Map-fit bug fix (2026-06-08)
- Fixed floor-plan clipping: FloorMap inner wrapper now sizes with CSS container-query units
  (width: min(100cqw, calc(100cqh * VIEWBOX_W/VIEWBOX_H)); motion.div containerType:'size')
  so the plan always fits both width AND height — no more top/bottom overshadowing.
- Moved planning START NAVIGATION out of an absolute overlay into a dedicated bottom bar
  (data-testid='planning-cta-bar') below the map, so it never covers the floor plan.
- Verified by testing agent (iteration_3.json): frontend 100% across 1920/1500x700/1366x640
  and mobile 320/375/390/430 — SVG contained, START button below map, no overflow, no regression.

## Iteration 5 — Hierarchical location picker (2026-06-08)
- Replaced ONLY the location search/selection interaction with a single cascading
  mega-menu dialog: Block → Category → Location, all in one dialog.
  New file: components/LocationPicker.jsx (portal to document.body to escape the
  header backdrop-blur containing block). SearchBar.jsx rewritten as a trigger button
  (same props/testIds → Navigator unchanged); both source & destination use it.
- Data-driven from getSearchableRooms(): all 4 blocks, all floors; categories derived
  per block from real item.category; locations sorted by FLOOR_ORDER and show floor label.
  Kept top text search (flat results + Enter-to-select).
- Desktop = 3 side-by-side hover columns; Mobile = drill-down (block→cat→loc) with back
  buttons, single dialog, no page/overflow. Selected item's node id flows into existing A*.
- Verified by testing agent (iteration_4.json): frontend 100%, no regression.
- Note: category testids are the raw singular keys (picker-category-Laboratory, -Classroom,
  -Faculty, -Administration, -Seminar Hall, -Washroom, -Facility, -Library).

## Iteration 6 — Homepage-only premium refinement (2026-06-08)
- Rewrote ONLY pages/Home.jsx (+ new real MRECW photos src/assets/homeblocks/block1..4.jpg,
  cropped from the user's composite). No changes to Navigator/routing/search/floor data/PWA.
- Hero: replaced generic map mock with a premium indoor-navigation SVG (stacked floors G/1/2,
  corridors, route climbing via stairs ▲ + lift L, animated moving dot, start/dest, campus-blocks strip).
- Block showcase: 4 image cards (actual MRECW block photos) -> open existing Navigator via /navigate?block=<id>.
- Added: college intro band, Feature Highlights (Multi-Block, Multi-Floor, Corridor-Based Routing, PWA/Mobile),
  MRECW official quick links (Official Website, BEES/Exam Portal, Virtual Campus Tour — target=_blank rel=noopener noreferrer).
- Preserved existing Quick-Access categories. New footer: "NavAIgator MRECW / Smart Indoor Navigation System /
  Designed for Malla Reddy Engineering College for Women".
- Verified by testing agent (iteration_5.json): frontend 100%, mobile 320/375/390/430 no overflow, no regression.

## Iteration 7 — Install button + Live hero demo + professional hero (2026-06-08)
- Redesigned the hero visual into a professional top-down indoor floor plan (rooms, corridors,
  blue route from green Start to red Destination, GROUND FLOOR / 5 FLOORS labels, legend). No longer game-like.
- Added a subtle Install PWA button (hero: install-pwa-btn, header: install-pwa-btn-header) using
  beforeinstallprompt with a toast fallback and appinstalled handling.
- Live hero demo: tapping the hero (hero-demo-visual) deep-links to /navigate?from=G2&to=414
  (Library -> CAD Center). Added minimal Navigator.jsx effect to read ?from/?to and preselect start/dest
  (routing engine untouched).
- Removed all hyphens/em/en dashes from user-facing copy on Home (and scrubbed Navigator toast/restart-dialog dashes).
- Verified by testing agent (iteration_6.json): frontend 100%, no visible dashes, mobile 320/375/390/430 no overflow, no regression.

## Iteration 8 — Installed-state, Guided speed, Hybrid AI Assistant (2026-06-08)
- Installed State: Home install buttons auto-hide when running as installed PWA (standalone display-mode + appinstalled).
- Guided Speed: Fast/Normal/Slow control in active-nav guidance bar (SPEED_DWELL fast2200/normal3600/slow5200); spokenRef prevents re-speak on speed change. Route/voice content unchanged.
- Hybrid AI Assistant (Home + Navigator floating chat):
  * PRIMARY offline rule engine (src/assistant/campusEngine.js + rollNumber.js): deterministic roll-number -> dept -> block
    (IoT/CSIT/IT->B4, CSE->Block6 [not in map, no nav], ECE/EEE/DS->B1, AIML->B2; LE via 'RH5'; years 23..26).
    Room/place search, block info, category shortcuts, quick links, help. Works fully offline; deep-links into existing
    navigator (?block=, ?to=, ?category=). Never depends on Gemini for navigation.
  * SECONDARY optional Gemini fallback: backend POST /api/assistant/ask reads GEMINI_API_KEY (EMPTY by default => {answer:null,
    source:'disabled'}); Gemini 1.5 Flash REST via urllib wrapped in try/except => graceful, never leaks errors. Only called
    when the local engine returns handled:false.
  * Premium: personalized greeting/header chip by roll number, voice replies (speechSynthesis) + optional mic (webkitSpeechRecognition),
    EN/TE/HI language toggle, quick-action chips, time-aware greeting.
- Verified by testing agent (iteration_7.json): backend 7/7; frontend 21/22 -> fixed findRooms over-eager matching (stopwords +
  min-length + min-score gate) so open-ended questions reach graceful fallback; self-verified. Mobile 320/375/390/430 no overflow.
- TO ENABLE GEMINI (optional, free): add a free Google AI Studio key to backend/.env GEMINI_API_KEY and restart backend.
