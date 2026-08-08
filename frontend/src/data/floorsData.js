// NavAIgator MRECW - Floor Plan Data
// Coordinate system: viewBox 1500 x 1000 (matches floor plan images)
// Corridor is a rectangular loop around the central courtyard.
// Shared skeleton nodes exist on every floor: TL/TR/BR/BL corners, LIFT, left-stair, right-stair.

import groundImg from "../assets/floorplans/ground.png";
import firstImg from "../assets/floorplans/first.png";
import secondImg from "../assets/floorplans/second.png";
import thirdImg from "../assets/floorplans/third.png";
import fourthImg from "../assets/floorplans/fourth.png";

// --- Corridor loop coordinates ---
// Corridor is a rectangular loop that runs BETWEEN the outer classrooms/labs
// and the central open atrium (the large "X" rectangle in every floor plan).
// LIFT and LEFT STAIRCASE sit immediately to the LEFT of the atrium (in the
// left arm of the corridor). RIGHT STAIRCASE sits immediately to the RIGHT
// of the atrium (in the right arm of the corridor). All coordinates are in
// the shared viewBox 1500 x 1000 that matches every floor plan image.
export const CORR = {
  tl: { x: 435, y: 250 },
  tr: { x: 1120, y: 250 },
  br: { x: 1120, y: 645 },
  bl: { x: 435, y: 645 },
};
export const LIFT_POS = { x: 435, y: 305 };         // top of left corridor, next to atrium
export const LEFT_STAIR_POS = { x: 435, y: 420 };   // middle of left corridor, next to atrium (UNCHANGED)
export const RIGHT_STAIR_POS = { x: 1120, y: 420 }; // right corridor centreline, immediately beside atrium
export const ENTRANCE_POS = { x: 795, y: 715 };     // ground floor main entrance (bottom-center)

// Room definitions: {id, number, name, category, x, y, side, keywords}
// side: 'top' | 'bottom' | 'left' | 'right'  -> determines door projection onto corridor

const groundRooms = [
  { id: "G1", number: "G1", name: "Office", category: "Administration", x: 470, y: 795, side: "bottom", keywords: ["office", "admin"] },
  { id: "G2", number: "G2", name: "Library", category: "Library", x: 175, y: 450, side: "left", keywords: ["library", "books"] },
  { id: "G3", number: "G3-G4", name: "Computer Center", category: "Laboratory", x: 460, y: 130, side: "top", keywords: ["computer", "cc", "lab"] },
  { id: "G5", number: "G5-G6", name: "Labs", category: "Laboratory", x: 700, y: 130, side: "top", keywords: ["lab", "laboratory"] },
  { id: "G7", number: "G7", name: "Toilet", category: "Washroom", x: 900, y: 130, side: "top", keywords: ["toilet", "washroom", "restroom"] },
  { id: "G8", number: "G8", name: "Toilet", category: "Washroom", x: 970, y: 130, side: "top", keywords: ["toilet", "washroom", "restroom"] },
  { id: "G9", number: "G9", name: "Seminar Hall", category: "Seminar Hall", x: 1370, y: 175, side: "right", keywords: ["seminar", "hall", "auditorium"] },
  { id: "G10", number: "G10", name: "Seminar Hall", category: "Seminar Hall", x: 1370, y: 550, side: "right", keywords: ["seminar", "hall"] },
  { id: "G_LOUNGE", number: "—", name: "Lounge", category: "Facility", x: 680, y: 800, side: "bottom", keywords: ["lounge", "waiting"] },
  { id: "G11", number: "G11", name: "Office", category: "Administration", x: 860, y: 800, side: "bottom", keywords: ["office"] },
  { id: "G12", number: "G12", name: "Principal Office", category: "Administration", x: 970, y: 780, side: "bottom", keywords: ["principal", "office"] },
  { id: "G14", number: "G14", name: "Board Room", category: "Administration", x: 970, y: 830, side: "bottom", keywords: ["board", "room", "meeting"] },
  { id: "G13", number: "G13", name: "Waiting Room", category: "Facility", x: 1075, y: 800, side: "bottom", keywords: ["waiting", "reception"] },
];

const firstRooms = [
  { id: "101", number: "101", name: "Library", category: "Library", x: 175, y: 450, side: "left", keywords: ["library", "books"] },
  { id: "102", number: "102", name: "Classroom", category: "Classroom", x: 500, y: 130, side: "top", keywords: ["class", "room"] },
  { id: "103", number: "103", name: "Classroom", category: "Classroom", x: 685, y: 130, side: "top", keywords: ["class"] },
  { id: "104", number: "104", name: "Classroom", category: "Classroom", x: 830, y: 130, side: "top", keywords: ["class"] },
  { id: "105", number: "105", name: "Gents Toilet", category: "Washroom", x: 970, y: 130, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "106", number: "106", name: "Classroom", category: "Classroom", x: 1370, y: 130, side: "right", keywords: ["class"] },
  { id: "107", number: "107", name: "Classroom", category: "Classroom", x: 1370, y: 320, side: "right", keywords: ["class"] },
  { id: "108", number: "108", name: "Classroom", category: "Classroom", x: 1370, y: 470, side: "right", keywords: ["class"] },
  { id: "109", number: "109", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 780, side: "right", keywords: ["lab", "laboratory"] },
  { id: "115", number: "115", name: "Dept. Office", category: "Administration", x: 355, y: 780, side: "bottom", keywords: ["department", "office"] },
  { id: "116", number: "116", name: "HOD Cabin", category: "Administration", x: 355, y: 830, side: "bottom", keywords: ["hod", "head"] },
  { id: "114", number: "114", name: "Classroom", category: "Classroom", x: 520, y: 800, side: "bottom", keywords: ["class"] },
  { id: "113", number: "113", name: "Classroom", category: "Classroom", x: 710, y: 800, side: "bottom", keywords: ["class"] },
  { id: "112", number: "112", name: "Classroom", category: "Classroom", x: 890, y: 800, side: "bottom", keywords: ["class"] },
  { id: "111", number: "111", name: "Tutorial Room", category: "Classroom", x: 1060, y: 800, side: "bottom", keywords: ["tutorial"] },
];

const secondRooms = [
  { id: "201", number: "201", name: "Lab", category: "Laboratory", x: 175, y: 780, side: "left", keywords: ["lab"] },
  { id: "202", number: "202", name: "Staff Room", category: "Faculty", x: 175, y: 620, side: "left", keywords: ["staff", "faculty"] },
  { id: "203", number: "203", name: "Staff Room", category: "Faculty", x: 175, y: 420, side: "left", keywords: ["staff", "faculty"] },
  { id: "204", number: "204", name: "Classroom", category: "Classroom", x: 175, y: 130, side: "left", keywords: ["class"] },
  { id: "205", number: "205", name: "Placement Office", category: "Administration", x: 400, y: 130, side: "top", keywords: ["placement", "office"] },
  { id: "206", number: "206", name: "Dept. Library", category: "Library", x: 540, y: 130, side: "top", keywords: ["department", "library"] },
  { id: "207", number: "207", name: "Staff Room", category: "Faculty", x: 700, y: 130, side: "top", keywords: ["staff"] },
  { id: "208", number: "208", name: "Classroom", category: "Classroom", x: 855, y: 130, side: "top", keywords: ["class"] },
  { id: "209", number: "209", name: "Gents Toilet", category: "Washroom", x: 970, y: 130, side: "top", keywords: ["gents", "toilet"] },
  { id: "210", number: "210", name: "Ladies Toilet", category: "Washroom", x: 1060, y: 130, side: "top", keywords: ["ladies", "toilet"] },
  { id: "211", number: "211-212", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 170, side: "right", keywords: ["lab"] },
  { id: "213", number: "213-214", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 405, side: "right", keywords: ["lab"] },
  { id: "215", number: "215-216", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 640, side: "right", keywords: ["lab"] },
  { id: "217", number: "217", name: "Dept. Office", category: "Administration", x: 1130, y: 785, side: "bottom", keywords: ["department", "office"] },
  { id: "218", number: "218", name: "HOD Cabin", category: "Administration", x: 1130, y: 830, side: "bottom", keywords: ["hod"] },
  { id: "219", number: "219", name: "Classroom", category: "Classroom", x: 1000, y: 800, side: "bottom", keywords: ["class"] },
  { id: "220", number: "220", name: "Staff Room", category: "Faculty", x: 810, y: 800, side: "bottom", keywords: ["staff"] },
  { id: "221", number: "221", name: "Classroom", category: "Classroom", x: 620, y: 800, side: "bottom", keywords: ["class"] },
  { id: "222", number: "222", name: "Staff Room", category: "Faculty", x: 470, y: 800, side: "bottom", keywords: ["staff"] },
];

