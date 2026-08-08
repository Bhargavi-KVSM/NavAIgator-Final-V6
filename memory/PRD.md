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
