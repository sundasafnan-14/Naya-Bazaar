/**
 * STORE LAYOUT
 * World units are metres. The facade of the building lies on the plane z = 0.
 *   +z  = outside (plaza, parking lot)       -z = inside the supermarket
 *   x   = left (-) / right (+) when facing the store from outside
 *   yaw 0 => the camera looks toward -z (i.e. at the store).
 *
 * This single file feeds the 3D scene, collision system, section detection and
 * the mini-map so they can never drift out of sync.
 */
import { PRODUCTS_BY_CATEGORY, PRODUCT_MAP } from './products';

export const STORE = {
  halfW: 25, // outer half width  (walls centred on x = ±25, 0.6 thick)
  depth: 42, // back wall centre at z = -42
  wallT: 0.6,
  wallH: 10.4,
  ceilH: 5.6,
  glassTop: 5.2,
  doorHalf: 3, // sliding door opening is 6 m wide
  innerHalfW: 24.7,
  innerBack: -41.7,
};

export const SPAWN = { x: 0, z: 14, yaw: 0 };
export const OUTDOOR_BOUNDS = { minX: -40, maxX: 40, maxZ: 40 };
export const SHELF_LEVELS = [0.3, 0.9, 1.5, 2.1];

/* ----------------------------------------------------------------------- */
/* Seeded RNG so the store is identical on every load                       */
/* ----------------------------------------------------------------------- */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ----------------------------------------------------------------------- */
/* Shelf units ("gondolas"), wall units and fridges                         */
/* rot: unit rotation about Y.  Local +z is the "front" face of the unit.    */
/* sides: which faces carry products (+1 front, -1 back)                    */
/* ----------------------------------------------------------------------- */
const HP = Math.PI / 2;
export const SHELF_UNITS = [
  { id: 'snacks-a', kind: 'gondola', category: 'snacks', cx: -12, cz: -19, len: 16, depth: 1.1, rot: 0, sides: [1, -1] },
  { id: 'drinks-a', kind: 'gondola', category: 'drinks', cx: 12, cz: -19, len: 16, depth: 1.1, rot: 0, sides: [1, -1] },
  { id: 'house-a', kind: 'gondola', category: 'household', cx: -12, cz: -26, len: 16, depth: 1.1, rot: 0, sides: [1, -1] },
  { id: 'care-a', kind: 'gondola', category: 'care', cx: 12, cz: -26, len: 16, depth: 1.1, rot: 0, sides: [1, -1] },
  { id: 'house-wall', kind: 'wall', category: 'household', cx: -24.375, cz: -28, len: 22, depth: 0.65, rot: HP, sides: [1] },
  { id: 'care-wall', kind: 'wall', category: 'care', cx: 24.375, cz: -28, len: 22, depth: 0.65, rot: -HP, sides: [1] },
  { id: 'dairy-fridge', kind: 'fridge', category: 'dairy', cx: -12, cz: -41.0, len: 16, depth: 1.4, rot: 0, sides: [1], cold: '#bfe3ff' },
  { id: 'frozen-fridge', kind: 'fridge', category: 'frozen', cx: 12, cz: -41.0, len: 16, depth: 1.4, rot: 0, sides: [1], cold: '#a5d8ff' },
];

/** Display islands (produce + bakery): table with three crates each */
export const ISLANDS = [
  { id: 'produce-a', cx: -15, cz: -6.5, products: ['apple', 'banana', 'tomato'], style: 'produce' },
  { id: 'produce-b', cx: -15, cz: -10.5, products: ['broccoli', 'carrot', 'orange'], style: 'produce' },
  { id: 'bakery-a', cx: 15, cz: -6.5, products: ['sourdough', 'baguette', 'croissant'], style: 'bakery' },
  { id: 'bakery-b', cx: 15, cz: -10.5, products: ['donut', 'muffin', 'cake'], style: 'bakery' },
];
export const ISLAND_SIZE = { w: 7.6, d: 1.9, tableH: 0.75, crateW: 2.4, crateD: 1.6, crateH: 0.32 };

export const CHECKOUTS = [
  { id: 'checkout-l', cx: -6, cz: -33, w: 4, d: 1.2 },
  { id: 'checkout-r', cx: 6, cz: -33, w: 4, d: 1.2 },
];

export const PLANTS = [
  [-5.2, -2.0], [5.2, -2.0], [-23.2, -2.4], [23.2, -2.4], [-23.2, -15.6], [23.2, -15.6], [-2.8, -40.2], [2.8, -40.2],
];

