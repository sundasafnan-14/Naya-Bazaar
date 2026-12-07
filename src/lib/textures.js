import * as THREE from 'three';
import { PRODUCTS, PRODUCT_MAP, CATEGORY_MAP } from '../data/products';
import { mulberry32 } from '../data/layout';

const FONT = '"Poppins", "Segoe UI", Arial, sans-serif';
export const font = (weight, size) => `${weight} ${size}px ${FONT}`;

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function toTexture(canvas, { repeat, srgb = true, aniso = 8, wrap = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (wrap || repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (repeat) t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
export { roundRect };

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/* ---------------------------- ENVIRONMENT TEXTURES ---------------------- */
export function floorTileTexture() {
  const [c, g] = makeCanvas(512, 512);
  const rng = mulberry32(7);
  g.fillStyle = '#d9d2c3'; g.fillRect(0, 0, 512, 512);
  for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
    const v = 214 + Math.floor(rng() * 14);
    const grad = g.createLinearGradient(tx * 256, ty * 256, tx * 256 + 256, ty * 256 + 256);
    grad.addColorStop(0, `rgb(${v + 6},${v},${v - 12})`); grad.addColorStop(1, `rgb(${v - 8},${v - 10},${v - 22})`);
    g.fillStyle = grad; g.fillRect(tx * 256 + 3, ty * 256 + 3, 250, 250);
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${120 + rng() * 60},${110 + rng() * 50},${90 + rng() * 40},${0.04 + rng() * 0.05})`; g.fillRect(tx * 256 + rng() * 250, ty * 256 + rng() * 250, 2 + rng() * 22, 1 + rng() * 2); }
  }
  g.strokeStyle = 'rgba(70,60,45,.55)'; g.lineWidth = 6;
  g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  return toTexture(c, { wrap: true });
}

export function pavingTexture() {
  const [c, g] = makeCanvas(512, 512);
  const rng = mulberry32(11);
  g.fillStyle = '#5b5a5e'; g.fillRect(0, 0, 512, 512);
  for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) {
    const v = 98 + Math.floor(rng() * 22);
    g.fillStyle = `rgb(${v},${v - 2},${v + 3})`; g.fillRect(tx * 128 + 2, ty * 128 + 2, 124, 124);
    for (let i = 0; i < 160; i++) { const s = rng() * 60 + 90; g.fillStyle = `rgba(${s},${s},${s},.1)`; g.fillRect(tx * 128 + rng() * 124, ty * 128 + rng() * 124, 1 + rng() * 3, 1 + rng() * 3); }
  }
  g.strokeStyle = 'rgba(25,25,28,.85)'; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  return toTexture(c, { wrap: true });
}

export function asphaltTexture() {
  const [c, g] = makeCanvas(256, 256);
  const rng = mulberry32(5);
  g.fillStyle = '#2b2c31'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const s = 30 + rng() * 55; g.fillStyle = `rgba(${s},${s},${s + 4},${0.25 + rng() * 0.3})`; g.fillRect(rng() * 256, rng() * 256, 1 + rng() * 2, 1 + rng() * 2); }
  return toTexture(c, { wrap: true });
}

export function grassTexture() {
  const [c, g] = makeCanvas(256, 256);
  const rng = mulberry32(3);
  g.fillStyle = '#1f3a24'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) { const l = 20 + rng() * 22; g.fillStyle = `hsla(${100 + rng() * 25},45%,${l}%,.55)`; g.fillRect(rng() * 256, rng() * 256, 1 + rng() * 2, 2 + rng() * 5); }
  return toTexture(c, { wrap: true });
}

export function woodCladdingTexture() {
  const [c, g] = makeCanvas(512, 512);
  const rng = mulberry32(21);
  const plank = 64;
  for (let i = 0; i < 8; i++) {
    const base = 74 + Math.floor(rng() * 22);
    g.fillStyle = `rgb(${base + 22},${base},${base - 24})`; g.fillRect(i * plank, 0, plank, 512);
    for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(40,24,12,${0.05 + rng() * 0.12})`; g.lineWidth = 1 + rng() * 1.5; const x = i * plank + rng() * plank; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rng() - 0.5) * 8, 170, x + (rng() - 0.5) * 8, 340, x + (rng() - 0.5) * 6, 512); g.stroke(); }
    g.fillStyle = 'rgba(20,10,4,.65)'; g.fillRect(i * plank, 0, 3, 512);
  }
  return toTexture(c, { wrap: true });
}

