import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Star, Plus, Minus, ShoppingCart, Zap, Trash2, Check, Banknote, CreditCard, Lock, Package, Truck, ArrowLeft } from 'lucide-react';
import { useGame, useCart, cartTotals } from '../store/useStore';
import { PRODUCT_MAP, CATEGORY_MAP, money, FREE_DELIVERY_OVER, DELIVERY_FEE } from '../data/products';
import { productImage } from '../lib/textures';
import { addToCart, closePanel, openPanel } from '../lib/actions';
import { sfx } from '../audio/sound';

const backdrop = 'pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-black/45 backdrop-blur-[3px] p-3';

function Stars({ rating }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={16} className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-white/25'} />
      ))}
    </div>
  );
}

function Qty({ value, onChange, max = 99, size = 'md' }) {
  const b = `flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition active:scale-90 ${size === 'sm' ? 'h-7 w-7' : 'h-10 w-10'}`;
  return (
    <div className="flex items-center gap-2">
      <button className={b} onClick={() => { sfx.click(); onChange(Math.max(0, value - 1)); }} aria-label="Decrease"><Minus size={size === 'sm' ? 14 : 18} /></button>
      <span className={`text-center font-semibold tabular-nums ${size === 'sm' ? 'w-6 text-sm' : 'w-10 text-lg'}`}>{value}</span>
      <button className={b} onClick={() => { sfx.click(); onChange(Math.min(max, value + 1)); }} aria-label="Increase"><Plus size={size === 'sm' ? 14 : 18} /></button>
    </div>
  );
}

