import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PRODUCT_MAP, DELIVERY_FEE, FREE_DELIVERY_OVER } from '../data/products';

/* ------------------------------ CART (persisted) ------------------------ */
export const useCart = create(
  persist(
    (set, get) => ({
      items: {}, // productId -> qty
      add: (id, qty = 1) => {
        const p = PRODUCT_MAP[id];
        if (!p) return 0;
        const cur = get().items[id] || 0;
        const next = Math.min(p.stock, cur + qty);
        set({ items: { ...get().items, [id]: next } });
        return next - cur;
      },
      setQty: (id, qty) => {
        const p = PRODUCT_MAP[id];
        if (!p) return;
        const items = { ...get().items };
        if (qty <= 0) delete items[id];
        else items[id] = Math.min(p.stock, qty);
        set({ items });
      },
      remove: (id) => {
        const items = { ...get().items };
        delete items[id];
        set({ items });
      },
      clear: () => set({ items: {} }),
    }),
    {
      name: 'freshmart-cart-v1',
      version: 1,
      // drop any ids that no longer exist in the catalog
      merge: (persisted, current) => {
        const items = {};
        for (const [id, q] of Object.entries(persisted?.items || {})) if (PRODUCT_MAP[id] && q > 0) items[id] = Math.min(q, PRODUCT_MAP[id].stock);
        return { ...current, items };
      },
    },
  ),
);

export function cartLines(items) {
  return Object.entries(items)
    .map(([id, qty]) => ({ product: PRODUCT_MAP[id], qty }))
    .filter((l) => l.product);
}
export function cartTotals(items) {
  const lines = cartLines(items);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.product.price, 0);
  const delivery = count === 0 ? 0 : subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  return { lines, count, subtotal, delivery, total: subtotal + delivery };
}

/* ------------------------------ SETTINGS (persisted) -------------------- */
const coarsePointer = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
const touchCapable = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
// iPadOS sends a desktop-Mac user agent, so a coarse primary pointer counts as mobile too
const isMobile = typeof navigator !== 'undefined' && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (coarsePointer && touchCapable));
export const useSettings = create(
  persist(
    (set) => ({
      muted: false,
      volume: 0.7,
      ambience: true,
      sensitivity: 1,
      quality: isMobile ? 'low' : 'high', // 'low' | 'medium' | 'high'
      showMap: true,
      setSetting: (k, v) => set({ [k]: v }),
    }),
    { name: 'freshmart-settings-v1', version: 1 },
  ),
);

/* ------------------------------ GAME STATE (session) -------------------- */
export const useGame = create((set, get) => ({
  phase: 'loading', // loading | welcome | playing
  loadProgress: 0,
  paused: false,
  panel: 'none', // none | product | cart | checkout | directory | confirm
  selectedId: null,
  hover: null, // { kind:'product'|'checkout', id?:string, label:string }
  inside: false,
  nearEntrance: false,
  doorsOpen: false,
  section: 'outside',
  sectionBanner: null,
  toast: null,
  lastOrder: null,
  isTouch: touchCapable && isMobile,
  locked: false,
  hintsVisible: true,

  setPhase: (phase) => set({ phase }),
  setProgress: (loadProgress) => set({ loadProgress }),
  setPaused: (paused) => set({ paused }),
  setPanel: (panel) => set({ panel }),
  openProduct: (id) => set({ panel: 'product', selectedId: id, paused: false }),
  closePanel: () => set({ panel: 'none' }),
  setHover: (hover) => {
    const h = get().hover;
    if (h?.id === hover?.id && h?.kind === hover?.kind && h?.label === hover?.label) return;
    set({ hover });
  },
  setFlags: (f) => set(f),
  setSection: (section) => set({ section, sectionBanner: section === 'outside' ? null : section }),
  clearBanner: () => set({ sectionBanner: null }),
  showToast: (text, tone = 'ok') => {
    const id = Date.now() + Math.random();
    set({ toast: { id, text, tone } });
    setTimeout(() => { if (get().toast?.id === id) set({ toast: null }); }, 2200);
  },
  setLastOrder: (lastOrder) => set({ lastOrder }),
}));