export function ceilingTexture() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#e8e6e1'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(80,80,80,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
  const rng = mulberry32(2);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,120,120,${rng() * 0.12})`; g.fillRect(rng() * 256, rng() * 256, 2, 2); }
  return toTexture(c, { wrap: true });
}

/** Wire basket texture (alpha-tested) for shopping carts */
export function wireGridTexture() {
  const [c, g] = makeCanvas(128, 128);
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = '#d7dde2'; g.lineWidth = 7;
  g.strokeRect(0, 0, 128, 128);
  g.lineWidth = 5;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke(); }
  const t = toTexture(c, { wrap: true });
  return t;
}

export function skyTexture() {
  const [c, g] = makeCanvas(1024, 512);
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#10142e');
  grad.addColorStop(0.25, '#2a2556');
  grad.addColorStop(0.42, '#6a3d7a');
  grad.addColorStop(0.49, '#c9596b');
  grad.addColorStop(0.53, '#f39a52');
  grad.addColorStop(0.56, '#f7c070');
  grad.addColorStop(0.58, '#2a2438');
  grad.addColorStop(1.0, '#13111c');
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  const rng = mulberry32(99);
  // soft clouds
  for (let i = 0; i < 38; i++) {
    const x = rng() * 1024; const y = 110 + rng() * 120; const w = 90 + rng() * 220; const h = 8 + rng() * 22;
    const rg = g.createRadialGradient(x, y, 2, x, y, w / 2);
    const warm = y > 190;
    rg.addColorStop(0, warm ? 'rgba(255,170,120,.45)' : 'rgba(180,140,200,.28)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.translate(x, y); g.scale(1, h / (w / 2)); g.translate(-x, -y); g.fillStyle = rg; g.beginPath(); g.arc(x, y, w / 2, 0, Math.PI * 2); g.fill(); g.restore();
  }
  // stars
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rng() * 0.6})`; g.fillRect(rng() * 1024, rng() * 120, 1.4, 1.4); }
  return toTexture(c);
}