/* ------------------------------ PRODUCT ------------------------------- */
function ProductPanel() {
  const id = useGame((s) => s.selectedId);
  const p = PRODUCT_MAP[id];
  const inCart = useCart((s) => s.items[id] || 0);
  const [qty, setQty] = useState(1);
  useEffect(() => setQty(1), [id]);
  const img = useMemo(() => (p ? productImage(p) : null), [p]);
  if (!p) return null;
  const cat = CATEGORY_MAP[p.category];
  const left = Math.max(0, p.stock - inCart);
  const q = Math.min(Math.max(1, qty), Math.max(1, left));
  const buyNow = () => { if (left > 0) addToCart(id, q, { toast: false }); openPanel('checkout'); };
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ type: 'spring', damping: 24, stiffness: 300 }}
      onClick={(e) => e.stopPropagation()} className="glass-strong scroll-thin relative max-h-full w-full max-w-3xl overflow-y-auto rounded-3xl" style={{ touchAction: 'pan-y' }}>
      <button onClick={() => closePanel()} className="absolute right-3 top-3 z-10 rounded-full bg-white/10 p-2 hover:bg-white/20" aria-label="Close"><X size={18} /></button>
      <div className="grid sm:grid-cols-2">
        <div className="relative flex items-center justify-center bg-gradient-to-br from-white/90 to-emerald-50 p-6 [@media(max-height:520px)]:p-3">
          <motion.img initial={{ scale: 0.8, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 14 }} src={img} alt={p.name} className="max-h-[300px] w-full max-w-[300px] object-contain drop-shadow-2xl [@media(max-height:520px)]:max-h-[150px]" />
          <span className="absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold text-ink-900" style={{ background: cat.color }}>{cat.name}</span>
        </div>
        <div className="flex flex-col gap-3 p-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-fresh-300">{p.brand}</div>
            <h2 className="text-2xl font-bold leading-tight">{p.name}</h2>
          </div>
          <div className="flex items-center gap-2"><Stars rating={p.rating} /><span className="text-sm text-white/70">{p.rating} ({p.reviews.toLocaleString()} reviews)</span></div>
          <div className="flex items-baseline gap-2"><span className="text-3xl font-extrabold">{money(p.price)}</span>{p.unit && <span className="text-sm text-white/55">{p.unit}</span>}</div>
          <p className="text-sm leading-relaxed text-white/75">{p.description}</p>
          <div className="flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${left > 10 ? 'bg-fresh-400' : left > 0 ? 'bg-amber-400' : 'bg-red-500'}`} />
            <span className="text-white/80">{left > 0 ? `${left} available${left <= 10 ? ' — low stock' : ''}` : 'Maximum quantity in your cart'}</span>
            {inCart > 0 && <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs">{inCart} in cart</span>}
          </div>
          <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
            <span className="text-sm text-white/70">Quantity</span>
            <Qty value={q} onChange={(v) => setQty(Math.max(1, v))} max={Math.max(1, left)} />
          </div>
          <div className="mt-auto grid grid-cols-2 gap-3 pt-1">
            <button disabled={left === 0} onClick={() => { addToCart(id, q); setQty(1); }} className="btn-green disabled:opacity-40"><ShoppingCart size={18} /> Add to Cart</button>
            <button onClick={buyNow} className="btn-yellow"><Zap size={18} /> Buy Now</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* -------------------------------- CART -------------------------------- */
function CartPanel() {
  const items = useCart((s) => s.items);
  const { setQty, remove, clear } = useCart.getState();
  const t = cartTotals(items);
  const toGo = Math.max(0, FREE_DELIVERY_OVER - t.subtotal);
  return (
    <motion.aside initial={{ x: 420, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 420, opacity: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      onClick={(e) => e.stopPropagation()} className="glass-strong absolute right-0 top-0 flex h-full w-full max-w-md flex-col rounded-l-3xl sm:right-3 sm:top-3 sm:h-[calc(100%-1.5rem)] sm:rounded-3xl">
      <div className="flex items-center gap-3 border-b border-white/10 p-5">
        <ShoppingCart className="text-fresh-400" /><h2 className="text-xl font-bold">Your Cart</h2>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{t.count} item{t.count === 1 ? '' : 's'}</span>
        <button onClick={() => closePanel()} className="ml-auto rounded-full bg-white/10 p-2 hover:bg-white/20" aria-label="Close"><X size={18} /></button>
      </div>
      <div className="scroll-thin min-h-[8rem] flex-1 space-y-3 overflow-y-auto p-4" style={{ touchAction: 'pan-y' }}>
        {t.lines.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center text-white/60">
            <Package size={48} className="mb-3 opacity-50" /><p className="font-semibold text-white/80">Your cart is empty</p><p className="text-sm">Walk the aisles and add something fresh.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {t.lines.map(({ product: p, qty }) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                <img src={productImage(p, 200)} alt="" className="h-16 w-16 rounded-xl bg-white/90 object-contain p-1" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-white/55">{p.brand} · {money(p.price)}</div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <Qty size="sm" value={qty} max={p.stock} onChange={(v) => { if (v <= 0) { sfx.remove(); remove(p.id); } else setQty(p.id, v); }} />
                    <span className="font-bold tabular-nums">{money(p.price * qty)}</span>
                  </div>
                </div>
                <button onClick={() => { sfx.remove(); remove(p.id); }} className="self-start rounded-lg p-1.5 text-white/50 hover:bg-red-500/20 hover:text-red-300" aria-label={`Remove ${p.name}`}><Trash2 size={16} /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {t.lines.length > 0 && (
        <div className="space-y-2 border-t border-white/10 p-4 sm:p-5">
          {toGo > 0 ? <p className="text-xs text-white/60">Add <b className="text-fresh-300">{money(toGo)}</b> more for free delivery</p> : <p className="text-xs text-fresh-300">You’ve unlocked free delivery!</p>}
          <Row label="Subtotal" value={money(t.subtotal)} />
          <Row label="Delivery" value={t.delivery ? money(t.delivery) : 'Free'} />
          <div className="flex items-baseline justify-between pt-1 text-lg font-bold"><span>Total</span><span className="text-fresh-300">{money(t.total)}</span></div>
          <button onClick={() => { sfx.select(); openPanel('checkout'); }} className="btn-green w-full !py-3 text-base"><Check size={18} /> Checkout</button>
          <button onClick={() => { if (confirm('Remove everything from your cart?')) clear(); }} className="w-full text-center text-xs text-white/45 hover:text-white/80">Clear cart</button>
        </div>
      )}
    </motion.aside>
  );
}
const Row = ({ label, value }) => <div className="flex justify-between text-sm text-white/75"><span>{label}</span><span className="tabular-nums">{value}</span></div>;

/* ------------------------------ CHECKOUT ------------------------------ */
const PAYMENTS = [
  { id: 'cod', label: 'Cash on Delivery', sub: 'Pay when it arrives', icon: Banknote },
  { id: 'card', label: 'Card (demo)', sub: 'Simulated — no real charge', icon: CreditCard },
];

function Field({ k, label, ph, type = 'text', area, f, set, err }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-white/65">{label}</span>
      {area ? <textarea rows={2} className="field resize-none" placeholder={ph} value={f[k] || ''} onChange={set(k)} /> : <input type={type} className="field" placeholder={ph} value={f[k] || ''} onChange={set(k)} autoComplete="off" />}
      {err[k] && <span className="mt-1 block text-xs text-red-300">{err[k]}</span>}
    </label>
  );
}

function CheckoutPanel() {
  const items = useCart((s) => s.items);
  const t = cartTotals(items);
  const [f, setF] = useState(() => { try { return JSON.parse(localStorage.getItem('freshmart-customer') || '') || {}; } catch { return {}; } });
  const [pay, setPay] = useState('cod');
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const submit = () => {
    const e = {};
    if (!f.name?.trim() || f.name.trim().length < 2) e.name = 'Please enter your full name';
    if (!/^[+\d][\d\s().-]{6,}$/.test(f.phone?.trim() || '')) e.phone = 'Enter a valid phone number';
    if (!f.address?.trim() || f.address.trim().length < 6) e.address = 'Please enter your delivery address';
    if (pay === 'card') {
      if (!/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/.test((f.card || '').trim())) e.card = 'Enter a 16-digit demo card number';
    }
    setErr(e);
    if (Object.keys(e).length || t.count === 0) { sfx.error(); return; }
    setBusy(true);
    try { localStorage.setItem('freshmart-customer', JSON.stringify({ name: f.name, phone: f.phone, address: f.address })); } catch { /* ignore */ }
    setTimeout(() => {
      const order = {
        id: `NB-${Date.now().toString(36).toUpperCase().slice(-6)}`,
        placedAt: new Date().toISOString(),
        customer: { name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim() },
        payment: PAYMENTS.find((p) => p.id === pay).label,
        lines: t.lines.map((l) => ({ name: l.product.name, qty: l.qty, price: l.product.price })),
        subtotal: t.subtotal, delivery: t.delivery, total: t.total,
      };
      useGame.getState().setLastOrder(order);
      useCart.getState().clear();
      sfx.success();
      setBusy(false);
      useGame.setState({ panel: 'confirm' });
    }, 900);
  };

  if (t.count === 0) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()} className="glass-strong w-full max-w-md rounded-3xl p-8 text-center">
        <Package size={44} className="mx-auto mb-3 opacity-60" /><h2 className="text-xl font-bold">Nothing to check out</h2><p className="mt-1 text-sm text-white/65">Add some items to your cart first.</p>
        <button className="btn-green mt-5" onClick={() => closePanel()}>Back to the store</button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}
      onClick={(e) => e.stopPropagation()} className="glass-strong flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <button onClick={() => openPanel('cart')} className="rounded-full bg-white/10 p-2 hover:bg-white/20" aria-label="Back to cart"><ArrowLeft size={18} /></button>
        <h2 className="text-xl font-bold">Checkout</h2>
        <button onClick={() => closePanel()} className="ml-auto rounded-full bg-white/10 p-2 hover:bg-white/20" aria-label="Close"><X size={18} /></button>
      </div>
      <div className="scroll-thin grid flex-1 gap-6 overflow-y-auto p-5 md:grid-cols-5" style={{ touchAction: 'pan-y' }}>
        <div className="space-y-4 md:col-span-3">
          <Field f={f} set={set} err={err} k="name" label="Full name" ph="Jane Appleseed" />
          <Field f={f} set={set} err={err} k="phone" label="Phone number" ph="+1 555 123 4567" type="tel" />
          <Field f={f} set={set} err={err} k="address" label="Delivery address" ph="123 Market Street, Apt 4B, Springfield" area />
          <div>
            <span className="mb-1.5 block text-xs font-medium text-white/65">Payment method</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {PAYMENTS.map(({ id, label, sub, icon: I }) => (
                <button key={id} onClick={() => { sfx.click(); setPay(id); }} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${pay === id ? 'border-fresh-400 bg-fresh-500/15' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                  <I size={22} className={pay === id ? 'text-fresh-300' : 'text-white/60'} />
                  <div><div className="text-sm font-semibold">{label}</div><div className="text-[11px] text-white/55">{sub}</div></div>
                  {pay === id && <Check size={16} className="ml-auto text-fresh-300" />}
                </button>
              ))}
            </div>
            {pay === 'card' && <div className="mt-3"><Field f={f} set={set} err={err} k="card" label="Demo card number" ph="4242 4242 4242 4242" /></div>}
          </div>
          <p className="flex items-start gap-2 text-[11px] leading-snug text-white/45"><Lock size={13} className="mt-0.5 shrink-0" /> This is a prototype: orders are simulated and nothing is charged or sent. No real payment or order processing happens without a backend integration.</p>
        </div>
        <div className="md:col-span-2">
          <div className="rounded-2xl bg-white/5 p-4">
            <h3 className="mb-3 font-semibold">Order summary</h3>
            <div className="scroll-thin max-h-56 space-y-2 overflow-y-auto pr-1">
              {t.lines.map(({ product: p, qty }) => (
                <div key={p.id} className="flex items-center gap-2 text-sm"><span className="w-6 text-white/50 tabular-nums">{qty}×</span><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="tabular-nums">{money(p.price * qty)}</span></div>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
              <Row label="Subtotal" value={money(t.subtotal)} />
              <Row label="Delivery" value={t.delivery ? money(t.delivery) : 'Free'} />
              <div className="flex items-baseline justify-between pt-1 text-xl font-extrabold"><span>Total</span><span className="text-fresh-300">{money(t.total)}</span></div>
            </div>
            <button disabled={busy} onClick={submit} className="btn-green mt-4 w-full !py-3 text-base disabled:opacity-60">
              {busy ? 'Placing order…' : (<><Truck size={18} /> Place Order</>)}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ----------------------------- CONFIRMATION --------------------------- */
function ConfirmPanel() {
  const o = useGame((s) => s.lastOrder);
  if (!o) return null;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', damping: 20 }}
      onClick={(e) => e.stopPropagation()} className="glass-strong scroll-thin max-h-full w-full max-w-md overflow-y-auto rounded-3xl p-7 text-center" style={{ touchAction: 'pan-y' }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: 'spring', damping: 10 }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-fresh-500 shadow-glow"><Check size={44} strokeWidth={3} /></motion.div>
      <h2 className="mt-4 text-2xl font-extrabold">Order placed!</h2>
      <p className="text-sm text-white/65">Thanks, {o.customer.name.split(' ')[0]}. Your simulated order <b className="text-fresh-300">{o.id}</b> is confirmed.</p>
      <div className="mt-5 space-y-1.5 rounded-2xl bg-white/5 p-4 text-left text-sm">
        <Row label="Items" value={o.lines.reduce((s, l) => s + l.qty, 0)} />
        <Row label="Payment" value={o.payment} />
        <Row label="Deliver to" value={<span className="max-w-[12rem] truncate inline-block align-bottom">{o.customer.address}</span>} />
        <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold"><span>Total</span><span className="text-fresh-300">{money(o.total)}</span></div>
      </div>
      <p className="mt-3 text-[11px] text-white/40">Prototype only — no real order was placed and nothing was charged.</p>
      <button className="btn-green mt-5 w-full" onClick={() => closePanel()}>Continue shopping</button>
    </motion.div>
  );
}

export default function Panels() {
  const panel = useGame((s) => s.panel);
  const show = ['product', 'cart', 'checkout', 'confirm'].includes(panel);
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`${backdrop} ${panel === 'cart' ? '!justify-end !items-stretch !p-0 sm:!p-0' : ''}`}
          onClick={() => closePanel()}>
          {panel === 'product' && <ProductPanel key="p" />}
          {panel === 'cart' && <CartPanel key="c" />}
          {panel === 'checkout' && <CheckoutPanel key="k" />}
          {panel === 'confirm' && <ConfirmPanel key="o" />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
