import { AnimatePresence, motion } from 'framer-motion';
import { Play, Volume2, VolumeX, Home, X, Keyboard } from 'lucide-react';
import { useGame, useSettings } from '../store/useStore';
import { CATEGORIES } from '../data/products';
import { resumeGame, closePanel, teleportTo } from '../lib/actions';
import { sfx } from '../audio/sound';
import { CatIcon } from './common';

const Toggle = ({ on, onChange }) => (
  <button role="switch" aria-checked={on} onClick={() => { sfx.click(); onChange(!on); }} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-fresh-500' : 'bg-white/20'}`}>
    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
  </button>
);
const Line = ({ label, children }) => <div className="flex items-center justify-between gap-4 py-2.5"><span className="text-sm text-white/80">{label}</span>{children}</div>;

export function PauseMenu() {
  const paused = useGame((s) => s.paused);
  const s = useSettings();
  const set = s.setSetting;
  return (
    <AnimatePresence>
      {paused && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.93, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="glass-strong scroll-thin max-h-full w-full max-w-md overflow-y-auto rounded-3xl p-6" style={{ touchAction: 'pan-y' }}>
            <div className="flex items-center"><h2 className="text-2xl font-extrabold">Paused</h2><button className="ml-auto rounded-full bg-white/10 p-2 hover:bg-white/20" onClick={resumeGame} aria-label="Close"><X size={18} /></button></div>
            <button onClick={resumeGame} className="btn-green mt-4 w-full !py-3"><Play size={18} /> Resume shopping</button>
            <div className="mt-5 divide-y divide-white/10 rounded-2xl bg-white/5 px-4">
              <Line label="Mute all sound">{s.muted ? <VolumeX size={18} className="text-white/50" /> : <Volume2 size={18} className="text-fresh-300" />}<Toggle on={s.muted} onChange={(v) => set('muted', v)} /></Line>
              <Line label="Volume"><input type="range" min="0" max="1" step="0.05" value={s.volume} onChange={(e) => set('volume', +e.target.value)} className="w-36 accent-fresh-500" /></Line>
              <Line label="Store ambience"><Toggle on={s.ambience} onChange={(v) => set('ambience', v)} /></Line>
              <Line label="Look sensitivity"><input type="range" min="0.4" max="2.2" step="0.1" value={s.sensitivity} onChange={(e) => set('sensitivity', +e.target.value)} className="w-36 accent-fresh-500" /></Line>
              <Line label="Mini-map"><Toggle on={s.showMap} onChange={(v) => set('showMap', v)} /></Line>
              <Line label="Graphics quality">
                <div className="flex overflow-hidden rounded-lg border border-white/15 text-xs">
                  {['low', 'medium', 'high'].map((q) => <button key={q} onClick={() => { sfx.click(); set('quality', q); }} className={`px-3 py-1.5 capitalize transition ${s.quality === q ? 'bg-fresh-600 font-semibold' : 'hover:bg-white/10'}`}>{q}</button>)}
                </div>
              </Line>
            </div>
            <div className="mt-4 rounded-2xl bg-white/5 p-4 text-xs text-white/65">
              <div className="mb-2 flex items-center gap-2 font-semibold text-white/85"><Keyboard size={14} /> Controls</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1"><span><b>W A S D</b> move</span><span><b>Mouse</b> look</span><span><b>E / click</b> interact</span><span><b>Shift</b> run</span><span><b>M</b> store map</span><span><b>N</b> mute</span><span><b>Esc</b> pause</span></div>
            </div>
            <button onClick={() => { useGame.setState({ paused: false }); teleportTo('entrance'); }} className="btn-ghost mt-4 w-full"><Home size={16} /> Jump to store entrance</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Directory() {
  const open = useGame((s) => s.panel === 'directory');
  const inside = useGame((s) => s.inside);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]" onClick={() => closePanel()}>
          <motion.div initial={{ scale: 0.94, y: 14 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} onClick={(e) => e.stopPropagation()} className="glass-strong scroll-thin max-h-full w-full max-w-xl overflow-y-auto rounded-3xl p-4 sm:p-6" style={{ touchAction: 'pan-y' }}>
            <div className="flex items-center"><div><h2 className="text-xl font-extrabold">Store directory</h2><p className="text-xs text-white/55">Jump straight to any section</p></div><button className="ml-auto rounded-full bg-white/10 p-2 hover:bg-white/20" onClick={() => closePanel()} aria-label="Close"><X size={18} /></button></div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => { sfx.select(); teleportTo(c.id); }} className="group flex flex-col items-start gap-2 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left transition hover:border-fresh-400/60 hover:bg-white/10">
                  <CatIcon name={c.icon} size={24} style={{ color: c.color }} />
                  <span className="text-sm font-semibold leading-tight">{c.name}</span>
                </button>
              ))}
              <button onClick={() => { sfx.select(); teleportTo('checkout'); }} className="flex flex-col items-start gap-2 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left transition hover:border-fresh-400/60 hover:bg-white/10">
                <CatIcon name="ShoppingCart" size={24} className="text-fresh-300" /><span className="text-sm font-semibold">Checkout</span>
              </button>
            </div>
            {!inside && <p className="mt-3 text-xs text-white/45">Tip: you’ll be teleported inside the store.</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