/** Store sign: "Naya Bazaar" on a cream board — cart logo, green + orange wordmark, tagline */
const SIGN_GREEN = '#1c7a3e';
const SIGN_ORANGE = '#f28a1c';
function leafShape(g, x, y, len, rot, c1, c2) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(len * 0.25, -len * 0.42, len * 0.75, -len * 0.4, len, 0);
  g.bezierCurveTo(len * 0.75, len * 0.4, len * 0.25, len * 0.42, 0, 0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(2, len * 0.025); g.beginPath(); g.moveTo(len * 0.06, 0); g.lineTo(len * 0.9, 0); g.stroke();
  g.restore();
}
function drawCartLogo(g, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  // produce peeking out of the basket
  const apple = g.createRadialGradient(-52, -66, 4, -46, -58, 40); apple.addColorStop(0, '#ff7a6b'); apple.addColorStop(1, '#c62828');
  g.fillStyle = apple; g.beginPath(); g.ellipse(-46, -58, 36, 34, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5b3a1e'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, -90); g.lineTo(-42, -102); g.stroke();
  leafShape(g, -42, -98, 26, -0.5, '#43a047', '#2e7d32');
  g.save(); g.translate(14, -52); g.rotate(-0.1); // lettuce
  g.fillStyle = '#4caf50'; g.beginPath(); g.ellipse(0, -24, 30, 44, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#81c784'; g.beginPath(); g.ellipse(-10, -26, 14, 32, 0.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2e7d32'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -60); g.stroke(); g.restore();
  g.save(); g.translate(72, -48); g.rotate(0.35); // bread
  const br = g.createLinearGradient(-16, 0, 16, 0); br.addColorStop(0, '#f6b04a'); br.addColorStop(1, '#d9851c');
  g.fillStyle = br; g.beginPath(); g.ellipse(0, -18, 17, 56, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; for (const y of [-40, -18, 4]) { g.beginPath(); g.moveTo(-8, y); g.lineTo(8, y - 8); g.stroke(); }
  g.restore();
  // basket
  g.fillStyle = '#fffdf6'; g.strokeStyle = SIGN_GREEN; g.lineWidth = 12;
  g.beginPath(); g.moveTo(-108, -30); g.lineTo(120, -30); g.lineTo(92, 62); g.lineTo(-80, 62); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 6; g.beginPath();
  for (let i = 1; i < 5; i++) { const t = i / 5; g.moveTo(-108 + 228 * t, -30); g.lineTo(-80 + 172 * t, 62); }
  g.moveTo(-98, 0); g.lineTo(106, 0); g.moveTo(-89, 31); g.lineTo(99, 31); g.stroke();
  // handle + frame + wheels
  g.lineWidth = 12; g.beginPath(); g.moveTo(-158, -78); g.lineTo(-128, -78); g.lineTo(-96, 74); g.lineTo(84, 74); g.stroke();
  g.fillStyle = SIGN_GREEN; for (const x of [-60, 70]) { g.beginPath(); g.arc(x, 104, 15, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

export function storeSignTexture() {
  const W = 2048, H = 602;
  const [c, g] = makeCanvas(W, H);
  // cream board with soft border
  roundRect(g, 6, 6, W - 12, H - 12, 56);
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fffdf7'); bg.addColorStop(1, '#f5ecd8');
  g.fillStyle = bg; g.fill();
  g.lineWidth = 10; g.strokeStyle = '#e4d6b4'; g.stroke();
  // wordmark: dark green "Naya" + orange "Bazaar", auto-fitted
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  let size = 262; g.font = font(800, size);
  const gap = size * 0.2;
  let w1 = g.measureText('Naya').width, w2 = g.measureText('Bazaar').width;
  const maxW = 1560;
  if (w1 + gap + w2 > maxW) { size = Math.floor(size * maxW / (w1 + gap + w2)); g.font = font(800, size); w1 = g.measureText('Naya').width; w2 = g.measureText('Bazaar').width; }
  const total = w1 + size * 0.2 + w2; const x0 = (W - total) / 2 + 10; const base = 436;
  g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
  g.fillStyle = SIGN_GREEN; g.fillText('Naya', x0, base);
  g.fillStyle = SIGN_ORANGE; g.fillText('Bazaar', x0 + w1 + size * 0.2, base);
  g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
  // cart logo + swoosh + leaves
  drawCartLogo(g, W / 2 - 40, 150, 0.98);
  g.strokeStyle = SIGN_GREEN; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(W / 2 - 330, 150); g.quadraticCurveTo(W / 2 - 40, -95, W / 2 + 250, 78); g.stroke();
  leafShape(g, W / 2 + 190, 150, 120, -0.6, '#66bb6a', '#2e7d32');
  leafShape(g, x0 + total - 50, 255, 115, -0.95, '#8bc34a', '#3b8f2f');
  leafShape(g, x0 + total + 6, 250, 100, -0.35, '#66bb6a', '#2e7d32');
  leafShape(g, x0 - 20, 262, 70, -2.4, '#66bb6a', '#2e7d32');
  // tagline with side rules
  g.fillStyle = SIGN_GREEN; g.textAlign = 'center'; g.font = font(600, 64);
  try { g.letterSpacing = '5px'; } catch (e) { /* older browsers */ }
  const tag = 'Freshness  •  Quality  •  Everyday';
  g.fillText(tag, W / 2, 548);
  const tw = g.measureText(tag).width;
  g.strokeStyle = SIGN_GREEN; g.lineWidth = 5; g.beginPath();
  g.moveTo(W / 2 - tw / 2 - 250, 534); g.lineTo(W / 2 - tw / 2 - 34, 534); g.moveTo(W / 2 + tw / 2 + 34, 534); g.lineTo(W / 2 + tw / 2 + 250, 534); g.stroke();
  try { g.letterSpacing = '0px'; } catch (e) { /* ignore */ }
  return toTexture(c);
}

export function posterTexture() {
  const [c, g] = makeCanvas(768, 1024);
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#fff7e0'); grad.addColorStop(1, '#f7e8c4');
  g.fillStyle = grad; g.fillRect(0, 0, 768, 1024);
  g.fillStyle = '#3f2a14'; g.font = font(700, 86); g.textBaseline = 'top';
  g.fillText('Fresh', 60, 70); g.fillText('Products', 60, 160); g.fillText('Better Life', 60, 250);
  g.font = font(500, 28); g.fillStyle = '#6b5334'; g.fillText('Hand-picked every morning', 62, 350);
  const rng = mulberry32(8);
  const fruit = [['#d62828', '#ff6b5e'], ['#fb8c00', '#ffc266'], ['#f7d51d', '#fff08a'], ['#4caf50', '#a5e08a'], ['#8e24aa', '#d58ae6'], ['#e53935', '#ff9a8e'], ['#ff7043', '#ffc2a8'], ['#2e7d32', '#8bd08b']];
  for (let i = 0; i < 46; i++) {
    const x = 120 + rng() * 560; const y = 520 + rng() * 460; const r = 36 + rng() * 54; const col = fruit[i % fruit.length];
    const rg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    rg.addColorStop(0, col[1]); rg.addColorStop(1, col[0]);
    g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, r, r * (0.85 + rng() * 0.2), 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(40,110,40,.8)'; g.beginPath(); g.ellipse(x + 3, y - r * 0.9, r * 0.22, r * 0.1, -0.6, 0, Math.PI * 2); g.fill();
  }
  return toTexture(c);
}

/** Right-hand wall board with the three pseudo-menu entries (decor) */
export function menuBoardTexture() {
  const [c, g] = makeCanvas(512, 768);
  g.fillStyle = '#1b1d1f'; g.fillRect(0, 0, 512, 768);
  g.fillStyle = '#26292c'; g.fillRect(0, 0, 512, 6);
  const items = [['Start Shopping', 'cart'], ['Special Offers', 'tag'], ['My Account', 'star']];
  items.forEach(([label, icon], i) => {
    const y = 130 + i * 220;
    g.save(); g.translate(110, y); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 12; g.lineJoin = 'round'; g.lineCap = 'round';
    if (icon === 'cart') { g.beginPath(); g.moveTo(-60, -50); g.lineTo(-35, -50); g.lineTo(-15, 25); g.lineTo(45, 25); g.lineTo(60, -25); g.lineTo(-30, -25); g.stroke(); g.beginPath(); g.arc(-8, 55, 9, 0, 7); g.arc(38, 55, 9, 0, 7); g.fill(); }
    if (icon === 'tag') { g.rotate(-0.6); g.beginPath(); g.moveTo(-50, -30); g.lineTo(20, -30); g.lineTo(60, 0); g.lineTo(20, 30); g.lineTo(-50, 30); g.closePath(); g.stroke(); g.beginPath(); g.arc(-26, 0, 8, 0, 7); g.fill(); }
    if (icon === 'star') { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 26 : 62; const a = -Math.PI / 2 + (k * Math.PI) / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
    g.restore();
    g.fillStyle = '#fff'; g.font = font(700, 46); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(label, 200, y);
  });
  return toTexture(c);
}

export function textTexture(text, { w = 512, h = 128, color = '#fff', bg = null, size = 64, weight = 700, glow = null, align = 'center' } = {}) {
  const [c, g] = makeCanvas(w, h);
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.font = font(weight, size); g.textAlign = align; g.textBaseline = 'middle';
  if (glow) { g.shadowColor = glow; g.shadowBlur = 24; }
  g.fillStyle = color; g.fillText(text, align === 'center' ? w / 2 : 24, h / 2 + 2);
  return toTexture(c);
}

/** Hanging section sign */
export function sectionSignTexture(cat) {
  const category = CATEGORY_MAP[cat] || { name: 'Checkout', color: '#4ade80', blurb: 'Pay & go' };
  const name = category.name;
  const [c, g] = makeCanvas(1024, 256);
  roundRect(g, 6, 6, 1012, 244, 36);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1d2a22'); grad.addColorStop(1, '#101a14');
  g.fillStyle = grad; g.fill();
  g.lineWidth = 6; g.strokeStyle = '#6ee84a'; g.shadowColor = '#6ee84a'; g.shadowBlur = 18; g.stroke(); g.shadowBlur = 0;
  g.fillStyle = category.color; roundRect(g, 40, 54, 148, 148, 30); g.fill();
  g.fillStyle = '#10201a'; g.beginPath(); g.arc(114, 128, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = category.color; g.beginPath(); g.arc(114, 128, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.font = font(700, name.length > 17 ? 66 : 80); g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillText(name, 220, 112);
  g.fillStyle = 'rgba(255,255,255,.62)'; g.font = font(500, 38); g.fillText(category.blurb, 222, 184);
  return toTexture(c);
}

/** Painted "welcome" mat/floor decal inside the entrance */
export function welcomeMatTexture() {
  const [c, g] = makeCanvas(1024, 256);
  roundRect(g, 4, 4, 1016, 248, 28); g.fillStyle = '#1f6f3a'; g.fill();
  g.lineWidth = 8; g.strokeStyle = '#9dff7a'; g.stroke();
  g.fillStyle = '#eaffdf'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 96; g.font = font(700, fs); while (g.measureText('Welcome to Naya Bazaar').width > 900 && fs > 40) { fs -= 4; g.font = font(700, fs); }
  g.fillText('Welcome to Naya Bazaar', 512, 134);
  return toTexture(c);
}

/** Chevron guide arrow painted on floor */
export function chevronTexture() {
  const [c, g] = makeCanvas(256, 128);
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 128);
  g.strokeStyle = '#7dff3a'; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = '#7dff3a'; g.shadowBlur = 28;
  g.beginPath(); g.moveTo(30, 100); g.lineTo(128, 28); g.lineTo(226, 100); g.stroke();
  return toTexture(c);
}

export function glowTexture() {
  const [c, g] = makeCanvas(128, 128);
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  return toTexture(c);
}

/* ---------------------------- PRODUCT ARTWORK --------------------------- */
function drawIllustration(g, W, H, p) {
  const { a, b, accent } = p.colors;
  const rng = mulberry32(p.id.length * 97 + 13);
  const circle = (x, y, r, c1, c2) => { const rg = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); rg.addColorStop(0, c1); rg.addColorStop(1, c2); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, r, r * 0.93, 0, 0, Math.PI * 2); g.fill(); };
  const cx = W / 2, cy = H / 2;
  if (p.shape === 'sphere') {
    const spots = p.id === 'broccoli' ? [[0, -20, 90], [-70, 10, 70], [70, 10, 70], [0, 40, 80]] : [[-60, 40, 82], [70, 36, 80], [4, -30, 88]];
    spots.forEach(([dx, dy, r]) => { circle(cx + dx, cy + dy + 20, r, accent, a); g.fillStyle = 'rgba(40,110,40,.85)'; g.beginPath(); g.ellipse(cx + dx + 6, cy + dy + 20 - r * 0.92, r * 0.18, r * 0.09, -0.6, 0, Math.PI * 2); g.fill(); });
    if (p.id === 'broccoli') { g.fillStyle = '#9ad28a'; g.fillRect(cx - 18, cy + 60, 36, 90); }
  } else if (p.shape === 'cone') {
    for (let i = 0; i < 5; i++) { g.save(); g.translate(cx - 130 + i * 62, cy - 10); g.rotate(-0.3 + i * 0.15); const gr = g.createLinearGradient(0, -90, 0, 130); gr.addColorStop(0, '#2f9e44'); gr.addColorStop(0.2, a); gr.addColorStop(1, b); g.fillStyle = gr; g.beginPath(); g.moveTo(-26, -60); g.lineTo(26, -60); g.lineTo(0, 160); g.closePath(); g.fill(); g.restore(); }
  } else if (p.shape === 'torus') {
    const rings = p.id === 'croissant' ? 3 : 3;
    for (let i = 0; i < rings; i++) { const x = cx - 100 + i * 100, y = cy + (i % 2 ? 30 : -30); circle(x, y, 70, accent, a); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill(); if (p.id === 'donut') { g.fillStyle = '#ffd1e0'; for (let k = 0; k < 10; k++) g.fillRect(x - 48 + rng() * 96, y - 40 + rng() * 80, 8, 3); } }
  } else if (p.shape === 'loaf') {
    const long = p.id === 'baguette';
    for (let i = 0; i < (p.id === 'banana' ? 4 : long ? 2 : 1); i++) { g.save(); g.translate(cx, cy + (i - 0.5) * 70); g.rotate(p.id === 'banana' ? -0.4 + i * 0.12 : -0.15 + i * 0.3); const gr = g.createLinearGradient(0, -50, 0, 50); gr.addColorStop(0, accent); gr.addColorStop(1, b); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, long ? 190 : 140, long ? 36 : 70, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 40 - 10, -22); g.lineTo(k * 40 + 14, 22); g.stroke(); } g.restore(); }
  } else if (p.shape === 'can' && p.category === 'bakery') {
    circle(cx, cy + 50, 120, accent, a); g.fillStyle = b; g.fillRect(cx - 100, cy + 30, 200, 110);
    if (p.id === 'cake') { g.fillStyle = accent; g.fillRect(cx - 100, cy + 70, 200, 12); }
    else { g.fillStyle = '#e0e7ff'; for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(cx - 90 + rng() * 180, cy + 10 + rng() * 40, 7, 0, 7); g.fill(); } }
  }
}

/** Draw a flat product front (used for 3D labels and the UI panel) */
export function drawPackageFront(g, W, H, p, { wrap = false } = {}) {
  const { a, b, accent, text } = p.colors;
  g.save();
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, a); grad.addColorStop(1, b);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  if (wrap) { g.save(); g.translate(0, 0); }
  const x0 = wrap ? W * 0.25 : 0;
  const w = wrap ? W * 0.5 : W;
  // highlight swoosh
  g.fillStyle = 'rgba(255,255,255,.14)';
  g.beginPath(); g.moveTo(x0, H * 0.32); g.bezierCurveTo(x0 + w * 0.3, H * 0.18, x0 + w * 0.7, H * 0.5, x0 + w, H * 0.28); g.lineTo(x0 + w, 0); g.lineTo(x0, 0); g.closePath(); g.fill();
  // bottom band
  g.fillStyle = accent; g.fillRect(x0, H * 0.9, w, H * 0.1);
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x0, H * 0.86, w, H * 0.04);
  // brand
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = text; g.globalAlpha = 0.9; g.font = font(700, Math.round(H * 0.06)); g.fillText(p.brand.toUpperCase(), x0 + w / 2, H * 0.08);
  g.globalAlpha = 1;
  // emblem
  const er = Math.min(w, H) * 0.3;
  g.fillStyle = accent; g.beginPath(); g.ellipse(x0 + w / 2, H * 0.42, er, er * 0.95, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = Math.max(3, W * 0.012); g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke();
  // product label inside emblem
  const label = (p.label || p.name).trim();
  g.fillStyle = a === '#ffffff' || a === '#f8fafc' ? '#0b3b8c' : b;
  let fs = Math.round(er * 0.5);
  g.font = font(800, fs);
  const lines = wrapText(g, label, er * 1.55);
  while (lines.length > 2 && fs > 14) { fs -= 3; g.font = font(800, fs); lines.splice(0, lines.length, ...wrapText(g, label, er * 1.55)); }
  lines.slice(0, 3).forEach((ln, i) => g.fillText(ln, x0 + w / 2, H * 0.42 + (i - (lines.length - 1) / 2) * fs * 1.08));
  // product name
  g.fillStyle = text; g.font = font(600, Math.round(H * 0.058));
  const nl = wrapText(g, p.name, w * 0.88);
  nl.slice(0, 2).forEach((ln, i) => g.fillText(ln, x0 + w / 2, H * 0.74 + i * H * 0.065));
  if (p.weight) { g.font = font(500, Math.round(H * 0.045)); g.globalAlpha = 0.85; g.fillText(`NET ${p.weight.toUpperCase()}`, x0 + w / 2, H * 0.955); g.globalAlpha = 1; }
  if (wrap) g.restore();
  g.restore();
}

const IMAGE_CACHE = new Map();
/** Product image used in the UI (data URL). Falls back to `product.image` if provided. */
export function productImage(p, size = 420) {
  if (p.image) return p.image;
  if (IMAGE_CACHE.has(p.id)) return IMAGE_CACHE.get(p.id);
  const [c, g] = makeCanvas(size, size);
  const bg = g.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.75);
  bg.addColorStop(0, 'rgba(255,255,255,.95)'); bg.addColorStop(1, 'rgba(235,240,236,.6)');
  g.fillStyle = bg; g.fillRect(0, 0, size, size);
  const packaged = ['box', 'can'].includes(p.shape) && p.category !== 'bakery';
  if (packaged) {
    const [w, h] = p.dims;
    const aspect = Math.min(1.2, Math.max(0.5, w / Math.max(h, 0.05)));
    const ph = size * 0.86;
    const pw = Math.min(size * 0.86, ph * aspect);
    const pc = makeCanvas(512, Math.round(512 / aspect));
    drawPackageFront(pc[1], pc[0].width, pc[0].height, p);
    g.save(); g.translate(size / 2, size / 2);
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 12;
    if (p.shape === 'can') roundRect(g, -pw / 2, -ph / 2, pw, ph, pw * 0.16); else roundRect(g, -pw / 2, -ph / 2, pw, ph, 14);
    g.clip();
    g.shadowColor = 'transparent';
    g.drawImage(pc[0], -pw / 2, -ph / 2, pw, ph);
    g.restore();
  } else {
    const [ic, ig] = makeCanvas(size, size);
    drawIllustration(ig, size, size, p);
    g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 18; g.shadowOffsetY = 10;
    g.drawImage(ic, 0, 0);
  }
  const url = c.toDataURL('image/png');
  IMAGE_CACHE.set(p.id, url);
  return url;
}

/* ---------------------------- 3D PRODUCT ASSETS ------------------------- */
const unitGeo = {};
export function getUnitGeometry(shape) {
  if (unitGeo[shape]) return unitGeo[shape];
  let g;
  switch (shape) {
    case 'box': g = new THREE.BoxGeometry(1, 1, 1); break;
    case 'can': g = new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 1); break;
    case 'sphere': g = new THREE.SphereGeometry(0.5, 10, 7); break;
    case 'cone': g = new THREE.ConeGeometry(0.5, 1, 10, 1); break;
    case 'torus': g = new THREE.TorusGeometry(0.32, 0.18, 6, 12); g.rotateX(Math.PI / 2); g.scale(1, 1 / 0.36, 1); break;
    case 'loaf': g = new THREE.CylinderGeometry(0.5, 0.5, 1, 8, 1); g.rotateZ(Math.PI / 2); break;
    default: g = new THREE.BoxGeometry(1, 1, 1);
  }
  unitGeo[shape] = g;
  return g;
}

