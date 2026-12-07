import { useGame, useCart } from '../store/useStore';
import { player, input, resetInput } from '../store/playerState';
import { sfx, unlockAudio } from '../audio/sound';
import { SECTION_TARGETS } from '../data/layout';

export function requestLock() {
  const g = useGame.getState();
  if (g.isTouch) return;
  const el = document.querySelector('canvas');
  try {
    const r = el?.requestPointerLock?.();
    if (r && r.catch) r.catch(() => {});
  } catch { /* pointer lock unavailable (e.g. sandboxed iframe) */ }
}
export function releaseLock() {
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch { /* ignore */ }
}

export function openPanel(panel, extra = {}) {
  useGame.setState({ panel, paused: false, ...extra });
  resetInput();
  releaseLock();
}
export function closePanel(relock = true) {
  sfx.close();
  useGame.setState({ panel: 'none' });
  if (relock) requestLock();
}

export function openProduct(id) {
  sfx.select();
  openPanel('product', { selectedId: id });
}

export function startGame() {
  unlockAudio();
  sfx.click();
  useGame.setState({ phase: 'playing', paused: false });
  requestLock();
}

export function resumeGame() {
  useGame.setState({ paused: false });
  unlockAudio();
  requestLock();
}

export function addToCart(id, qty = 1, { toast = true } = {}) {
  const added = useCart.getState().add(id, qty);
  if (added > 0) { sfx.addToCart(); if (toast) useGame.getState().showToast('Added to cart'); }
  else { sfx.error(); useGame.getState().showToast('Maximum stock reached', 'warn'); }
  return added;
}

/** Walk (auto) from the plaza through the doors into the store */
export function walkIntoStore() {
  const g = useGame.getState();
  if (g.inside) return;
  const fromX = player.x;
  const pts = [];
  if (Math.abs(fromX) > 2.5) pts.push([fromX * 0.35, 8]);
  pts.push([0, 4.5], [0, -1.5], [0, -6]);
  player.autoWalk = { points: pts, yaw: 0 };
  sfx.click();
}

export function teleportTo(id) {
  const t = SECTION_TARGETS[id];
  if (!t) return;
  player.teleport = { ...t };
  player.autoWalk = null;
  useGame.setState({ panel: 'none', paused: false });
  requestLock();
}

/** E key / click / tap interact with whatever the crosshair is on */
export function interact() {
  const g = useGame.getState();
  if (g.phase !== 'playing' || g.panel !== 'none' || g.paused) return;
  if (g.hover?.kind === 'product') return openProduct(g.hover.id);
  if (g.hover?.kind === 'checkout') { sfx.select(); return openPanel('cart'); }
  if (!g.inside && g.nearEntrance) return walkIntoStore();
}

export function toggleDirectory() {
  const g = useGame.getState();
  if (g.panel === 'directory') closePanel(); else if (g.panel === 'none' && g.phase === 'playing') { sfx.click(); openPanel('directory'); }
}
export { input };
