import { useEffect, useRef } from 'react';
import { Hand } from 'lucide-react';
import { input } from '../store/playerState';
import { useGame } from '../store/useStore';
import { interact } from '../lib/actions';

/** Virtual joystick (left), drag-to-look (anywhere else) and tap-to-interact. */
export default function TouchControls() {
  const base = useRef(); const knob = useRef();
  const hover = useGame((s) => s.hover);
  const near = useGame((s) => s.nearEntrance && !s.inside);
  const panel = useGame((s) => s.panel);
  const paused = useGame((s) => s.paused);

  useEffect(() => {
    const R = 52;
    let joyId = null, lookId = null, last = null, lookStart = null, startT = 0;
    const el = document.querySelector('canvas');
    const joyCenter = () => { const r = base.current.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const setKnob = (dx, dy) => { knob.current.style.transform = `translate(${dx}px, ${dy}px)`; };
    const inBase = (t) => { const [cx, cy] = joyCenter(); return Math.hypot(t.clientX - cx, t.clientY - cy) < 90; };

    const onStart = (e) => {
      if (useGame.getState().panel !== 'none' || useGame.getState().paused) return;
      for (const t of e.changedTouches) {
        if (joyId === null && base.current && inBase(t)) { joyId = t.identifier; continue; }
        if (lookId === null && e.target === el) { lookId = t.identifier; last = [t.clientX, t.clientY]; lookStart = [t.clientX, t.clientY]; startT = performance.now(); }
      }
    };
    const onMove = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyId) {
          const [cx, cy] = joyCenter(); let dx = t.clientX - cx, dy = t.clientY - cy; const d = Math.hypot(dx, dy);
          if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
          setKnob(dx, dy); input.joyX = dx / R; input.joyY = -dy / R;
        } else if (t.identifier === lookId && last) {
          input.lookDX += (t.clientX - last[0]) * 0.0042; input.lookDY += (t.clientY - last[1]) * 0.0042; last = [t.clientX, t.clientY];
        }
      }
      if (joyId !== null || lookId !== null) e.preventDefault();
    };
    const onEnd = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyId) { joyId = null; input.joyX = 0; input.joyY = 0; setKnob(0, 0); }
        if (t.identifier === lookId) {
          const moved = Math.hypot(t.clientX - lookStart[0], t.clientY - lookStart[1]);
          if (moved < 10 && performance.now() - startT < 350) {
            input.tap = { x: (t.clientX / window.innerWidth) * 2 - 1, y: -(t.clientY / window.innerHeight) * 2 + 1 };
          }
          lookId = null; last = null;
        }
      }
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd); window.addEventListener('touchcancel', onEnd);
    return () => { window.removeEventListener('touchstart', onStart); window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onEnd); window.removeEventListener('touchcancel', onEnd); input.joyX = 0; input.joyY = 0; };
  }, []);

  if (panel !== 'none' || paused) return null;
  const canInteract = !!hover || near;
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div ref={base} className="pointer-events-auto absolute bottom-[max(2rem,env(safe-area-inset-bottom))] left-[max(2rem,env(safe-area-inset-left))] h-32 w-32 rounded-full border border-white/25 bg-white/10" style={{ touchAction: 'none' }}>
        <div ref={knob} className="absolute left-1/2 top-1/2 -ml-8 -mt-8 h-16 w-16 rounded-full bg-white/50 shadow-lg" />
      </div>
      <button onTouchStart={(e) => { e.stopPropagation(); interact(); }} onClick={() => interact()}
        className={`pointer-events-auto absolute bottom-[max(7rem,calc(env(safe-area-inset-bottom)+6rem))] right-[max(1.5rem,env(safe-area-inset-right))] flex h-16 w-16 items-center justify-center rounded-full border-2 transition ${canInteract ? 'border-fresh-300 bg-fresh-500/70 shadow-glow' : 'border-white/25 bg-white/10'}`} aria-label="Interact">
        <Hand size={26} />
      </button>
    </div>
  );
}