/** Shopping carts parked inside, next to the entrance */
export const INDOOR_CART_BAYS = [{ x: -9.5, z: -1.7, n: 5 }, { x: 9.5, z: -1.7, n: 5 }];

/** Hanging section signs */
export const SIGNS = [
  { cat: 'produce', x: -15, z: -8.5, y: 3.7, ry: 0 },
  { cat: 'bakery', x: 15, z: -8.5, y: 3.7, ry: 0 },
  { cat: 'snacks', x: -12, z: -19, y: 3.9, ry: 0 },
  { cat: 'drinks', x: 12, z: -19, y: 3.9, ry: 0 },
  { cat: 'household', x: -12, z: -26, y: 3.9, ry: 0 },
  { cat: 'care', x: 12, z: -26, y: 3.9, ry: 0 },
  { cat: 'dairy', x: -12, z: -39.4, y: 3.6, ry: 0, wall: true },
  { cat: 'frozen', x: 12, z: -39.4, y: 3.6, ry: 0, wall: true },
  { cat: 'checkout', x: 0, z: -33, y: 3.9, ry: 0 },
];

/** Interior point lights (kept few for performance) */
export const INTERIOR_LIGHTS = [
  [0, 4.7, -8], [0, 4.7, -22], [0, 4.7, -36], [-14, 4.7, -14], [14, 4.7, -14], [0, 4.7, -29],
];

/* ----------------------------------------------------------------------- */
/* Colliders (axis-aligned boxes, XZ plane)                                 */
/* ----------------------------------------------------------------------- */
const box = (x0, x1, z0, z1, tag = 'solid') => ({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), tag });
const cbox = (cx, cz, w, d, tag) => box(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, tag);

export function unitBounds(u) {
  const rotated = Math.abs(Math.sin(u.rot)) > 0.5;
  const w = rotated ? u.depth : u.len;
  const d = rotated ? u.len : u.depth;
  return { cx: u.cx, cz: u.cz, w, d };
}

// Outdoor props (shared with the scene so both agree)
export const BOLLARDS = [-20.2, -15.8, -11.4, -7, 7, 11.4, 15.8, 20.2].map((x) => [x, 3.4]);
export const PLANTERS = [
  { cx: -21, cz: 1.7, w: 7, d: 1.6 },
  { cx: 21, cz: 1.7, w: 7, d: 1.6 },
];
export const CART_CORRAL = { cx: -13, cz: 5.2, w: 9.5, d: 1.6, n: 9 };
export const LAMPS = [[-11, 9], [11, 9], [-30, 20], [30, 20], [-11, 31], [11, 31]];
export const TREES = [
  [-33, 6, 1.0], [33, 6, 1.1], [-36, 14, 1.2], [36, 14, 1.0], [-34, 24, 1.15], [34, 24, 1.1],
  [-36, 34, 1.0], [36, 34, 1.2], [-27, 12, 0.9], [27, 12, 0.95], [-20, 38, 1.1], [20, 38, 1.0],
  [0, 38, 1.2], [-6, 19, 0.7], [6, 19, 0.7],
];
export const CARS = [
  { x: -18, z: 25, ry: 0, color: '#b91c1c' }, { x: -10.5, z: 25, ry: 0, color: '#1e3a8a' },
  { x: 3, z: 25, ry: 0, color: '#e5e7eb' }, { x: 17, z: 25, ry: 0, color: '#0f172a' },
  { x: 24.5, z: 25, ry: 0, color: '#facc15' }, { x: -24.5, z: 31, ry: Math.PI, color: '#14532d' },
  { x: -3, z: 31, ry: Math.PI, color: '#6b7280' }, { x: 10, z: 31, ry: Math.PI, color: '#9a3412' },
];
export const BIN = { x: 22.5, z: 4.5 };

