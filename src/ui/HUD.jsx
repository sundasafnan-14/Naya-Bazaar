import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingCart, Volume2, VolumeX, Map as MapIcon, Settings, Check, TriangleAlert } from 'lucide-react';
import { useGame, useCart, useSettings, cartTotals } from '../store/useStore';
import { CATEGORY_MAP } from '../data/products';
import { SHELF_UNITS, ISLANDS, ISLAND_SIZE, CHECKOUTS, STORE, unitBounds, SECTION_TARGETS } from '../data/layout';
import { player } from '../store/playerState';
import { openPanel, toggleDirectory, walkIntoStore, releaseLock } from '../lib/actions';
import { sfx } from '../audio/sound';
import { CatIcon } from './common';

function Crosshair() {
  const hover = useGame((s) => s.hover);
  const locked = useGame((s) => s.locked);
  const isTouch = useGame((s) => s.isTouch);
  if (!(locked || isTouch)) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className={`rounded-full transition-all duration-150 ${hover ? 'h-5 w-5 border-2 border-fresh-300 bg-fresh-400/30 shadow-glow' : 'h-1.5 w-1.5 bg-white/80'}`} />
    </div>
  );
}

function HoverTip() {
  const hover = useGame((s) => s.hover);
  const locked = useGame((s) => s.locked);
  const isTouch = useGame((s) => s.isTouch);
  return (
    <AnimatePresence>
      {hover && (
        <div key={hover.id} className={`pointer-events-none absolute inset-x-0 z-10 flex justify-center px-3 ${locked || isTouch ? 'top-[56%]' : 'bottom-24'}`}>
        <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div className="glass flex max-w-full items-center gap-3 rounded-2xl px-4 py-2.5">
            <div>
              <div className="text-sm font-semibold leading-tight">{hover.label}</div>
              {hover.price && <div className="text-xs text-fresh-300 font-semibold">{hover.price}</div>}
            </div>
            {!isTouch && <div className="flex items-center gap-1.5 text-xs text-white/70"><span className="kbd !h-6 !min-w-[1.4rem] !text-xs">E</span> {hover.kind === 'checkout' ? 'Checkout' : 'View'}</div>}
          </div>
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function EntrancePrompt() {
  const near = useGame((s) => s.nearEntrance);
  const inside = useGame((s) => s.inside);
  const isTouch = useGame((s) => s.isTouch);
  const panel = useGame((s) => s.panel);
  const paused = useGame((s) => s.paused);
  const show = near && !inside && panel === 'none' && !paused;
  return (
    <AnimatePresence>
      {show && (
        <div className="pointer-events-none absolute inset-x-0 top-[56%] z-10 flex justify-center px-3">
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          onClick={() => walkIntoStore()}
          className="pointer-events-auto glass flex items-center gap-3 rounded-2xl px-5 py-3 text-base font-medium sm:px-6 sm:text-lg">
          {isTouch ? 'Tap to Enter' : (<>Press <span className="kbd">E</span> to Enter</>)}
        </motion.button>
        </div>
      )}
    </AnimatePresence>
  );
}

function SectionBanner() {
  const section = useGame((s) => s.sectionBanner);
  const clear = useGame((s) => s.clearBanner);
  useEffect(() => { if (!section) return; const t = setTimeout(clear, 2800); return () => clearTimeout(t); }, [section, clear]);
  const cat = CATEGORY_MAP[section];
  const label = cat?.name || (section === 'checkout' ? 'Checkout' : section === 'entrance' ? 'Welcome to Naya Bazaar' : null);
  return (
    <AnimatePresence mode="wait">
      {label && (
        <div key={section} className="pointer-events-none absolute inset-x-0 top-[7.75rem] flex justify-center px-4 sm:top-6">
        <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="max-w-full">
          <div className="glass flex items-center gap-2.5 rounded-2xl border-fresh-400/40 px-4 py-2 shadow-glow sm:gap-3 sm:px-5 sm:py-2.5">
            {cat && <CatIcon name={cat.icon} size={22} style={{ color: cat.color }} className="shrink-0" />}
            <span className="truncate text-base font-semibold sm:text-lg">{label}</span>
          </div>
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function MiniMap() {
  const ref = useRef();
  const show = useSettings((s) => s.showMap);
  const rot = useRef(0);
  useEffect(() => {
    if (!show) return;
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d');
    const S = 150, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = S * dpr; cv.height = S * dpr; ctx.scale(dpr, dpr);
    // world → map: the whole store fits; rotate so "up" is where you look
    const scale = 1.5; let raf;
    let lastDraw = 0;
    const draw = (now = 0) => {
      raf = requestAnimationFrame(draw);
      if (now - lastDraw < 50) return; // ~20 fps is plenty for a mini-map
      lastDraw = now;
      const yaw = player.yaw;
      ctx.clearRect(0, 0, S, S);
      ctx.save(); ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(8,16,12,.82)'; ctx.fillRect(0, 0, S, S);
      ctx.translate(S / 2, S / 2); ctx.rotate(yaw); ctx.scale(scale, scale); ctx.translate(-player.x, -player.z);
      // floor
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(-STORE.halfW, -STORE.depth, STORE.halfW * 2, STORE.depth);
      ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fillRect(-40, 0, 80, 40);
      ctx.strokeStyle = 'rgba(125,255,58,.7)'; ctx.lineWidth = 0.6; ctx.strokeRect(-STORE.halfW, -STORE.depth, STORE.halfW * 2, STORE.depth);
      ctx.fillStyle = '#7dff3a'; ctx.fillRect(-3, -0.5, 6, 1);
      const rectFor = (cx, cz, w, d, col) => { ctx.fillStyle = col; ctx.fillRect(cx - w / 2, cz - d / 2, w, d); };
      SHELF_UNITS.forEach((u) => { const b = unitBounds(u); rectFor(b.cx, b.cz, b.w, b.d, CATEGORY_MAP[u.category].color + 'cc'); });
      ISLANDS.forEach((i) => rectFor(i.cx, i.cz, ISLAND_SIZE.w, ISLAND_SIZE.d, CATEGORY_MAP[i.style === 'bakery' ? 'bakery' : 'produce'].color + 'cc'));
      CHECKOUTS.forEach((k) => rectFor(k.cx, k.cz, k.w, k.d, '#ffffff99'));
      ctx.restore();
      // player marker
      ctx.save(); ctx.translate(S / 2, S / 2);
      ctx.fillStyle = '#7dff3a'; ctx.shadowColor = '#7dff3a'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6, 7); ctx.lineTo(0, 3.5); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill(); ctx.restore();
      // compass
      ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(yaw); ctx.font = '600 10px Poppins, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [['N', 0, '#fff'], ['E', Math.PI / 2, 'rgba(255,255,255,.7)'], ['S', Math.PI, 'rgba(255,255,255,.7)'], ['W', -Math.PI / 2, 'rgba(255,255,255,.7)']].forEach(([t, a, c]) => {
        ctx.save(); ctx.rotate(a); ctx.translate(0, -(S / 2 - 10)); ctx.rotate(-a - yaw); ctx.fillStyle = c; ctx.fillText(t, 0, 0); ctx.restore();
      });
      ctx.restore();
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [show]);
  if (!show) return null;
  return (
    <button onClick={() => toggleDirectory()} title="Store directory (M)" aria-label="Store map"
      className="pointer-events-auto absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] h-[96px] w-[96px] rounded-full border border-white/15 shadow-glass min-[400px]:h-[120px] min-[400px]:w-[120px] md:h-[150px] md:w-[150px]">
      <canvas ref={ref} style={{ width: '100%', height: '100%' }} className="rounded-full" />
    </button>
  );
}

function CartButton() {
  const items = useCart((s) => s.items);
  const { count, total } = cartTotals(items);
  const prev = useRef(count);
  const ctl = useRef();
  useEffect(() => { if (count > prev.current && ctl.current) { ctl.current.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 350 }); } prev.current = count; }, [count]);
  return (
    <button ref={ctl} onClick={() => { sfx.click(); openPanel('cart'); }} className="pointer-events-auto absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] glass flex items-center gap-2.5 rounded-2xl px-3 py-2.5 transition hover:border-fresh-400/60 sm:gap-3 sm:px-4 sm:py-3" aria-label="Open cart">
      <div className="relative">
        <ShoppingCart size={24} />
        {count > 0 && <span className="absolute -right-2.5 -top-2.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold">{count}</span>}
      </div>
      <div className="text-left leading-tight">
        <div className="text-[11px] text-white/60">Your Cart</div>
        <div className="text-sm font-semibold tabular-nums">${total.toFixed(2)}</div>
      </div>
    </button>
  );
}

function TopLeft() {
  const muted = useSettings((s) => s.muted);
  const set = useSettings((s) => s.setSetting);
  const btn = 'pointer-events-auto glass flex h-10 w-10 items-center justify-center gap-2 rounded-xl text-sm font-medium transition hover:bg-white/15 sm:h-11 sm:w-11 xl:w-auto xl:px-3.5';
  const label = (t) => <span className="hidden xl:inline">{t}</span>;
  return (
    <div className="absolute left-[max(1rem,env(safe-area-inset-left))] top-[max(1rem,env(safe-area-inset-top))] flex gap-2">
      <button className={btn} aria-label="Settings" title="Pause / settings (Esc)" onClick={() => { sfx.click(); useGame.setState({ paused: true }); releaseLock(); }}><Settings size={20} />{label('Settings')}</button>
      <button className={btn} aria-label="Store directory" title="Store directory (M)" onClick={() => toggleDirectory()}><MapIcon size={20} />{label('Directory')}</button>
      <button className={btn} aria-label={muted ? 'Unmute' : 'Mute'} title={(muted ? 'Unmute' : 'Mute') + ' (N)'} onClick={() => set('muted', !muted)}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}{label(muted ? 'Sound off' : 'Sound on')}</button>
    </div>
  );
}

function Hints() {
  const isTouch = useGame((s) => s.isTouch);
  const locked = useGame((s) => s.locked);
  const inside = useGame((s) => s.inside);
  const phase = useGame((s) => s.phase);
  const panel = useGame((s) => s.panel);
  if (isTouch || phase !== 'playing' || panel !== 'none') return null;
  return (
    <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/80">
      <div className="glass flex items-center gap-2 rounded-xl px-3 py-2">
        {!locked ? <span>Click the scene to look around</span> : (
          <>
            <span>Use</span>{['W', 'A', 'S', 'D'].map((k) => <span key={k} className="kbd !h-6 !min-w-[1.4rem] !text-xs">{k}</span>)}<span>to move</span>
            <span className="mx-1 opacity-40">•</span><span className="kbd !h-6 !text-xs">E</span><span>interact</span>
            <span className="mx-1 opacity-40">•</span><span className="kbd !h-6 !text-xs">Shift</span><span>run</span>
            {inside && <><span className="mx-1 opacity-40">•</span><span className="kbd !h-6 !text-xs">M</span><span>map</span></>}
          </>
        )}
      </div>
    </div>
  );
}

function Toast() {
  const t = useGame((s) => s.toast);
  const isTouch = useGame((s) => s.isTouch);
  return (
    <AnimatePresence>
      {t && (
        <div key={t.id} className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center px-4 ${isTouch ? 'top-[11.5rem] sm:top-[7.5rem]' : 'bottom-24'}`}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <div className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-glass ${t.tone === 'warn' ? 'bg-amber-400 text-ink-900' : 'bg-fresh-600 text-white'}`}>
            {t.tone === 'warn' ? <TriangleAlert size={16} /> : <Check size={16} />}{t.text}
          </div>
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function FadeOverlay() {
  const ref = useRef();
  useEffect(() => { let raf; const tick = () => { raf = requestAnimationFrame(tick); if (ref.current) ref.current.style.opacity = player.fade; }; tick(); return () => cancelAnimationFrame(raf); }, []);
  return <div ref={ref} className="pointer-events-none absolute inset-0 bg-black opacity-0" />;
}

export default function HUD() {
  const panel = useGame((s) => s.panel);
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <FadeOverlay />
      <Crosshair />
      <HoverTip />
      <EntrancePrompt />
      <SectionBanner />
      <TopLeft />
      <MiniMap />
      <CartButton />
      <Hints />
      <Toast />
    </div>
  );
}
export { SECTION_TARGETS };
