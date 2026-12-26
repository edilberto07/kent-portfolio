import { CELL, isPlace, type PlaceId, START, VILLAGE } from "@/data/village";
import { COLS } from "./villageArt";

export type Spot = { x: number; y: number };

const letterAt = (c: number, r: number) => VILLAGE[r]?.[c] ?? "#";
export const isBlocked = (c: number, r: number) => "#~H".includes(letterAt(c, r));
export const centerOf = (c: number, r: number): Spot => ({
  x: (c + 0.5) * CELL,
  y: (r + 0.5) * CELL,
});

export function placeAt(spot: Spot): PlaceId | null {
  const letter = letterAt(Math.floor(spot.x / CELL), Math.floor(spot.y / CELL));
  return isPlace(letter) ? letter : null;
}

export const doors = VILLAGE.flatMap((row, r) =>
  [...row].flatMap((letter, c) => (isPlace(letter) ? [{ id: letter, c, r, ...centerOf(c, r) }] : [])),
);

// Feet are a small box, so the cat can stand close to walls.
export function canStand(x: number, y: number) {
  return [-9, 9].every((dx) =>
    [-8, 3].every((dy) => !isBlocked(Math.floor((x + dx) / CELL), Math.floor((y + dy) / CELL))),
  );
}

const keyOf = (spot: Spot) => Math.floor(spot.y / CELL) * COLS + Math.floor(spot.x / CELL);
const middleOf = (key: number) => centerOf(key % COLS, Math.floor(key / COLS));

// Breadth-first search over open squares. Gives, for every reached square, the one before it.
function explore(start: number, goal?: number) {
  const cameFrom = new Map([[start, start]]);
  for (const key of cameFrom.keys()) {
    if (key === goal) break;
    const c = key % COLS;
    const r = Math.floor(key / COLS);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = (r + dr) * COLS + c + dc;
      if (cameFrom.has(next) || isBlocked(c + dc, r + dr)) continue;
      // Do not cut through another door on the way.
      if (goal !== undefined && next !== goal && isPlace(letterAt(c + dc, r + dr))) continue;
      cameFrom.set(next, key);
    }
  }
  return cameFrom;
}

const reachable = [...explore(keyOf(START)).keys()].map((key) => ({ key, ...middleOf(key) }));

// Where a tap leads: a building means its door, anything else the nearest open square.
function squareFor(tap: Spot) {
  const onBuilding = letterAt(Math.floor(tap.x / CELL), Math.floor(tap.y / CELL)) === "H";
  const choices = onBuilding ? doors.map((door) => ({ key: keyOf(door), x: door.x, y: door.y })) : reachable;
  const distance = (spot: Spot) => Math.hypot(spot.x - tap.x, spot.y - tap.y);
  return choices.reduce((a, b) => (distance(a) <= distance(b) ? a : b)).key;
}

function clearLine(from: Spot, to: Spot) {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 6);
  for (let i = 1; i < steps; i++) {
    const x = from.x + ((to.x - from.x) * i) / steps;
    const y = from.y + ((to.y - from.y) * i) / steps;
    if (!canStand(x, y)) return false;
    const door = placeAt({ x, y });
    if (door && door !== placeAt(to) && door !== placeAt(from)) return false;
  }
  return true;
}

export function findPath(from: Spot, tap: Spot): Spot[] {
  const start = keyOf(from);
  const goal = squareFor(tap);
  const cameFrom = explore(start, goal);
  if (!cameFrom.has(goal)) return [];
  const squares: Spot[] = [];
  for (let key = goal; key !== start; key = cameFrom.get(key)!) squares.unshift(middleOf(key));

  // Walk straight wherever nothing is in the way, instead of square by square.
  const path: Spot[] = [];
  let at = from;
  while (squares.length) {
    let far = squares.length - 1;
    while (far > 0 && !clearLine(at, squares[far])) far--;
    at = squares[far];
    path.push(at);
    squares.splice(0, far + 1);
  }
  return path;
}