export function buildColliders() {
  const c = [];
  const S = STORE;
  // building shell
  c.push(box(-S.halfW - 0.3, -S.doorHalf, -0.3, 0.3, 'facade'));
  c.push(box(S.doorHalf, S.halfW + 0.3, -0.3, 0.3, 'facade'));
  c.push(box(-S.halfW - 0.3, -S.halfW + 0.3, -S.depth - 0.3, 0.3, 'wall'));
  c.push(box(S.halfW - 0.3, S.halfW + 0.3, -S.depth - 0.3, 0.3, 'wall'));
  c.push(box(-S.halfW - 0.3, S.halfW + 0.3, -S.depth - 0.3, -S.depth + 0.3, 'wall'));
  // invisible walls beside the building so the player stays on the plaza
  c.push(box(-60, -S.halfW - 0.3, -60, 0.5, 'bound'));
  c.push(box(S.halfW + 0.3, 60, -60, 0.5, 'bound'));
  // outdoor limits
  c.push(box(-70, OUTDOOR_BOUNDS.minX, -60, 80, 'bound'));
  c.push(box(OUTDOOR_BOUNDS.maxX, 70, -60, 80, 'bound'));
  c.push(box(-70, 70, OUTDOOR_BOUNDS.maxZ, 80, 'bound'));

  // shelves, wall units, fridges
  for (const u of SHELF_UNITS) {
    const b = unitBounds(u);
    const extra = u.kind === 'fridge' ? 0.25 : 0;
    const bb = cbox(b.cx, b.cz, b.w + (Math.abs(Math.sin(u.rot)) > 0.5 ? extra : 0), b.d + (Math.abs(Math.sin(u.rot)) > 0.5 ? 0 : extra), u.category);
    if (u.kind === 'fridge') bb.z1 += 0.2;
    c.push(bb);
  }
  // islands
  for (const i of ISLANDS) c.push(cbox(i.cx, i.cz, ISLAND_SIZE.w, ISLAND_SIZE.d, i.style === 'bakery' ? 'bakery' : 'produce'));
  // checkout
  for (const k of CHECKOUTS) c.push(cbox(k.cx, k.cz, k.w, k.d, 'checkout'));
  // plants
  for (const [x, z] of PLANTS) c.push(cbox(x, z, 0.8, 0.8, 'plant'));
  // indoor cart bays
  for (const b of INDOOR_CART_BAYS) c.push(cbox(b.x, b.z, 3.2, 0.9, 'cart'));
  // outdoor props
  for (const [x, z] of BOLLARDS) c.push(cbox(x, z, 0.5, 0.5, 'prop'));
  for (const p of PLANTERS) c.push(cbox(p.cx, p.cz, p.w, p.d, 'prop'));
  c.push(cbox(CART_CORRAL.cx, CART_CORRAL.cz, CART_CORRAL.w, CART_CORRAL.d, 'cart'));
  for (const [x, z] of LAMPS) c.push(cbox(x, z, 0.5, 0.5, 'prop'));
  for (const [x, z, s] of TREES) c.push(cbox(x, z, 0.8 * s, 0.8 * s, 'prop'));
  for (const car of CARS) c.push(cbox(car.x, car.z, 2.1, 4.7, 'car'));
  c.push(cbox(BIN.x, BIN.z, 0.9, 0.9, 'prop'));
  return c;
}

export const COLLIDERS = buildColliders();

/* ----------------------------------------------------------------------- */
/* Sections (for HUD label + mini-map)                                      */
/* ----------------------------------------------------------------------- */
const SECTION_RECTS = [
  ['produce', -24.7, -3.8, -15.5, -0.3],
  ['bakery', 3.8, 24.7, -15.5, -0.3],
  ['snacks', -24.7, -3.8, -22.5, -15.5],
  ['drinks', 3.8, 24.7, -22.5, -15.5],
  ['household', -24.7, -3.8, -30, -22.5],
  ['care', 3.8, 24.7, -30, -22.5],
  ['dairy', -24.7, -3.8, -41.7, -30],
  ['frozen', 3.8, 24.7, -41.7, -30],
  ['checkout', -3.8, 3.8, -41.7, -27],
  ['entrance', -3.8, 3.8, -27, -0.3],
];
export function getSection(x, z) {
  if (z > -0.3) return 'outside';
  for (const [id, x0, x1, z0, z1] of SECTION_RECTS) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return id;
  return 'entrance';
}

/** Teleport/"fast travel" targets used by the Store Directory */
export const SECTION_TARGETS = {
  entrance: { x: 0, z: -4, yaw: 0 },
  produce: { x: -7.5, z: -8.5, yaw: HP },
  bakery: { x: 7.5, z: -8.5, yaw: -HP },
  snacks: { x: -12, z: -16.2, yaw: 0 },
  drinks: { x: 12, z: -16.2, yaw: 0 },
  household: { x: -12, z: -22.6, yaw: 0 },
  care: { x: 12, z: -22.6, yaw: 0 },
  dairy: { x: -12, z: -37.4, yaw: 0 },
  frozen: { x: 12, z: -37.4, yaw: 0 },
  checkout: { x: 0, z: -29.5, yaw: 0 },
};

export const MAP_EXTENT = { minX: -42, maxX: 42, minZ: -46, maxZ: 42 };

/* ----------------------------------------------------------------------- */
/* Product placement                                                        */
/* ----------------------------------------------------------------------- */
/** placement: { pid, p:[x,y,z], r:[rx,ry,rz], s:[sx,sy,sz], j: colour jitter } */
let cache = null;

