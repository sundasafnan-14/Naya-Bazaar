import { Component, lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGame, useSettings } from './store/useStore';
import { preloadAssets } from './lib/textures';
import { Loader, Welcome, NoWebGL } from './ui/Screens';
import HUD from './ui/HUD';
import Panels from './ui/Panels';
import { PauseMenu, Directory } from './ui/Menus';
import TouchControls from './ui/TouchControls';

// the 3D engine (three.js + R3F) is its own lazily-loaded chunk
const Scene = lazy(() => import('./scene/Scene'));

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.error('Scene crashed:', e); }
  render() { return this.state.failed ? <NoWebGL /> : this.props.children; }
}

export default function App() {
  const phase = useGame((s) => s.phase);
  const isTouch = useGame((s) => s.isTouch);
  const [gl] = useState(hasWebGL);
  const [sceneReady, setSceneReady] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const quality = useSettings((s) => s.quality);

  useEffect(() => {
    if (!gl) return;
    let alive = true;
    preloadAssets((p) => alive && useGame.getState().setProgress(Math.min(0.9, p * 0.9))).then(() => alive && setAssetsReady(true));
    return () => { alive = false; };
  }, [gl]);

  // Phase leaves "loading" when textures are built and the scene has rendered its first frame
  useEffect(() => {
    if (assetsReady && sceneReady && useGame.getState().phase === 'loading') {
      useGame.getState().setProgress(1);
      setTimeout(() => useGame.getState().setPhase('welcome'), 350);
    }
  }, [assetsReady, sceneReady]);

  if (!gl) return <NoWebGL />;
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink-900">
      {assetsReady && (
        <Boundary>
          <Suspense fallback={null}>
            <div className="absolute inset-0" key={quality}><Scene onReady={() => setSceneReady(true)} /></div>
          </Suspense>
        </Boundary>
      )}
      {phase === 'playing' && <HUD />}
      {phase === 'playing' && isTouch && <TouchControls />}
      {phase === 'playing' && <Panels />}
      {phase === 'playing' && <Directory />}
      {phase === 'playing' && <PauseMenu />}
      <AnimatePresence>{phase === 'welcome' && <Welcome key="w" />}</AnimatePresence>
      <AnimatePresence>{phase === 'loading' && <Loader key="l" />}</AnimatePresence>
    </div>
  );
}
