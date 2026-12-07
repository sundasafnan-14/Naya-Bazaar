import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import Lighting from './Lighting';
import Exterior from './Exterior';
import Building from './Building';
import Interior from './Interior';
import Products from './Products';
import Player from './Player';
import Interaction from './Interaction';
import { useSettings, useGame } from '../store/useStore';

/** Portrait phones are tall and narrow: widen the vertical FOV so the horizontal view isn't tunnel-like. */
function ResponsiveFov() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(40)) / aspect));
    camera.fov = THREE.MathUtils.clamp(fov, 70, 95);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

/** Fires once after the first few frames have actually been rendered */
function Ready({ onReady }) {
  const n = useRef(0);
  useFrame(() => { if (n.current < 3 && ++n.current === 3) onReady?.(); });
  return null;
}

function Effects() {
  const quality = useSettings((s) => s.quality);
  if (quality === 'low') return null;
  return (
    <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
      <Bloom intensity={0.75} luminanceThreshold={0.92} luminanceSmoothing={0.25} mipmapBlur />
      <Vignette eskil={false} offset={0.25} darkness={0.55} />
    </EffectComposer>
  );
}

export default function Scene({ onReady }) {
  const quality = useSettings((s) => s.quality);
  const dpr = quality === 'high' ? [1, 1.75] : quality === 'medium' ? [1, 1.4] : [1, 1];
  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={dpr}
      camera={{ fov: 70, near: 0.08, far: 700, position: [0, 2.1, 20] }}
      gl={{ antialias: quality !== 'high', powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.95 }}
      onCreated={(state) => { const { gl } = state; onReady?.(); if (window.__fm) { window.__fm.gl = gl; window.__fm.r3f = state; } gl.outputColorSpace = THREE.SRGBColorSpace; gl.shadowMap.type = THREE.PCFSoftShadowMap; }}
    >
      <Suspense fallback={null}>
        <Lighting />
        <Exterior />
        <Building />
        <Interior />
        <Products />
        <Player />
        <Interaction />
        <Effects />
        <Ready onReady={onReady} />
        <ResponsiveFov />
      </Suspense>
    </Canvas>
  );
}
