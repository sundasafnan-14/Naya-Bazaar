# Naya Bazaar — 3D Virtual Grocery Store

A first-person 3D supermarket you can walk through and shop in. React + Three.js (React Three Fiber, Drei),
Tailwind, Framer Motion, Zustand, Lucide icons.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview
```

Open `http://localhost:5173/?debug` to expose `window.__fm` (stores, player, actions) for console testing.

## Controls

| Input | Action |
|---|---|
| W A S D | move (Shift = run) |
| Mouse | look (click the scene to capture the mouse) |
| E / click | interact: enter the store, open a product, open checkout |
| M | store directory (jump to any section) |
| N | mute / unmute sound |
| Esc | pause / settings |
| Mobile | left joystick, drag to look, tap a product or the hand button |

## Responsive / mobile

Tested at 320×568, 390×844 and 844×390 phones, a 768×1024 tablet (including iPadOS, which reports a desktop user agent)
and 1366×768 / 1920×1080 desktops: no horizontal overflow, HUD elements never overlap, every panel fits or scrolls.
Touch devices (coarse pointer) automatically get the joystick, drag-to-look and the interact button; the mini-map and
HUD scale with the screen and respect phone notches (safe areas). Portrait phones get a wider field of view.

## Experience flow

1. Cinematic dusk exterior (sign, parking lot, carts, plants, reflective plaza) → **Press E to enter**.
2. Walk to the entrance: the two glass doors slide open on proximity (with sound) and the interior brightens.
3. Eight sections: Fruits & Vegetables, Snacks & Chips, Drinks, Dairy, Bakery, Frozen, Household, Personal Care.
4. Aim at a product → highlight + tooltip → **E** or click → product panel (price, rating, stock, quantity,
   Add to Cart, Buy Now).
5. Floating cart → cart panel (+/−, remove, subtotal, delivery, total) → checkout → simulated order confirmation.

The cart is persisted in `localStorage`. **Checkout is simulated**: no payment or order is processed without a backend.

## Structure

```
src/
  data/products.js    catalog + categories  ← edit this to change what is sold
  data/layout.js      store geometry, shelves, colliders, sections, product placement
  scene/              Building (doors), Exterior, Interior, Products (instanced), Player, Interaction, Lighting
  ui/                 HUD, panels (product/cart/checkout), menus, touch controls, loader
  store/              zustand: cart, settings, game state; per-frame player state
  audio/sound.js      procedural WebAudio sound effects + ambience (no audio files)
  lib/textures.js     procedural textures, product packaging art, product images
```

## Adding real products / models

* **Products:** add an entry to `PRODUCTS` in `src/data/products.js` (`shape`, `dims`, `colors` drive the placeholder
  3D item; set `image` to use a real photo in the UI).
* **Real 3D models:** `src/scene/Products.jsx` renders one `InstancedMesh` per product. Replace the primitive geometry
  with a GLTF keyed by `product.model` there; placement stays the same.
* **Layout:** shelves, islands and checkouts are plain data in `src/data/layout.js`; colliders and the mini-map are
  generated from the same data.

## Performance notes

Quality presets (Low / Medium / High, in the pause menu) control shadows, reflections, bloom and pixel ratio;
phones default to Low. ~7,900 products render as ~50 instanced draw calls.