function placeOnUnit(u, rng, out) {
  const prods = PRODUCTS_BY_CATEGORY[u.category];
  const usable = u.len - 0.6;
  const cosT = Math.cos(u.rot);
  const sinT = Math.sin(u.rot);
  const levels = u.kind === 'fridge' ? [0.25, 0.85, 1.45, 2.05] : SHELF_LEVELS;
  const toWorld = (lx, lz) => [u.cx + lx * cosT + lz * sinT, u.cz - lx * sinT + lz * cosT];

  for (const side of u.sides) {
    for (let li = 0; li < levels.length; li++) {
      let x = -usable / 2;
      let pi = (li * 2 + (side > 0 ? 0 : 3) + (u.cx > 0 ? 1 : 0)) % prods.length;
      let guard = 0;
      outer: while (guard++ < 400) {
        const p = prods[pi];
        const run = 2 + Math.floor(rng() * 4);
        for (let r = 0; r < run; r++) {
          const [w, h, d] = p.dims;
          if (x + w > usable / 2) break outer;
          const lz = side * (u.depth / 2 - d / 2 - 0.045);
          const [wx, wz] = toWorld(x + w / 2, lz);
          out.push({
            pid: p.id,
            p: [wx, levels[li] + h / 2, wz],
            r: [0, u.rot + (side < 0 ? Math.PI : 0), 0],
            s: [w, h, d],
            j: 0.92 + rng() * 0.16,
          });
          x += w + 0.018;
        }
        pi = (pi + 1) % prods.length;
        x += 0.03;
      }
    }
  }
}

function placeOnIsland(isl, rng, out) {
  const { crateW, crateD, crateH, tableH } = ISLAND_SIZE;
  isl.products.forEach((pid, idx) => {
    const p = PRODUCT_MAP[pid];
    const ccx = isl.cx + (idx - 1) * (crateW + 0.1);
    const baseY = tableH + crateH - 0.08;
    const [w, h, d] = p.dims;
    // footprint of one item on the table
    const lying = p.shape === 'loaf' || p.dims[1] > p.dims[0] * 2.2; // carrots / baguettes lie down
    const fw = lying ? (p.shape === 'cone' ? h : w) : w;
    const fd = lying ? (p.shape === 'cone' ? w : d) : d;
    const stepX = Math.max(fw * 1.04, 0.1);
    const stepZ = Math.max(fd * 1.08, 0.1);
    const th = p.shape === 'cone' && lying ? w : h; // vertical thickness of one item
    const cols = Math.max(1, Math.floor((crateW - 0.2) / stepX));
    const rows = Math.max(1, Math.floor((crateD - 0.2) / stepZ));
    const layers = p.id === 'cake' ? 1 : p.shape === 'sphere' ? 3 : p.shape === 'torus' ? 2 : 2;
    for (let layer = 0; layer < layers; layer++) {
      const shrink = layer === 0 ? 0 : layer * 1;
      const ox = layer % 2 ? stepX / 2 : 0;
      const oz = layer % 2 ? stepZ / 2 : 0;
      for (let r = 0; r < rows - shrink; r++) {
        for (let c = 0; c < cols - shrink - (layer % 2 ? 1 : 0); c++) {
          const jx = (rng() - 0.5) * 0.02;
          const jz = (rng() - 0.5) * 0.02;
          const x = ccx - ((cols - 1) * stepX) / 2 + c * stepX + ox + jx + (layer ? 0 : 0);
          const z = isl.cz - ((rows - 1) * stepZ) / 2 + r * stepZ + oz + jz;
          const y = baseY + layer * th * 0.78 + th / 2;
          const yaw = lying ? (rng() - 0.5) * 0.5 : rng() * Math.PI * 2;
          const rz = p.shape === 'cone' && lying ? Math.PI / 2 : 0;
          out.push({
            pid: p.id,
            p: [x, y, z],
            r: [0, yaw, rz],
            s: p.shape === 'cone' && lying ? [w, h, d] : [w, h, d],
            j: 0.88 + rng() * 0.2,
          });
        }
      }
    }
  });
}

export function getPlacements() {
  if (cache) return cache;
  const rng = mulberry32(20260528);
  const all = [];
  for (const u of SHELF_UNITS) placeOnUnit(u, rng, all);
  for (const i of ISLANDS) placeOnIsland(i, rng, all);
  const byProduct = {};
  for (const it of all) (byProduct[it.pid] ||= []).push(it);
  cache = { all, byProduct };
  return cache;
}