const matCache = new Map();
export function getProductMaterial(p) {
  if (matCache.has(p.id)) return matCache.get(p.id);
  let m;
  const base = { roughness: 0.55, metalness: 0.05, envMapIntensity: 0.7 };
  if (p.shape === 'box') {
    const [W, H] = [384, Math.round(384 * (p.dims[1] / Math.max(p.dims[0], 0.02)))];
    const hh = Math.min(768, Math.max(160, H));
    const [c, g] = makeCanvas(W, hh);
    drawPackageFront(g, W, hh, p);
    const tex = toTexture(c);
    const front = new THREE.MeshStandardMaterial({ ...base, map: tex });
    const side = new THREE.MeshStandardMaterial({ ...base, color: p.colors.b });
    const top = new THREE.MeshStandardMaterial({ ...base, color: p.colors.a, roughness: 0.7 });
    // box face order: +x, -x, +y, -y, +z, -z
    m = [side, side, top, top, front, front];
  } else if (p.shape === 'can' && p.category !== 'bakery') {
    const [c, g] = makeCanvas(512, 256);
    drawPackageFront(g, 512, 256, p, { wrap: true });
    const tex = toTexture(c, { wrap: true });
    tex.offset.x = 0.5;
    const side = new THREE.MeshStandardMaterial({ ...base, map: tex, metalness: 0.2, roughness: 0.4 });
    const cap = new THREE.MeshStandardMaterial({ ...base, color: p.colors.a, metalness: 0.5, roughness: 0.35 });
    m = [side, cap, cap];
  } else {
    m = new THREE.MeshStandardMaterial({ ...base, color: p.colors.a, roughness: 0.62 });
  }
  matCache.set(p.id, m);
  return m;
}

