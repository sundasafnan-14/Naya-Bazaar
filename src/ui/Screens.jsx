import { useEffect } from 'react';
import Logo from './Logo';
import { motion } from 'framer-motion';
import { MousePointer2, Keyboard, Home, TriangleAlert } from 'lucide-react';
import { useGame } from '../store/useStore';
import { startGame } from '../lib/actions';

export function Loader() {
  const p = useGame((s) => s.loadProgress);
  return (
    <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-ink-900">
      <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(circle at 50% 40%, rgba(63,209,58,.25), transparent 60%)' }} />
      <Logo size={112} className="animate-floaty drop-shadow-[0_8px_30px_rgba(242,138,28,.35)]" />
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight"><span className="text-fresh-400">Naya</span> <span className="text-orange-400">Bazaar</span></h1>
      <p className="mt-1 text-white/60 text-sm">Preparing your store…</p>
      <div className="mt-6 h-2 w-64 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-fresh-600 to-fresh-300 transition-[width] duration-200" style={{ width: `${Math.round(p * 100)}%` }} />
      </div>
      <p className="mt-2 text-xs tabular-nums text-white/50">{Math.round(p * 100)}%</p>
    </motion.div>
  );
}

export function Welcome() {
  const isTouch = useGame((s) => s.isTouch);
  useEffect(() => {
    const onKey = (e) => { if (e.code === 'KeyE' || e.code === 'Enter') startGame(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
      className="absolute inset-0 z-40 flex flex-col items-center justify-end pb-[6vh] bg-gradient-to-t from-black/70 via-black/10 to-transparent">
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 0.8 }} className="px-6 text-center">
        <h1 className="text-3xl sm:text-6xl font-extrabold tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,.6)]">Welcome to <span className="text-fresh-400">Naya</span> <span className="text-orange-400">Bazaar</span></h1>
        <p className="mt-2 text-base sm:text-xl text-white/85">Your 3D Grocery Shopping Experience</p>
        <button onClick={startGame} className="group mt-7 inline-flex items-center gap-3 rounded-2xl glass-strong px-6 py-3.5 text-lg font-semibold transition hover:border-fresh-400/60 hover:shadow-glow animate-floaty">
          {isTouch ? <span>Tap to Enter</span> : (<><span>PRESS</span><span className="kbd !h-8 !min-w-[2rem] !text-base">E</span><span>TO ENTER</span></>)}
        </button>
        {!isTouch && (
          <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/70">
            <span className="inline-flex items-center gap-2"><Keyboard size={16} /> WASD to move</span>
            <span className="inline-flex items-center gap-2"><MousePointer2 size={16} /> Mouse to look</span>
            <span className="inline-flex items-center gap-2"><Home size={16} /> Walk up to the entrance</span>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export function NoWebGL() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink-900 p-8 text-center">
      <TriangleAlert className="h-12 w-12 text-amber-400" />
      <h1 className="mt-4 text-2xl font-bold">3D graphics aren’t available</h1>
      <p className="mt-2 max-w-md text-white/70">Naya Bazaar needs WebGL to render the virtual store. Please enable hardware acceleration in your browser settings, or try a recent version of Chrome, Edge, Firefox or Safari.</p>
      <button className="btn-green mt-6" onClick={() => location.reload()}>Try again</button>
    </div>
  );
}
