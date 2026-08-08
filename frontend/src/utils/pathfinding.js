// A* Shortest-path search on the multi-floor graph.
// Heuristic: euclidean distance in-plane; floor difference adds a fixed cost.

import { FLOOR_ORDER, floorOrdinal, floorFullLabel } from "@/data/floorsData";

const floorIdx = (id) => FLOOR_ORDER.indexOf(id);
const orderIn = (f) => floorOrdinal(f);

function heuristic(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const df = Math.abs(floorIdx(a.floor || "") - floorIdx(b.floor || "")) * 200;
  return Math.hypot(dx, dy) + df;
}

// Basic min-heap by fScore
class MinHeap {
  constructor() { this.arr = []; }
  push(item) {
    this.arr.push(item);
    let i = this.arr.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.arr[p].f <= this.arr[i].f) break;
      [this.arr[p], this.arr[i]] = [this.arr[i], this.arr[p]];
      i = p;
    }
  }
  pop() {
    const top = this.arr[0];
    const end = this.arr.pop();
    if (this.arr.length) {
      this.arr[0] = end;
      let i = 0;
      const n = this.arr.length;
      while (true) {
        const l = 2 * i + 1, r = 2 * i + 2;
        let m = i;
        if (l < n && this.arr[l].f < this.arr[m].f) m = l;
        if (r < n && this.arr[r].f < this.arr[m].f) m = r;
        if (m === i) break;
        [this.arr[m], this.arr[i]] = [this.arr[i], this.arr[m]];
        i = m;
      }
    }
    return top;
  }
  get size() { return this.arr.length; }
}

// Determine the floor an internal node lives on (from its id prefix or explicit .floor)
function nodeFloor(node, id) {
  if (node.floor) return node.floor;
  const [prefix] = id.split("__");
  return FLOOR_ORDER.includes(prefix) ? prefix : null;
}

export function findPath(graph, startId, goalId) {
  const { nodes, adj } = graph;
  if (!nodes[startId] || !nodes[goalId]) return null;

  const goal = nodes[goalId];
  goal.floor = nodeFloor(goal, goalId);

  const open = new MinHeap();
  const gScore = { [startId]: 0 };
  const cameFrom = {};

  open.push({ id: startId, f: heuristic({ ...nodes[startId], floor: nodeFloor(nodes[startId], startId) }, goal) });

  while (open.size) {
    const { id } = open.pop();
    if (id === goalId) {
      // reconstruct
      const path = [id];
      let cur = id;
      while (cameFrom[cur]) {
        cur = cameFrom[cur];
        path.unshift(cur);
      }
      return path;
    }
    const neigh = adj[id] || [];
    for (const { to, w } of neigh) {
      const tentative = gScore[id] + w;
      if (gScore[to] === undefined || tentative < gScore[to]) {
        gScore[to] = tentative;
        cameFrom[to] = id;
        const nb = { ...nodes[to], floor: nodeFloor(nodes[to], to) };
        open.push({ id: to, f: tentative + heuristic(nb, goal) });
      }
    }
  }
  return null;
}

// Split the path into per-floor segments (ordered) for animation
export function splitByFloor(graph, path) {
  if (!path) return [];
  const segs = [];
  let cur = null;
  path.forEach((id) => {
    const [prefix] = id.split("__");
    const floor = FLOOR_ORDER.includes(prefix) ? prefix : (graph.nodes[id].floor || null);
    if (!floor) return;
    if (!cur || cur.floor !== floor) {
      cur = { floor, ids: [id] };
      segs.push(cur);
    } else {
      cur.ids.push(id);
    }
  });
  return segs;
}

// Human-readable directions
export function generateInstructions(graph, path) {
  if (!path || path.length < 2) return [];
  const nodesArr = path.map((id) => {
    const [prefix] = id.split("__");
    const floor = FLOOR_ORDER.includes(prefix) ? prefix : graph.nodes[id].floor;
    return { id, ...graph.nodes[id], floor };
  });
  const floorLabel = (f) => floorFullLabel(f);
  const kindOf = (n) => n.type === "lift" ? "Lift"
    : n.id?.endsWith("__leftStair") ? "Left Staircase"
    : n.id?.endsWith("__rightStair") ? "Right Staircase"
    : n.id?.endsWith("__centralStair") ? "Central Staircase"
    : null;

  const instr = [];
  instr.push({ icon: "play", text: `Start at ${nodesArr[0].name || nodesArr[0].label || "current location"}, ${floorLabel(nodesArr[0].floor)}.`, floor: nodesArr[0].floor });

  let announcedProceed = false;
  for (let i = 1; i < nodesArr.length - 1; i++) {
    const prev = nodesArr[i - 1], curr = nodesArr[i], next = nodesArr[i + 1];
    const kind = kindOf(curr);

    if (kind && curr.floor === prev.floor && !announcedProceed) {
      instr.push({ icon: "arrow", text: `Proceed to the ${kind}.`, floor: curr.floor });
      announcedProceed = true;
    }

    if (prev.floor !== curr.floor) {
      const kName = kindOf(curr) || kindOf(prev) || "Staircase";
      const dir = orderIn(curr.floor) > orderIn(prev.floor) ? "up" : "down";
      instr.push({ icon: dir === "up" ? "up" : "down", text: `Take the ${kName} ${dir} to ${floorLabel(curr.floor)}.`, floor: curr.floor });
      continue;
    }

    if (curr.type === "stair" || curr.type === "lift") continue;

    const v1x = curr.x - prev.x, v1y = curr.y - prev.y;
    const v2x = next.x - curr.x, v2y = next.y - curr.y;
    if ((v1x === 0 && v1y === 0) || (v2x === 0 && v2y === 0)) continue;
    const cross = v1x * v2y - v1y * v2x;
    const dot = v1x * v2x + v1y * v2y;
    const angle = Math.atan2(cross, dot) * (180 / Math.PI);
    if (Math.abs(angle) > 40) {
      instr.push({ icon: angle > 0 ? "right" : "left", text: angle > 0 ? "Turn right and continue along the corridor." : "Turn left and continue along the corridor.", floor: curr.floor });
    }
  }

  const dest = nodesArr[nodesArr.length - 1];
  instr.push({ icon: "flag", text: `Arrive at ${dest.name || dest.label}, ${floorLabel(dest.floor)}.`, floor: dest.floor });
  return instr;
}

// Physical distance approximation.  Floor plans use viewBox 1500x1000 to represent a ~40m x 27m footprint.
// So 1 svg-unit ≈ 40/1500 ≈ 0.027 m.  Add 4m per floor change (staircase length).
const UNIT_M = 0.03;
export function computeDistance(graph, path) {
  if (!path || path.length < 2) return 0;
  let d = 0;
  for (let i = 1; i < path.length; i++) {
    const a = graph.nodes[path[i - 1]];
    const b = graph.nodes[path[i]];
    const fa = path[i - 1].split("__")[0];
    const fb = path[i].split("__")[0];
    if (fa !== fb && FLOOR_ORDER.includes(fa) && FLOOR_ORDER.includes(fb)) {
      d += 4; // vertical staircase
    } else {
      d += Math.hypot(a.x - b.x, a.y - b.y) * UNIT_M;
    }
  }
  return d;
}

export function estimateWalkTime(distanceMeters) {
  // Average indoor walk 1.2 m/s
  return Math.max(0.5, distanceMeters / 1.2 / 60);
}
