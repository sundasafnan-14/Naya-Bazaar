import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { INTERIOR_LIGHTS } from '../data/layout';
import { doorState, player } from '../store/playerState';
import { useSettings } from '../store/useStore';

const LIGHT_COUNT = { low: 3, medium: 5, high: 6 };
const WARM = new THREE.Color('#ffe6c8');
const DUSK = new THREE.Color('#cdbfe8');
const LIGHT_I = { low: 62, medium: 46, high: 42 };

/** Dusk exterior + warm supermarket interior. Interior brightens when the doors open. */
export default function Lighting() {
  const quality = useSettings((s) => s.quality);
  const interior = useRef([]);
  const hemi = useRef();
  const moon = useRef();
  const amb = useRef();

  useFrame((_, dt) => {
    const open = doorState.open;
    const inside = player.z < -0.3 ? 1 : 0;
    const k = 0.72 + open * 0.28;
    interior.current.forEach((l) => { if (l) l.intensity = (l.userData.base ?? 70) * k; });
    // outdoor fill drops a little once you are inside, so the interior reads as warm
    const kk = Math.min(1, dt * 2);
    if (hemi.current) hemi.current.intensity += ((inside ? 0.4 : 0.5) - hemi.current.intensity) * kk;
    if (amb.current) {
      amb.current.intensity += ((inside ? 0.32 : 0.22) - amb.current.intensity) * kk;
      amb.current.color.lerp(inside ? WARM : DUSK, kk); // indoors the fill is warm shop-light, not purple dusk
    }
  });

  return (
    <>
      <fog attach="fog" args={['#2b2540', 55, 260]} />
      <ambientLight ref={amb} intensity={0.25} color="#cdbfe8" />
      <hemisphereLight ref={hemi} args={['#9aa6ff', '#2a2433', 0.5]} />
      <directionalLight
        ref={moon}
        position={[-40, 55, 60]}
        intensity={1.15}
        color="#ffcfa0"
        castShadow={quality !== 'low'}
        shadow-mapSize={quality === 'high' ? [2048, 2048] : [1024, 1024]}
        shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={55} shadow-camera-bottom={-55}
        shadow-camera-near={10} shadow-camera-far={220}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {/* entrance wash + door glow spilling onto the plaza */}
      <pointLight position={[0, 4.4, 3.2]} color="#9dff6a" intensity={55} distance={26} decay={2} />
      <pointLight position={[0, 2.4, -1.5]} color="#ffe2b0" intensity={60} distance={20} decay={2} />
      {INTERIOR_LIGHTS.filter((_, i) => i < LIGHT_COUNT[quality]).map((p, i) => (
        <pointLight
          key={i}
          ref={(l) => { interior.current[i] = l; if (l) l.userData.base = LIGHT_I[quality]; }}
          position={p}
          color="#ffe9c9"
          intensity={LIGHT_I[quality]}
          distance={30}
          decay={2}
        />
      ))}
      <Environment resolution={128} frames={1} background={false}>
        <color attach="background" args={['#2b2142']} />
        <Lightformer form="rect" intensity={2.2} color="#ff9a5c" position={[0, 6, -30]} scale={[60, 8, 1]} rotation-y={0} />
        <Lightformer form="rect" intensity={1.4} color="#8fa2ff" position={[0, 40, 0]} scale={[80, 80, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={3} color="#8dff5a" position={[0, 4, 12]} scale={[18, 4, 1]} rotation-y={Math.PI} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9a8" position={[-30, 8, 10]} scale={[20, 10, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9a8" position={[30, 8, 10]} scale={[20, 10, 1]} rotation-y={-Math.PI / 2} />
      </Environment>
    </>
  );
}