const thirdRooms = [
  { id: "301", number: "301", name: "Lab", category: "Laboratory", x: 175, y: 780, side: "left", keywords: ["lab"] },
  { id: "301A", number: "301A", name: "Tutorial Room", category: "Classroom", x: 175, y: 570, side: "left", keywords: ["tutorial"] },
  { id: "302", number: "302-303", name: "Labs (2 Nos.)", category: "Laboratory", x: 175, y: 400, side: "left", keywords: ["lab"] },
  { id: "304", number: "304", name: "Classroom", category: "Classroom", x: 175, y: 130, side: "left", keywords: ["class"] },
  { id: "305", number: "305", name: "Lab", category: "Laboratory", x: 470, y: 130, side: "top", keywords: ["lab"] },
  { id: "306", number: "306", name: "Labs (2 Nos.)", category: "Laboratory", x: 720, y: 130, side: "top", keywords: ["lab"] },
  { id: "307", number: "307", name: "Ladies Toilet", category: "Washroom", x: 940, y: 130, side: "top", keywords: ["ladies", "toilet"] },
  { id: "308", number: "308", name: "Gents Toilet", category: "Washroom", x: 1030, y: 130, side: "top", keywords: ["gents", "toilet"] },
  { id: "309", number: "309-310", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 145, side: "right", keywords: ["lab"] },
  { id: "311", number: "311-312", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 400, side: "right", keywords: ["lab"] },
  { id: "313", number: "313-314", name: "Labs (2 Nos.)", category: "Laboratory", x: 1370, y: 680, side: "right", keywords: ["lab"] },
  { id: "315", number: "315-317", name: "Labs", category: "Laboratory", x: 950, y: 800, side: "bottom", keywords: ["lab"] },
  { id: "318", number: "318", name: "Research Lab", category: "Laboratory", x: 640, y: 800, side: "bottom", keywords: ["research", "lab"] },
  { id: "319", number: "319", name: "Tutorial Room", category: "Classroom", x: 490, y: 800, side: "bottom", keywords: ["tutorial"] },
];

const fourthRooms = [
  { id: "401", number: "401", name: "Classroom", category: "Classroom", x: 175, y: 780, side: "left", keywords: ["class"] },
  { id: "402", number: "402", name: "Staff Room", category: "Faculty", x: 175, y: 600, side: "left", keywords: ["staff"] },
  { id: "403", number: "403-405", name: "Lab", category: "Laboratory", x: 175, y: 400, side: "left", keywords: ["lab"] },
  { id: "405T", number: "405", name: "Classroom", category: "Classroom", x: 175, y: 130, side: "left", keywords: ["class"] },
  { id: "407", number: "407", name: "Staff Room", category: "Faculty", x: 420, y: 130, side: "top", keywords: ["staff"] },
  { id: "408", number: "408", name: "Classroom", category: "Classroom", x: 570, y: 130, side: "top", keywords: ["class"] },
  { id: "409", number: "409", name: "Classroom", category: "Classroom", x: 725, y: 130, side: "top", keywords: ["class"] },
  { id: "410", number: "410", name: "Classroom", category: "Classroom", x: 880, y: 130, side: "top", keywords: ["class"] },
  { id: "411", number: "411", name: "Gents Toilet", category: "Washroom", x: 995, y: 130, side: "top", keywords: ["gents", "toilet"] },
  { id: "412", number: "412", name: "Ladies Toilet", category: "Washroom", x: 1075, y: 130, side: "top", keywords: ["ladies", "toilet"] },
  { id: "413", number: "413", name: "Staff Room", category: "Faculty", x: 1370, y: 250, side: "right", keywords: ["staff"] },
  { id: "414", number: "414", name: "CAD Center", category: "Laboratory", x: 1370, y: 610, side: "right", keywords: ["cad", "center", "lab"] },
  { id: "415", number: "415", name: "Tutorial Room", category: "Classroom", x: 1080, y: 800, side: "bottom", keywords: ["tutorial"] },
  { id: "416", number: "416", name: "Classroom", category: "Classroom", x: 930, y: 800, side: "bottom", keywords: ["class"] },
  { id: "417", number: "417", name: "Classroom", category: "Classroom", x: 785, y: 800, side: "bottom", keywords: ["class"] },
  { id: "418", number: "418", name: "Classroom", category: "Classroom", x: 630, y: 800, side: "bottom", keywords: ["class"] },
  { id: "419", number: "419", name: "Dept. Office", category: "Administration", x: 460, y: 785, side: "bottom", keywords: ["department", "office"] },
  { id: "420", number: "420", name: "Pantry for Staff", category: "Facility", x: 460, y: 830, side: "bottom", keywords: ["pantry"] },
];

export const FLOORS = [
  { id: "ground", block: "b2", floorNumber: 0, label: "Ground Floor", short: "G", image: groundImg, rooms: groundRooms, vw: 1500, vh: 1000 },
  { id: "first",  block: "b2", floorNumber: 1, label: "First Floor",  short: "1", image: firstImg,  rooms: firstRooms,  vw: 1500, vh: 1000 },
  { id: "second", block: "b2", floorNumber: 2, label: "Second Floor", short: "2", image: secondImg, rooms: secondRooms, vw: 1500, vh: 1000 },
  { id: "third",  block: "b2", floorNumber: 3, label: "Third Floor",  short: "3", image: thirdImg,  rooms: thirdRooms,  vw: 1500, vh: 1000 },
  { id: "fourth", block: "b2", floorNumber: 4, label: "Fourth Floor", short: "4", image: fourthImg, rooms: fourthRooms, vw: 1500, vh: 1000 },
];