/** Pre-build every texture, yielding to the browser so the loader can animate. */
export async function preloadAssets(onProgress) {
  try { await Promise.race([document.fonts.load('700 40px Poppins'), new Promise((r) => setTimeout(r, 1500))]); } catch { /* fonts optional */ }
  const tasks = [
    ...PRODUCTS.map((p) => () => { getProductMaterial(p); productImage(p); }),
  ];
  const fixed = [['floor', floorTileTexture], ['paving', pavingTexture], ['asphalt', asphaltTexture], ['grass', grassTexture], ['wood', woodCladdingTexture], ['ceiling', ceilingTexture], ['sky', skyTexture], ['sign', storeSignTexture], ['poster', posterTexture], ['menu', menuBoardTexture]];
  const total = tasks.length + fixed.length;
  let done = 0;
  const step = async (fn) => {
    fn(); done++; onProgress?.(done / total);
    await new Promise((r) => setTimeout(r, 0));
  };
  for (const t of tasks) await step(t);
  // warm static textures through a shared cache
  for (const [k, f] of fixed) await step(() => getShared(k, f));
}

const shared = new Map();
/** Cache for static (non-product) textures so components can share them. */
export function getShared(key, factory) {
  if (!shared.has(key)) shared.set(key, factory());
  return shared.get(key);
}