// ---------- Graph builder ----------
// For each floor, build a full nav graph:
//  * Rectangular corridor loop with corner nodes.
//  * Every room's door is projected onto the nearest corridor edge and CLAMPED to corridor bounds.
//  * Doors act as the ONLY entry/exit into the corridor — so A* is forced to travel along the corridor.
//  * Corridor waypoints are chained clockwise so consecutive nodes on the same side share the corridor axis
//    (top/bottom share y, left/right share x) → the drawn polyline strictly follows the corridor.
//  * Lift & left/right staircases sit on the left/right corridor line at fixed positions.
export function buildFloorGraph(floor) {
  const nodes = {};
  const edges = [];
  const add = (id, n) => (nodes[id] = { id, ...n });
  const link = (a, b) => {
    if (a === b) return;
    const A = nodes[a], B = nodes[b];
    if (!A || !B) return;
    const d = Math.hypot(A.x - B.x, A.y - B.y);
    edges.push({ a, b, w: d });
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const F = floor.id;

  // Fixed corridor & vertical-transit nodes
  add(`${F}__tl`, { ...CORR.tl, type: "corridor" });
  add(`${F}__tr`, { ...CORR.tr, type: "corridor" });
  add(`${F}__br`, { ...CORR.br, type: "corridor" });
  add(`${F}__bl`, { ...CORR.bl, type: "corridor" });
  add(`${F}__lift`, { ...LIFT_POS, type: "lift", label: "Lift", floor: F });
  add(`${F}__leftStair`, { ...LEFT_STAIR_POS, type: "stair", label: "Left Staircase", floor: F });
  add(`${F}__rightStair`, { ...RIGHT_STAIR_POS, type: "stair", label: "Right Staircase", floor: F });
  if (F === "ground") add(`${F}__entrance`, { ...ENTRANCE_POS, type: "entrance", label: "Main Entrance", floor: F });

  // Collect per-side corridor waypoints (each with sort-key coord along the axis)
  const topDoors = [];    // {id, x}   y = CORR.tl.y
  const rightDoors = [];  // {id, y}   x = CORR.tr.x
  const bottomDoors = []; // {id, x}   y = CORR.bl.y
  const leftDoors = [];   // {id, y}   x = CORR.tl.x

  // Insert lift + stairs into their side arrays
  leftDoors.push({ id: `${F}__lift`, y: LIFT_POS.y });
  leftDoors.push({ id: `${F}__leftStair`, y: LEFT_STAIR_POS.y });
  rightDoors.push({ id: `${F}__rightStair`, y: RIGHT_STAIR_POS.y });
  if (F === "ground") bottomDoors.push({ id: `${F}__entrance`, x: ENTRANCE_POS.x });

  // For every room: create room node + a door node projected & CLAMPED onto the corridor.
  floor.rooms.forEach((r) => {
    add(r.id, { x: r.x, y: r.y, type: "room", name: r.name, number: r.number, category: r.category, keywords: r.keywords, floor: F });
    let dx, dy;
    if (r.side === "top")         { dx = clamp(r.x, CORR.tl.x, CORR.tr.x); dy = CORR.tl.y; }
    else if (r.side === "bottom") { dx = clamp(r.x, CORR.bl.x, CORR.br.x); dy = CORR.bl.y; }
    else if (r.side === "left")   { dx = CORR.tl.x;                         dy = clamp(r.y, CORR.tl.y, CORR.bl.y); }
    else                          { dx = CORR.tr.x;                         dy = clamp(r.y, CORR.tr.y, CORR.br.y); }
    const doorId = `${F}__door_${r.id}`;
    add(doorId, { x: dx, y: dy, type: "door", floor: F });
    link(r.id, doorId);
    if (r.side === "top")         topDoors.push({ id: doorId, x: dx });
    else if (r.side === "bottom") bottomDoors.push({ id: doorId, x: dx });
    else if (r.side === "left")   leftDoors.push({ id: doorId, y: dy });
    else                          rightDoors.push({ id: doorId, y: dy });
  });

  // Chain the corridor clockwise: TL → topDoors(→x) → TR → rightDoors(↓y) → BR → bottomDoors(←x) → BL → leftDoors(↑y) → TL
  topDoors.sort((a, b) => a.x - b.x);
  rightDoors.sort((a, b) => a.y - b.y);
  bottomDoors.sort((a, b) => b.x - a.x);
  leftDoors.sort((a, b) => b.y - a.y);

  const chain = [
    `${F}__tl`,
    ...topDoors.map((d) => d.id),
    `${F}__tr`,
    ...rightDoors.map((d) => d.id),
    `${F}__br`,
    ...bottomDoors.map((d) => d.id),
    `${F}__bl`,
    ...leftDoors.map((d) => d.id),
    `${F}__tl`,
  ];
  for (let i = 0; i < chain.length - 1; i++) link(chain[i], chain[i + 1]);

  return { nodes, edges };
}

// Cross-floor connections (lifts + staircases connect vertically) — Block 2 only
export function buildGlobalGraph() {
  const graph = { nodes: {}, edges: [] };
  FLOORS.forEach((f) => {
    const g = buildFloorGraph(f);
    Object.assign(graph.nodes, g.nodes);
    graph.edges.push(...g.edges);
  });

  // Block 2 vertical connections
  const FLOOR_CHANGE_COST = 250;
  for (let i = 0; i < FLOORS.length - 1; i++) {
    const a = FLOORS[i].id, b = FLOORS[i + 1].id;
    graph.edges.push({ a: `${a}__lift`, b: `${b}__lift`, w: FLOOR_CHANGE_COST * 0.9 });
    graph.edges.push({ a: `${a}__leftStair`, b: `${b}__leftStair`, w: FLOOR_CHANGE_COST });
    graph.edges.push({ a: `${a}__rightStair`, b: `${b}__rightStair`, w: FLOOR_CHANGE_COST });
  }

  // Add Block 1 nodes + edges + vertical stair connections
  B1_FLOORS.forEach((f) => {
    const g = buildB1FloorGraph(f);
    Object.assign(graph.nodes, g.nodes);
    graph.edges.push(...g.edges);
  });
  for (let i = 0; i < B1_FLOORS.length - 1; i++) {
    const a = B1_FLOORS[i].id, b = B1_FLOORS[i + 1].id;
    graph.edges.push({ a: `${a}__leftStair`,    b: `${b}__leftStair`,    w: FLOOR_CHANGE_COST });
    graph.edges.push({ a: `${a}__centralStair`, b: `${b}__centralStair`, w: FLOOR_CHANGE_COST });
  }

  // Add Block 3 nodes + edges + vertical stair connections (left + right staircase, no lift)
  B3_FLOORS.forEach((f) => {
    const g = buildLinearFloorGraph(f);
    Object.assign(graph.nodes, g.nodes);
    graph.edges.push(...g.edges);
  });
  for (let i = 0; i < B3_FLOORS.length - 1; i++) {
    const a = B3_FLOORS[i].id, b = B3_FLOORS[i + 1].id;
    graph.edges.push({ a: `${a}__leftStair`,  b: `${b}__leftStair`,  w: FLOOR_CHANGE_COST });
    graph.edges.push({ a: `${a}__rightStair`, b: `${b}__rightStair`, w: FLOOR_CHANGE_COST });
  }

  // Add Block 4 nodes + edges + vertical stair connections (single central staircase, no lift)
  B4_FLOORS.forEach((f) => {
    const g = buildLinearFloorGraph(f);
    Object.assign(graph.nodes, g.nodes);
    graph.edges.push(...g.edges);
  });
  for (let i = 0; i < B4_FLOORS.length - 1; i++) {
    const a = B4_FLOORS[i].id, b = B4_FLOORS[i + 1].id;
    graph.edges.push({ a: `${a}__centralStair`, b: `${b}__centralStair`, w: FLOOR_CHANGE_COST });
  }

  // Build adjacency
  const adj = {};
  Object.keys(graph.nodes).forEach((n) => (adj[n] = []));
  graph.edges.forEach(({ a, b, w }) => {
    adj[a].push({ to: b, w });
    adj[b].push({ to: a, w });
  });
  graph.adj = adj;
  return graph;
}

// Search index — flat list of destinations from ALL blocks
export function getSearchableRooms() {
  const items = [];
  FLOORS.forEach((f) => {
    f.rooms.forEach((r) => {
      items.push({
        id: r.id,
        block: "b2",
        blockLabel: "Block 2",
        floor: f.id,
        floorLabel: f.label,
        number: r.number,
        name: r.name,
        category: r.category,
        keywords: r.keywords || [],
        displayText: `${r.number} — ${r.name}`,
      });
    });
    items.push({ id: `${f.id}__lift`, block: "b2", blockLabel: "Block 2", floor: f.id, floorLabel: f.label, number: "—", name: `Lift (${f.label})`, category: "Facility", keywords: ["lift", "elevator"], displayText: `Lift — ${f.label}` });
    items.push({ id: `${f.id}__leftStair`, block: "b2", blockLabel: "Block 2", floor: f.id, floorLabel: f.label, number: "—", name: `Left Staircase (${f.label})`, category: "Facility", keywords: ["stair", "staircase"], displayText: `Left Staircase — ${f.label}` });
    items.push({ id: `${f.id}__rightStair`, block: "b2", blockLabel: "Block 2", floor: f.id, floorLabel: f.label, number: "—", name: `Right Staircase (${f.label})`, category: "Facility", keywords: ["stair", "staircase"], displayText: `Right Staircase — ${f.label}` });
  });
  items.push({ id: "ground__entrance", block: "b2", blockLabel: "Block 2", floor: "ground", floorLabel: "Ground Floor", number: "—", name: "Main Entrance", category: "Facility", keywords: ["entrance", "gate", "door"], displayText: "Block 2 Main Entrance" });

  // Block 1
  B1_FLOORS.forEach((f) => {
    f.rooms.forEach((r) => {
      items.push({
        id: r.id,
        block: "b1",
        blockLabel: "Block 1",
        floor: f.id,
        floorLabel: f.label,
        number: r.number,
        name: r.name,
        category: r.category,
        keywords: r.keywords || [],
        displayText: `${r.number} — ${r.name}`,
      });
    });
    items.push({ id: `${f.id}__leftStair`,    block: "b1", blockLabel: "Block 1", floor: f.id, floorLabel: f.label, number: "—", name: `Left Staircase (${f.label})`,    category: "Facility", keywords: ["stair", "staircase", "left"],    displayText: `Left Staircase — ${f.label}` });
    items.push({ id: `${f.id}__centralStair`, block: "b1", blockLabel: "Block 1", floor: f.id, floorLabel: f.label, number: "—", name: `Central Staircase (${f.label})`, category: "Facility", keywords: ["stair", "staircase", "central", "middle"], displayText: `Central Staircase — ${f.label}` });
  });
  items.push({ id: "b1_ground__entrance", block: "b1", blockLabel: "Block 1", floor: "b1_ground", floorLabel: "Ground Floor", number: "—", name: "Main Entrance", category: "Facility", keywords: ["entrance", "gate", "door", "porch", "lounge"], displayText: "Block 1 Main Entrance" });

  // Block 3
  B3_FLOORS.forEach((f) => {
    f.rooms.forEach((r) => {
      items.push({
        id: r.id,
        block: "b3",
        blockLabel: "Block 3",
        floor: f.id,
        floorLabel: f.label,
        number: r.number,
        name: r.name,
        category: r.category,
        keywords: r.keywords || [],
        displayText: `${r.number} — ${r.name}`,
      });
    });
    items.push({ id: `${f.id}__leftStair`,  block: "b3", blockLabel: "Block 3", floor: f.id, floorLabel: f.label, number: "—", name: `Left Staircase (${f.label})`,  category: "Facility", keywords: ["stair", "staircase", "left"],  displayText: `Left Staircase — ${f.label}` });
    items.push({ id: `${f.id}__rightStair`, block: "b3", blockLabel: "Block 3", floor: f.id, floorLabel: f.label, number: "—", name: `Right Staircase (${f.label})`, category: "Facility", keywords: ["stair", "staircase", "right"], displayText: `Right Staircase — ${f.label}` });
  });
  items.push({ id: "b3_ground__entrance", block: "b3", blockLabel: "Block 3", floor: "b3_ground", floorLabel: "Ground Floor", number: "—", name: "Main Entrance", category: "Facility", keywords: ["entrance", "gate", "door"], displayText: "Block 3 Main Entrance" });

  // Block 4
  B4_FLOORS.forEach((f) => {
    f.rooms.forEach((r) => {
      items.push({
        id: r.id,
        block: "b4",
        blockLabel: "Block 4",
        floor: f.id,
        floorLabel: f.label,
        number: r.number,
        name: r.name,
        category: r.category,
        keywords: r.keywords || [],
        displayText: `${r.number} — ${r.name}`,
      });
    });
    items.push({ id: `${f.id}__centralStair`, block: "b4", blockLabel: "Block 4", floor: f.id, floorLabel: f.label, number: "—", name: `Central Staircase (${f.label})`, category: "Facility", keywords: ["stair", "staircase", "central", "middle"], displayText: `Central Staircase — ${f.label}` });
  });
  items.push({ id: "b4_ground__entrance", block: "b4", blockLabel: "Block 4", floor: "b4_ground", floorLabel: "Ground Floor", number: "—", name: "Main Entrance", category: "Facility", keywords: ["entrance", "gate", "door", "lounge"], displayText: "Block 4 Main Entrance" });

  return items;
}

export const CATEGORIES = [
  { key: "Library", label: "Library", icon: "BookOpen", color: "#8B5CF6" },
  { key: "Laboratory", label: "Laboratories", icon: "FlaskConical", color: "#0EA5E9" },
  { key: "Classroom", label: "Classrooms", icon: "GraduationCap", color: "#2563EB" },
  { key: "Faculty", label: "Faculty", icon: "Users", color: "#059669" },
  { key: "Administration", label: "Administration", icon: "Briefcase", color: "#D97706" },
  { key: "Seminar Hall", label: "Seminar Hall", icon: "Presentation", color: "#DB2777" },
  { key: "Washroom", label: "Washrooms", icon: "Droplet", color: "#0891B2" },
];

// ============================================================================
// BLOCK 1 (Main Block / Block-1A)
// L-shaped building. A vertical LEFT WING corridor joins the main HORIZONTAL
// corridor at the top-left. Every floor has TWO staircases:
//   * Left Staircase  — in the middle of the left wing
//   * Central Staircase — on the main corridor, above the OPEN TERRACE / PORCH
// Ground floor has the main entrance (ENTRANCE LOUNGE + PORCH).
// ============================================================================

import b1GroundImg from "../assets/block1/ground.png";
import b1FirstImg  from "../assets/block1/first.png";
import b1SecondImg from "../assets/block1/second.png";
import b1ThirdImg  from "../assets/block1/third.png";

import b3GroundImg from "../assets/block3/ground.jpeg";
import b3FirstImg  from "../assets/block3/first.jpeg";
import b3SecondImg from "../assets/block3/second.jpeg";
import b3ThirdImg  from "../assets/block3/third.jpeg";

import b4GroundImg from "../assets/block4/ground.jpeg";
import b4FirstImg  from "../assets/block4/first.jpeg";
import b4SecondImg from "../assets/block4/second.jpeg";
import b4ThirdImg  from "../assets/block4/third.jpeg";

// Two coordinate systems — ground floor image is wider than upper floors.
// Upper floors  viewBox 1625 x 968
// Ground floor  viewBox 1925 x 817
export const B1_UP = {
  wingX: 235,      // vertical corridor centreline (left wing)
  mainY: 355,      // horizontal main-corridor centreline
  wingTopY: 130,
  wingBottomY: 800,
  mainRightX: 1490,
  leftStair: { x: 235, y: 495 },
  centralStair: { x: 890, y: 355 },
  vw: 1625, vh: 968,
};
export const B1_GROUND = {
  wingX: 220,
  mainY: 305,
  wingTopY: 90,
  wingBottomY: 770,
  mainRightX: 1875,
  leftStair: { x: 220, y: 510 },
  centralStair: { x: 1150, y: 305 },
  entrance:  { x: 1250, y: 305 },
  vw: 1925, vh: 817,
};

// Room definitions: {id, number, name, category, x, y, side, keywords}
// side: "top" | "bottom" | "wing"

const b1GroundRooms = [
  // Left wing (side="wing")
  { id: "b1_G_WS1",   number: "—",    name: "Workshop 1",         category: "Laboratory",    x: 130, y: 135, side: "wing", keywords: ["workshop"] },
  { id: "b1_G_WS2",   number: "O19",  name: "Workshop 2",         category: "Laboratory",    x: 125, y: 220, side: "wing", keywords: ["workshop"] },
  { id: "b1_G_WS3",   number: "O21",  name: "Workshop 3",         category: "Laboratory",    x: 125, y: 340, side: "wing", keywords: ["workshop"] },
  { id: "b1_G_TF23",  number: "O23",  name: "Ladies Toilet",      category: "Washroom",      x: 65,  y: 430, side: "wing", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b1_G_TM24",  number: "O24",  name: "Gents Toilet",       category: "Washroom",      x: 185, y: 430, side: "wing", keywords: ["gents", "toilet", "washroom"] },
  { id: "b1_G_CG01",  number: "O26",  name: "Classroom G01",      category: "Classroom",     x: 125, y: 605, side: "wing", keywords: ["class"] },
  { id: "b1_G_CG02",  number: "O27",  name: "Classroom G02",      category: "Classroom",     x: 125, y: 715, side: "wing", keywords: ["class"] },
  { id: "b1_G_ELEC",  number: "—",    name: "Electrical Room",    category: "Facility",      x: 305, y: 570, side: "top",  keywords: ["electrical"] },
  // Top of main wing (side="top")
  { id: "b1_G_WS4",   number: "G15A", name: "Workshop 4",         category: "Laboratory",    x: 405, y: 170, side: "top", keywords: ["workshop"] },
  { id: "b1_G_LAB1",  number: "G14",  name: "Lab 1",              category: "Laboratory",    x: 515, y: 170, side: "top", keywords: ["lab"] },
  { id: "b1_G_LAB2",  number: "G13",  name: "Lab 2",              category: "Laboratory",    x: 610, y: 170, side: "top", keywords: ["lab"] },
  { id: "b1_G_TM12",  number: "G12",  name: "Gents Toilet",       category: "Washroom",      x: 705, y: 170, side: "top", keywords: ["gents", "toilet"] },
  { id: "b1_G_EXAM",  number: "G11",  name: "Exam Control Office",category: "Administration",x: 895, y: 170, side: "top", keywords: ["exam", "office", "control"] },
  { id: "b1_G_OFF1",  number: "G9",   name: "Office 1",           category: "Administration",x: 1115,y: 170, side: "top", keywords: ["office"] },
  { id: "b1_G_FR1",   number: "G8",   name: "Faculty Room 1",     category: "Faculty",       x: 1225,y: 170, side: "top", keywords: ["faculty", "staff"] },
  { id: "b1_G_FR2",   number: "G7",   name: "Faculty Room 2",     category: "Faculty",       x: 1305,y: 170, side: "top", keywords: ["faculty", "staff"] },
  { id: "b1_G_OFF2",  number: "G6",   name: "Office 2",           category: "Administration",x: 1405,y: 170, side: "top", keywords: ["office"] },
  { id: "b1_G_AWS",   number: "G5",   name: "Additional Workshop",category: "Laboratory",    x: 1595,y: 170, side: "top", keywords: ["workshop"] },
  { id: "b1_G_WSS",   number: "G5A",  name: "Workshop Store",     category: "Facility",      x: 1830,y: 150, side: "top", keywords: ["store", "workshop"] },
  { id: "b1_G_TF_G4", number: "G4",   name: "Ladies Toilet",      category: "Washroom",      x: 1830,y: 250, side: "top", keywords: ["ladies", "toilet"] },
  // Bottom of main wing (side="bottom")
  { id: "b1_G_WS5",   number: "G15B", name: "Workshop 5",         category: "Laboratory",    x: 335, y: 400, side: "bottom", keywords: ["workshop"] },
  { id: "b1_G_LAB3",  number: "G16",  name: "Lab 3",              category: "Laboratory",    x: 540, y: 400, side: "bottom", keywords: ["lab"] },
  { id: "b1_G_WS6",   number: "G18",  name: "Workshop 6",         category: "Laboratory",    x: 755, y: 400, side: "bottom", keywords: ["workshop"] },
  { id: "b1_G_LOUNGE",number: "—",    name: "Entrance Lounge",    category: "Facility",      x: 1245,y: 425, side: "bottom", keywords: ["lounge", "entrance", "porch"] },
  { id: "b1_G_STAFF", number: "G2",   name: "Staff Room",         category: "Faculty",       x: 1425,y: 400, side: "bottom", keywords: ["staff"] },
  { id: "b1_G_LAB4",  number: "G3",   name: "Lab 4",              category: "Laboratory",    x: 1775,y: 400, side: "bottom", keywords: ["lab"] },
];

const b1FirstRooms = [
  // Left wing
  { id: "b1_F_TF",    number: "17",       name: "Ladies Toilet",  category: "Washroom",  x: 130, y: 160, side: "wing", keywords: ["ladies", "toilet"] },
  { id: "b1_F_C101",  number: "101 (23)", name: "Classroom 101",  category: "Classroom", x: 130, y: 300, side: "wing", keywords: ["class", "101"] },
  { id: "b1_F_LAB101",number: "101 (13/15)",name:"Lab 101",       category: "Laboratory",x: 130, y: 720, side: "wing", keywords: ["lab", "101"] },
  // Top row
  { id: "b1_F_LAB103",number: "103",  name: "Lab 103",             category: "Laboratory",  x: 360, y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_F_STAFF", number: "13",   name: "Staff Room",          category: "Faculty",     x: 510, y: 200, side: "top", keywords: ["staff", "faculty"] },
  { id: "b1_F_TM",    number: "17",   name: "Gents Toilet",        category: "Washroom",    x: 620, y: 200, side: "top", keywords: ["gents", "toilet"] },
  { id: "b1_F_ISR",   number: "1",    name: "Indoor Sports Room",  category: "Facility",    x: 830, y: 200, side: "top", keywords: ["sports", "indoor"] },
  { id: "b1_F_LAB104",number: "104",  name: "Lab 104",             category: "Laboratory",  x: 1065,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_F_LAB105",number: "105",  name: "Lab 105",             category: "Laboratory",  x: 1230,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_F_LAB106",number: "106",  name: "Lab 106",             category: "Laboratory",  x: 1385,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_F_STR",   number: "S1",   name: "Store Room",          category: "Facility",    x: 1555,y: 200, side: "top", keywords: ["store"] },
  // Bottom row
  { id: "b1_F_TUT",   number: "12",   name: "Tutorial Room",       category: "Classroom",   x: 380, y: 495, side: "bottom", keywords: ["tutorial"] },
  { id: "b1_F_C102",  number: "102",  name: "Classroom 102",       category: "Classroom",   x: 540, y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_F_TF_bot",number: "19F",  name: "Ladies Toilet",       category: "Washroom",    x: 655, y: 445, side: "bottom", keywords: ["ladies", "toilet"] },
  { id: "b1_F_TM_bot",number: "19M",  name: "Gents Toilet",        category: "Washroom",    x: 655, y: 545, side: "bottom", keywords: ["gents", "toilet"] },
  { id: "b1_F_C103",  number: "103",  name: "Classroom 103",       category: "Classroom",   x: 795, y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_F_C104",  number: "104",  name: "Classroom 104",       category: "Classroom",   x: 1210,y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_F_LAB102",number: "102",  name: "Lab 102",             category: "Laboratory",  x: 1385,y: 495, side: "bottom", keywords: ["lab"] },
];

const b1SecondRooms = [
  { id: "b1_S_TF",    number: "3F",   name: "Ladies Toilet",       category: "Washroom",    x: 130, y: 160, side: "wing", keywords: ["ladies", "toilet"] },
  { id: "b1_S_RSRCH", number: "21",   name: "Research Lab",        category: "Laboratory",  x: 130, y: 300, side: "wing", keywords: ["research", "lab"] },
  { id: "b1_S_LAB201",number: "201",  name: "Lab 201",             category: "Laboratory",  x: 130, y: 720, side: "wing", keywords: ["lab", "201"] },

  { id: "b1_S_FR1",   number: "12",   name: "Faculty Room 1",      category: "Faculty",     x: 360, y: 200, side: "top", keywords: ["faculty"] },
  { id: "b1_S_FR2",   number: "11",   name: "Faculty Room 2",      category: "Faculty",     x: 510, y: 200, side: "top", keywords: ["faculty"] },
  { id: "b1_S_HOD",   number: "10",   name: "HOD Room",            category: "Administration",x: 620, y: 200, side: "top", keywords: ["hod"] },
  { id: "b1_S_SEM",   number: "9",    name: "Seminar Hall",        category: "Seminar Hall",x: 875, y: 200, side: "top", keywords: ["seminar", "hall"] },
  { id: "b1_S_LAB202",number: "202",  name: "Lab 202",             category: "Laboratory",  x: 1175,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_S_LAB203",number: "203",  name: "Lab 203",             category: "Laboratory",  x: 1385,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_S_WF",    number: "3",    name: "Ladies Washroom",     category: "Washroom",    x: 1560,y: 175, side: "top", keywords: ["ladies", "washroom"] },
  { id: "b1_S_WM",    number: "2",    name: "Gents Washroom",      category: "Washroom",    x: 1560,y: 260, side: "top", keywords: ["gents", "washroom"] },

  { id: "b1_S_TUT",   number: "23",   name: "Tutorial Room",       category: "Classroom",   x: 380, y: 495, side: "bottom", keywords: ["tutorial"] },
  { id: "b1_S_C201",  number: "201",  name: "Classroom 201",       category: "Classroom",   x: 540, y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_S_TF_b",  number: "19F",  name: "Ladies Toilet",       category: "Washroom",    x: 655, y: 445, side: "bottom", keywords: ["ladies", "toilet"] },
  { id: "b1_S_TM_b",  number: "19M",  name: "Gents Toilet",        category: "Washroom",    x: 655, y: 545, side: "bottom", keywords: ["gents", "toilet"] },
  { id: "b1_S_C202",  number: "202",  name: "Classroom 202",       category: "Classroom",   x: 795, y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_S_FR3",   number: "16",   name: "Faculty Room 3",      category: "Faculty",     x: 1200,y: 495, side: "bottom", keywords: ["faculty"] },
  { id: "b1_S_LAB204",number: "204",  name: "Lab 204",             category: "Laboratory",  x: 1385,y: 495, side: "bottom", keywords: ["lab"] },
];

const b1ThirdRooms = [
  { id: "b1_T_TF",    number: "—",    name: "Ladies Toilet",       category: "Washroom",    x: 130, y: 160, side: "wing", keywords: ["ladies", "toilet"] },
  { id: "b1_T_FR4",   number: "31",   name: "Faculty Room 4",      category: "Faculty",     x: 130, y: 320, side: "wing", keywords: ["faculty"] },
  { id: "b1_T_C303",  number: "303",  name: "Classroom 303",       category: "Classroom",   x: 130, y: 640, side: "wing", keywords: ["class"] },
  { id: "b1_T_C304",  number: "304",  name: "Classroom 304",       category: "Classroom",   x: 130, y: 800, side: "wing", keywords: ["class"] },

  { id: "b1_T_LAB301",number: "301",  name: "Lab 301",             category: "Laboratory",  x: 380, y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_T_FR5",   number: "34",   name: "Faculty Room 5",      category: "Faculty",     x: 510, y: 200, side: "top", keywords: ["faculty"] },
  { id: "b1_T_TM",    number: "36",   name: "Gents Toilet",        category: "Washroom",    x: 620, y: 200, side: "top", keywords: ["gents", "toilet"] },
  { id: "b1_T_LAB302",number: "302",  name: "Lab 302",             category: "Laboratory",  x: 745, y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_T_C301",  number: "301",  name: "Classroom 301",       category: "Classroom",   x: 895, y: 200, side: "top", keywords: ["class"] },
  { id: "b1_T_LAB303",number: "303",  name: "Lab 303",             category: "Laboratory",  x: 1055,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_T_C302",  number: "302",  name: "Classroom 302",       category: "Classroom",   x: 1240,y: 200, side: "top", keywords: ["class"] },
  { id: "b1_T_LAB304",number: "304",  name: "Lab 304",             category: "Laboratory",  x: 1400,y: 200, side: "top", keywords: ["lab"] },
  { id: "b1_T_STR",   number: "54",   name: "Store Room",          category: "Facility",    x: 1555,y: 200, side: "top", keywords: ["store"] },

  { id: "b1_T_FR6",   number: "21",   name: "Faculty Room 6",      category: "Faculty",     x: 370, y: 495, side: "bottom", keywords: ["faculty"] },
  { id: "b1_T_C305",  number: "305",  name: "Classroom 305",       category: "Classroom",   x: 530, y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_T_TF_b",  number: "19F",  name: "Ladies Toilet",       category: "Washroom",    x: 655, y: 445, side: "bottom", keywords: ["ladies", "toilet"] },
  { id: "b1_T_TM_b",  number: "19M",  name: "Gents Toilet",        category: "Washroom",    x: 655, y: 545, side: "bottom", keywords: ["gents", "toilet"] },
  { id: "b1_T_C306",  number: "306",  name: "Classroom 306",       category: "Classroom",   x: 795, y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_T_C307",  number: "307",  name: "Classroom 307",       category: "Classroom",   x: 1200,y: 495, side: "bottom", keywords: ["class"] },
  { id: "b1_T_LAB305",number: "305",  name: "Lab 305",             category: "Laboratory",  x: 1385,y: 495, side: "bottom", keywords: ["lab"] },
];

export const B1_FLOORS = [
  { id: "b1_ground", block: "b1", floorNumber: 0, label: "Ground Floor", short: "G", image: b1GroundImg, rooms: b1GroundRooms, geo: B1_GROUND, vw: B1_GROUND.vw, vh: B1_GROUND.vh },
  { id: "b1_first",  block: "b1", floorNumber: 1, label: "First Floor",  short: "1", image: b1FirstImg,  rooms: b1FirstRooms,  geo: B1_UP,     vw: B1_UP.vw,     vh: B1_UP.vh },
  { id: "b1_second", block: "b1", floorNumber: 2, label: "Second Floor", short: "2", image: b1SecondImg, rooms: b1SecondRooms, geo: B1_UP,     vw: B1_UP.vw,     vh: B1_UP.vh },
  { id: "b1_third",  block: "b1", floorNumber: 3, label: "Third Floor",  short: "3", image: b1ThirdImg,  rooms: b1ThirdRooms,  geo: B1_UP,     vw: B1_UP.vw,     vh: B1_UP.vh },
];

// Block 1 L-shaped graph builder.
//  * Left wing corridor is a vertical line at x = geo.wingX.
//  * Main wing corridor is a horizontal line at y = geo.mainY.
//  * They meet at (geo.wingX, geo.mainY) — the "junction".
//  * Left Staircase sits on the left wing corridor.
//  * Central Staircase sits on the main corridor.
//  * Ground floor also has an ENTRANCE node on the main corridor.
export function buildB1FloorGraph(floor) {
  const nodes = {};
  const edges = [];
  const add = (id, n) => (nodes[id] = { id, ...n });
  const link = (a, b) => {
    if (a === b) return;
    const A = nodes[a], B = nodes[b]; if (!A || !B) return;
    edges.push({ a, b, w: Math.hypot(A.x - B.x, A.y - B.y) });
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const F = floor.id;
  const G = floor.geo;

  // Skeleton nodes
  add(`${F}__junction`, { x: G.wingX, y: G.mainY, type: "corridor", floor: F });
  add(`${F}__wingTop`,  { x: G.wingX, y: G.wingTopY, type: "corridor", floor: F });
  add(`${F}__wingBot`,  { x: G.wingX, y: G.wingBottomY, type: "corridor", floor: F });
  add(`${F}__mainEnd`,  { x: G.mainRightX, y: G.mainY, type: "corridor", floor: F });
  add(`${F}__leftStair`,   { ...G.leftStair,    type: "stair", label: "Left Staircase",    floor: F });
  add(`${F}__centralStair`,{ ...G.centralStair, type: "stair", label: "Central Staircase", floor: F });
  if (F === "b1_ground") add(`${F}__entrance`, { ...G.entrance, type: "entrance", label: "Main Entrance", floor: F });

  // Per-side door lists
  const topDoors = [];      // y = mainY   sort by x asc
  const bottomDoors = [];   // y = mainY   sort by x asc (drawn below corridor CL)
  const wingDoors = [];     // x = wingX   sort by y asc

  // Preload wing with left stair
  wingDoors.push({ id: `${F}__leftStair`, y: G.leftStair.y });
  // Preload main with central stair (and entrance on ground)
  topDoors.push({ id: `${F}__centralStair`, x: G.centralStair.x });
  if (F === "b1_ground") topDoors.push({ id: `${F}__entrance`, x: G.entrance.x });

  floor.rooms.forEach((r) => {
    add(r.id, { x: r.x, y: r.y, type: "room", name: r.name, number: r.number, category: r.category, keywords: r.keywords, floor: F });
    let dx, dy, bucket;
    if (r.side === "wing") {
      dx = G.wingX;
      dy = clamp(r.y, G.wingTopY, G.wingBottomY);
      bucket = "wing";
    } else if (r.side === "top") {
      dx = clamp(r.x, G.wingX, G.mainRightX);
      dy = G.mainY;
      bucket = "top";
    } else { // bottom
      dx = clamp(r.x, G.wingX, G.mainRightX);
      dy = G.mainY;
      bucket = "bottom";
    }
    const doorId = `${F}__door_${r.id}`;
    add(doorId, { x: dx, y: dy, type: "door", floor: F });
    link(r.id, doorId);
    if (bucket === "wing")   wingDoors.push({ id: doorId, y: dy });
    else if (bucket === "top") topDoors.push({ id: doorId, x: dx });
    else                       bottomDoors.push({ id: doorId, x: dx });
  });

  // Chain the vertical wing: wingTop → wingDoors sorted asc y → wingBot   (junction is in between)
  wingDoors.push({ id: `${F}__junction`, y: G.mainY });
  wingDoors.sort((a, b) => a.y - b.y);
  const wingChain = [`${F}__wingTop`, ...wingDoors.map((d) => d.id), `${F}__wingBot`];
  for (let i = 0; i < wingChain.length - 1; i++) link(wingChain[i], wingChain[i + 1]);

  // Chain the horizontal main corridor: junction → top+bottom door projections sorted by x → mainEnd
  const allMainDoors = [...topDoors, ...bottomDoors];
  allMainDoors.sort((a, b) => a.x - b.x);
  const mainChain = [`${F}__junction`, ...allMainDoors.map((d) => d.id), `${F}__mainEnd`];
  for (let i = 0; i < mainChain.length - 1; i++) link(mainChain[i], mainChain[i + 1]);

  return { nodes, edges };
}

// ============================================================================
// BLOCK 3
// Single straight 2.43m-wide corridor (no atrium loop) running the full width
// of the building — rooms open into it from the top row AND the bottom row.
// A staircase sits at each end of the corridor (no lift on this block).
// Ground floor top row = 3 Labs; floors 1-3 top row = 6-7 Classrooms plus a
// stacked toilet/staff cluster at the right end of the top row.
// ============================================================================

// Generic "single corridor spine" graph builder — reused by Block 3 (always
// horizontal) and Block 4 (vertical on the ground floor, horizontal above).
// Every room door is projected onto ONE corridor centerline and clamped to
// the corridor's extent; stairs/lift/entrance are inserted as fixed points.
// The resulting chain, sorted along the corridor axis, is the only path
// rooms can reach each other by — so routing never cuts through walls or rooms.
// floor.geo = {
//   orientation: 'h' | 'v',        // 'h': corridor runs along x, rooms clamp on x, share a fixed y
//   axisFrom, axisTo,              // clamp range along the corridor axis
//   cross,                         // fixed cross-axis coordinate (y if 'h', x if 'v')
//   transitNodes: [{ key, label, type, x, y }],  // stairs / lift, explicit fixed positions
//   entrance?: { x, y },           // ground-floor main entrance, explicit fixed position
// }
export function buildLinearFloorGraph(floor) {
  const nodes = {};
  const edges = [];
  const add = (id, n) => (nodes[id] = { id, ...n });
  const link = (a, b) => {
    if (a === b) return;
    const A = nodes[a], B = nodes[b]; if (!A || !B) return;
    edges.push({ a, b, w: Math.hypot(A.x - B.x, A.y - B.y) });
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const F = floor.id;
  const G = floor.geo;
  const horiz = G.orientation === "h";
  const axisOf = (pt) => (horiz ? pt.x : pt.y);

  const doors = []; // {id, pos} — merged, sorted along the corridor axis

  G.transitNodes.forEach((t) => {
    const id = `${F}__${t.key}`;
    add(id, { x: t.x, y: t.y, type: t.type, label: t.label, floor: F });
    doors.push({ id, pos: axisOf(t) });
  });

  if (G.entrance) {
    const id = `${F}__entrance`;
    add(id, { x: G.entrance.x, y: G.entrance.y, type: "entrance", label: "Main Entrance", floor: F });
    doors.push({ id, pos: axisOf(G.entrance) });
  }

  floor.rooms.forEach((r) => {
    add(r.id, { x: r.x, y: r.y, type: "room", name: r.name, number: r.number, category: r.category, keywords: r.keywords, floor: F });
    const clamped = clamp(horiz ? r.x : r.y, G.axisFrom, G.axisTo);
    const doorPoint = horiz ? { x: clamped, y: G.cross } : { x: G.cross, y: clamped };
    const doorId = `${F}__door_${r.id}`;
    add(doorId, { ...doorPoint, type: "door", floor: F });
    link(r.id, doorId);
    doors.push({ id: doorId, pos: clamped });
  });

  doors.sort((a, b) => a.pos - b.pos);
  for (let i = 0; i < doors.length - 1; i++) link(doors[i].id, doors[i + 1].id);

  return { nodes, edges };
}

const B3_LEFT_STAIR  = { key: "leftStair",  label: "Left Staircase",  type: "stair", x: 120,  y: 500 };
const B3_RIGHT_STAIR = { key: "rightStair", label: "Right Staircase", type: "stair", x: 1480, y: 500 };
const B3_ENTRANCE = { x: 795, y: 615 };

const b3GroundRooms = [
  { id: "b3_G01", number: "G01", name: "Lab G01", category: "Laboratory", x: 300, y: 260, side: "top", keywords: ["lab", "g01"] },
  { id: "b3_G02", number: "G02", name: "Lab G02", category: "Laboratory", x: 800, y: 260, side: "top", keywords: ["lab", "g02"] },
  { id: "b3_G03", number: "G03", name: "Lab G03", category: "Laboratory", x: 1300, y: 260, side: "top", keywords: ["lab", "g03"] },
  { id: "b3_G_ELEC",  number: "—", name: "Electrical Room", category: "Facility", x: 180,  y: 655, side: "bottom", keywords: ["electrical"] },
  { id: "b3_G_GT",    number: "—", name: "Gents Toilet",    category: "Washroom", x: 400,  y: 655, side: "bottom", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_G_LT",    number: "—", name: "Ladies Toilet",   category: "Washroom", x: 1195, y: 655, side: "bottom", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_G_STORE", number: "—", name: "Store Room",      category: "Facility", x: 1420, y: 655, side: "bottom", keywords: ["store"] },
];

const b3FirstRooms = [
  { id: "b3_101", number: "101", name: "Classroom 101", category: "Classroom", x: 160,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_102", number: "102", name: "Classroom 102", category: "Classroom", x: 380,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_103", number: "103", name: "Classroom 103", category: "Classroom", x: 600,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_104", number: "104", name: "Classroom 104", category: "Classroom", x: 820,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_105", number: "105", name: "Classroom 105", category: "Classroom", x: 1040, y: 260, side: "top", keywords: ["class"] },
  { id: "b3_106", number: "106", name: "Classroom 106", category: "Classroom", x: 1260, y: 260, side: "top", keywords: ["class"] },
  { id: "b3_1_GT",    number: "—", name: "Gents Toilet",  category: "Washroom", x: 1470, y: 190, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_1_LT",    number: "—", name: "Ladies Toilet", category: "Washroom", x: 1470, y: 300, side: "top", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_1_STAFF", number: "—", name: "Staff Room",    category: "Faculty",  x: 1470, y: 400, side: "top", keywords: ["staff", "faculty"] },
  { id: "b3_1_UTIL",  number: "—", name: "Utility Room",  category: "Facility", x: 180,  y: 655, side: "bottom", keywords: ["utility"] },
  { id: "b3_1_GTB",   number: "—", name: "Gents Toilet",  category: "Washroom", x: 400,  y: 655, side: "bottom", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_1_LTB",   number: "—", name: "Ladies Toilet", category: "Washroom", x: 1195, y: 655, side: "bottom", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_1_STORE", number: "—", name: "Store Room",    category: "Facility", x: 1420, y: 655, side: "bottom", keywords: ["store"] },
];

const b3SecondRooms = [
  { id: "b3_201", number: "201", name: "Classroom 201", category: "Classroom", x: 160,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_202", number: "202", name: "Classroom 202", category: "Classroom", x: 380,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_203", number: "203", name: "Classroom 203", category: "Classroom", x: 600,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_204", number: "204", name: "Classroom 204", category: "Classroom", x: 820,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_205", number: "205", name: "Classroom 205", category: "Classroom", x: 1040, y: 260, side: "top", keywords: ["class"] },
  { id: "b3_206", number: "206", name: "Classroom 206", category: "Classroom", x: 1260, y: 260, side: "top", keywords: ["class"] },
  { id: "b3_2_GT",    number: "—", name: "Gents Toilet",  category: "Washroom", x: 1470, y: 190, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_2_LT",    number: "—", name: "Ladies Toilet", category: "Washroom", x: 1470, y: 300, side: "top", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_2_STAFF", number: "—", name: "Staff Room",    category: "Faculty",  x: 1470, y: 400, side: "top", keywords: ["staff", "faculty"] },
  { id: "b3_2_UTIL",  number: "—", name: "Utility Room",  category: "Facility", x: 180,  y: 655, side: "bottom", keywords: ["utility"] },
  { id: "b3_2_GTB",   number: "—", name: "Gents Toilet",  category: "Washroom", x: 400,  y: 655, side: "bottom", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_2_LTB",   number: "—", name: "Ladies Toilet", category: "Washroom", x: 1195, y: 655, side: "bottom", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_2_STORE", number: "—", name: "Store Room",    category: "Facility", x: 1420, y: 655, side: "bottom", keywords: ["store"] },
];

const b3ThirdRooms = [
  { id: "b3_301", number: "301", name: "Classroom 301", category: "Classroom", x: 144,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_302", number: "302", name: "Classroom 302", category: "Classroom", x: 333,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_303", number: "303", name: "Classroom 303", category: "Classroom", x: 522,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_304", number: "304", name: "Classroom 304", category: "Classroom", x: 710,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_305", number: "305", name: "Classroom 305", category: "Classroom", x: 899,  y: 260, side: "top", keywords: ["class"] },
  { id: "b3_306", number: "306", name: "Classroom 306", category: "Classroom", x: 1088, y: 260, side: "top", keywords: ["class"] },
  { id: "b3_307", number: "307", name: "Classroom 307", category: "Classroom", x: 1276, y: 260, side: "top", keywords: ["class"] },
  { id: "b3_3_GT",     number: "—", name: "Gents Toilet",  category: "Washroom", x: 1470, y: 190, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_3_LT",     number: "—", name: "Ladies Toilet", category: "Washroom", x: 1470, y: 300, side: "top", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_3_COMMON", number: "—", name: "Common Room",   category: "Facility", x: 1470, y: 400, side: "top", keywords: ["common", "room"] },
  { id: "b3_3_UTIL",  number: "—", name: "Utility Room",  category: "Facility", x: 180,  y: 655, side: "bottom", keywords: ["utility"] },
  { id: "b3_3_GTB",   number: "—", name: "Gents Toilet",  category: "Washroom", x: 400,  y: 655, side: "bottom", keywords: ["gents", "toilet", "washroom"] },
  { id: "b3_3_LTB",   number: "—", name: "Ladies Toilet", category: "Washroom", x: 1195, y: 655, side: "bottom", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b3_3_STORE", number: "—", name: "Store Room",    category: "Facility", x: 1420, y: 655, side: "bottom", keywords: ["store"] },
];

export const B3_FLOORS = [
  { id: "b3_ground", block: "b3", floorNumber: 0, label: "Ground Floor", short: "G", image: b3GroundImg, rooms: b3GroundRooms, vw: 1600, vh: 865,
    geo: { orientation: "h", axisFrom: 205, axisTo: 1400, cross: 500, transitNodes: [B3_LEFT_STAIR, B3_RIGHT_STAIR], entrance: B3_ENTRANCE } },
  { id: "b3_first", block: "b3", floorNumber: 1, label: "First Floor", short: "1", image: b3FirstImg, rooms: b3FirstRooms, vw: 1600, vh: 868,
    geo: { orientation: "h", axisFrom: 205, axisTo: 1370, cross: 500, transitNodes: [B3_LEFT_STAIR, B3_RIGHT_STAIR] } },
  { id: "b3_second", block: "b3", floorNumber: 2, label: "Second Floor", short: "2", image: b3SecondImg, rooms: b3SecondRooms, vw: 1600, vh: 879,
    geo: { orientation: "h", axisFrom: 205, axisTo: 1370, cross: 500, transitNodes: [B3_LEFT_STAIR, B3_RIGHT_STAIR] } },
  { id: "b3_third", block: "b3", floorNumber: 3, label: "Third Floor", short: "3", image: b3ThirdImg, rooms: b3ThirdRooms, vw: 1600, vh: 889,
    geo: { orientation: "h", axisFrom: 205, axisTo: 1370, cross: 500, transitNodes: [B3_LEFT_STAIR, B3_RIGHT_STAIR] } },
];

// ============================================================================
// BLOCK 4
// Ground floor: a vertical lounge/corridor spine (stairs at the top, main
// entrance at the bottom) with the Sports Room on its left and Lab G01 /
// ATM / Stationery on its right.
// Floors 1-3: a horizontal corridor identical in shape to Block 3, but with
// TWO labs (instead of 3) over the top row plus a single central staircase
// (instead of two end staircases) — matches the floor plan exactly.
// No lift on this block.
// ============================================================================

const B4_GROUND_STAIR = { key: "centralStair", label: "Central Staircase", type: "stair", x: 785, y: 250 };
const B4_GROUND_ENTRANCE = { x: 785, y: 830 };
const B4_UP_STAIR = { key: "centralStair", label: "Central Staircase", type: "stair", x: 795, y: 490 };

const b4GroundRooms = [
  { id: "b4_G_SPORTS", number: "—", name: "Sports Room",  category: "Facility",    x: 345,  y: 425, side: "left",  keywords: ["sports"] },
  { id: "b4_G_ELEC",   number: "—", name: "Electrical Room", category: "Facility", x: 180,  y: 770, side: "left",  keywords: ["electrical"] },
  { id: "b4_G_GT",     number: "—", name: "Gents Toilet",  category: "Washroom",   x: 400,  y: 770, side: "left",  keywords: ["gents", "toilet", "washroom"] },
  { id: "b4_G_LAB",    number: "G01", name: "Lab G01",     category: "Laboratory", x: 1090, y: 425, side: "right", keywords: ["lab", "g01"] },
  { id: "b4_G_LT",     number: "—", name: "Ladies Toilet", category: "Washroom",   x: 985,  y: 770, side: "right", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b4_G_STORE",  number: "—", name: "Store Room",    category: "Facility",   x: 1160, y: 770, side: "right", keywords: ["store"] },
  { id: "b4_G_ATM",    number: "—", name: "ATM",           category: "Facility",   x: 1325, y: 500, side: "right", keywords: ["atm", "cash"] },
  { id: "b4_G_STAT",   number: "—", name: "Stationery",    category: "Facility",   x: 1465, y: 500, side: "right", keywords: ["stationery", "shop"] },
];

const b4FirstRooms = [
  { id: "b4_1_GT",    number: "—", name: "Gents Toilet",  category: "Washroom",   x: 130,  y: 235, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "b4_1_LT",    number: "—", name: "Ladies Toilet", category: "Washroom",   x: 130,  y: 342, side: "top", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b4_1_STAFF", number: "—", name: "Staff Room",    category: "Faculty",    x: 130,  y: 467, side: "top", keywords: ["staff", "faculty"] },
  { id: "b4_1_LAB101", number: "101", name: "Lab 101", category: "Laboratory", x: 455,  y: 260, side: "top", keywords: ["lab", "101"] },
  { id: "b4_1_LAB102", number: "102", name: "Lab 102", category: "Laboratory", x: 1134, y: 260, side: "top", keywords: ["lab", "102"] },
  { id: "b4_1_UTIL",  number: "—", name: "Utility Room", category: "Facility", x: 1470, y: 485, side: "top", keywords: ["utility"] },
  { id: "b4_1_STORE", number: "—", name: "Store Room",   category: "Facility", x: 1470, y: 650, side: "bottom", keywords: ["store"] },
  { id: "b4_1_C101", number: "101", name: "Classroom 101", category: "Classroom", x: 143,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_1_C102", number: "102", name: "Classroom 102", category: "Classroom", x: 369,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_1_C103", number: "103", name: "Classroom 103", category: "Classroom", x: 594,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_1_C104", number: "104", name: "Classroom 104", category: "Classroom", x: 820,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_1_C105", number: "105", name: "Classroom 105", category: "Classroom", x: 1046, y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_1_C106", number: "106", name: "Classroom 106", category: "Classroom", x: 1272, y: 670, side: "bottom", keywords: ["class"] },
];

const b4SecondRooms = [
  { id: "b4_2_GT",    number: "—", name: "Gents Toilet",  category: "Washroom",   x: 130,  y: 235, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "b4_2_LT",    number: "—", name: "Ladies Toilet", category: "Washroom",   x: 130,  y: 342, side: "top", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b4_2_STAFF", number: "—", name: "Staff Room",    category: "Faculty",    x: 130,  y: 467, side: "top", keywords: ["staff", "faculty"] },
  { id: "b4_2_LAB201", number: "201", name: "Lab 201", category: "Laboratory", x: 455,  y: 260, side: "top", keywords: ["lab", "201"] },
  { id: "b4_2_LAB202", number: "202", name: "Lab 202", category: "Laboratory", x: 1134, y: 260, side: "top", keywords: ["lab", "202"] },
  { id: "b4_2_UTIL",  number: "—", name: "Utility Room", category: "Facility", x: 1470, y: 485, side: "top", keywords: ["utility"] },
  { id: "b4_2_STORE", number: "—", name: "Store Room",   category: "Facility", x: 1470, y: 650, side: "bottom", keywords: ["store"] },
  { id: "b4_2_C201", number: "201", name: "Classroom 201", category: "Classroom", x: 143,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_2_C202", number: "202", name: "Classroom 202", category: "Classroom", x: 369,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_2_C203", number: "203", name: "Classroom 203", category: "Classroom", x: 594,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_2_C204", number: "204", name: "Classroom 204", category: "Classroom", x: 820,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_2_C205", number: "205", name: "Classroom 205", category: "Classroom", x: 1046, y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_2_C206", number: "206", name: "Classroom 206", category: "Classroom", x: 1272, y: 670, side: "bottom", keywords: ["class"] },
];

const b4ThirdRooms = [
  { id: "b4_3_GT",    number: "—", name: "Gents Toilet",  category: "Washroom",   x: 130,  y: 235, side: "top", keywords: ["gents", "toilet", "washroom"] },
  { id: "b4_3_LT",    number: "—", name: "Ladies Toilet", category: "Washroom",   x: 130,  y: 342, side: "top", keywords: ["ladies", "toilet", "washroom"] },
  { id: "b4_3_STAFF", number: "—", name: "Staff Room",    category: "Faculty",    x: 130,  y: 467, side: "top", keywords: ["staff", "faculty"] },
  { id: "b4_3_LAB301", number: "301", name: "Lab 301", category: "Laboratory", x: 455,  y: 260, side: "top", keywords: ["lab", "301"] },
  { id: "b4_3_LAB302", number: "302", name: "Lab 302", category: "Laboratory", x: 1134, y: 260, side: "top", keywords: ["lab", "302"] },
  { id: "b4_3_UTIL",  number: "—", name: "Utility Room", category: "Facility", x: 1470, y: 485, side: "top", keywords: ["utility"] },
  { id: "b4_3_STORE", number: "—", name: "Store Room",   category: "Facility", x: 1470, y: 650, side: "bottom", keywords: ["store"] },
  { id: "b4_3_C301", number: "301", name: "Classroom 301", category: "Classroom", x: 143,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_3_C302", number: "302", name: "Classroom 302", category: "Classroom", x: 369,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_3_C303", number: "303", name: "Classroom 303", category: "Classroom", x: 594,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_3_C304", number: "304", name: "Classroom 304", category: "Classroom", x: 820,  y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_3_C305", number: "305", name: "Classroom 305", category: "Classroom", x: 1046, y: 670, side: "bottom", keywords: ["class"] },
  { id: "b4_3_C306", number: "306", name: "Classroom 306", category: "Classroom", x: 1272, y: 670, side: "bottom", keywords: ["class"] },
];

export const B4_FLOORS = [
  { id: "b4_ground", block: "b4", floorNumber: 0, label: "Ground Floor", short: "G", image: b4GroundImg, rooms: b4GroundRooms, vw: 1586, vh: 992,
    geo: { orientation: "v", axisFrom: 250, axisTo: 800, cross: 785, transitNodes: [B4_GROUND_STAIR], entrance: B4_GROUND_ENTRANCE } },
  { id: "b4_first", block: "b4", floorNumber: 1, label: "First Floor", short: "1", image: b4FirstImg, rooms: b4FirstRooms, vw: 1586, vh: 992,
    geo: { orientation: "h", axisFrom: 230, axisTo: 1358, cross: 490, transitNodes: [B4_UP_STAIR] } },
  { id: "b4_second", block: "b4", floorNumber: 2, label: "Second Floor", short: "2", image: b4SecondImg, rooms: b4SecondRooms, vw: 1569, vh: 1003,
    geo: { orientation: "h", axisFrom: 230, axisTo: 1358, cross: 490, transitNodes: [B4_UP_STAIR] } },
  { id: "b4_third", block: "b4", floorNumber: 3, label: "Third Floor", short: "3", image: b4ThirdImg, rooms: b4ThirdRooms, vw: 1600, vh: 973,
    geo: { orientation: "h", axisFrom: 230, axisTo: 1358, cross: 490, transitNodes: [B4_UP_STAIR] } },
];

// Block registry (used by the UI)
export const BLOCKS = [
  { id: "b1", label: "Block 1", subtitle: "Main Block",      floors: B1_FLOORS, entryFloor: "b1_ground", entryNodeId: "b1_ground__entrance" },
  { id: "b2", label: "Block 2", subtitle: "Original demo",   floors: FLOORS,    entryFloor: "ground",    entryNodeId: "ground__entrance" },
  { id: "b3", label: "Block 3", subtitle: "Labs & Classrooms", floors: B3_FLOORS, entryFloor: "b3_ground", entryNodeId: "b3_ground__entrance" },
  { id: "b4", label: "Block 4", subtitle: "Sports & Labs",     floors: B4_FLOORS, entryFloor: "b4_ground", entryNodeId: "b4_ground__entrance" },
];

export function findBlock(blockId) { return BLOCKS.find((b) => b.id === blockId); }
export function floorsOfBlock(blockId) { return findBlock(blockId)?.floors || []; }

// ---------- Shared multi-block lookups ----------
// Single source of truth for "which block/floor-number does this floor id
// belong to" — consumed by pathfinding.js, FloorMap.jsx and Navigator.jsx so
// none of them need to hardcode a growing list of block prefixes.
export const FLOOR_ORDER = BLOCKS.flatMap((b) => b.floors.map((f) => f.id));

export function floorBlockOf(floorId) {
  for (const b of BLOCKS) {
    if (b.floors.some((f) => f.id === floorId)) return b.id;
  }
  return null;
}

export function floorOrdinal(floorId) {
  for (const b of BLOCKS) {
    const f = b.floors.find((fl) => fl.id === floorId);
    if (f) return f.floorNumber;
  }
  return -1;
}

export function floorFullLabel(floorId) {
  for (const b of BLOCKS) {
    const f = b.floors.find((fl) => fl.id === floorId);
    if (f) return b.id === "b2" ? f.label : `${b.label} · ${f.label}`;
  }
  return floorId;
}

