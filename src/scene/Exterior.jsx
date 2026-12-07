import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { BOLLARDS, PLANTERS, CART_CORRAL, LAMPS, TREES, CARS, BIN } from '../data/layout';
import { pavingTexture, asphaltTexture, grassTexture, skyTexture, glowTexture } from '../lib/textures';
import { useTiled, useShared } from './shared';
import { CartInstances } from './Carts';
import { useSettings } from '../store/useStore';
import { mulberry32 } from '../data/layout';

/* ------------------------------ sky ----------------------------------- */
function Sky() {
  const tex = useShared('sky', skyTexture);
  const ref = useRef();
  useFrame(({ camera }) => { ref.current?.position.copy(camera.position); });
  return (
    <mesh ref={ref} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[420, 48, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  );
}

/* far skyline silhouettes to make the dusk feel like a real place */
function Skyline() {
  const ref = useRef();
  useLayoutEffect(() => {
    const rng = mulberry32(44);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2;
      const r = 200 + rng() * 40;
      const h = 12 + rng() * 38; const w = 10 + rng() * 18;
      o.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r); o.scale.set(w, h, w); o.rotation.y = rng(); o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
      c.setHSL(0.72, 0.25, 0.1 + rng() * 0.05); ref.current.setColorAt(i, c);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 70]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#ffffff" fog={false} />
    </instancedMesh>
  );
}

/* ------------------------------ ground -------------------------------- */
function Ground() {
  const quality = useSettings((s) => s.quality);
  const paving = useTiled('paving', pavingTexture, 20, 4.5);
  const pavingFlat = useTiled('paving', pavingTexture, 20, 4.5);
  const asphalt = useTiled('asphalt', asphaltTexture, 40, 11);
  const grass = useTiled('grass', grassTexture, 90, 90);
  const lines = useRef();

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    let i = 0;
    const put = (x, z, w, d) => { o.position.set(x, 0.012, z); o.scale.set(w, 1, d); o.rotation.set(0, 0, 0); o.updateMatrix(); lines.current.setMatrixAt(i++, o.matrix); };
    for (const rowZ of [25.2, 31.6]) for (let x = -34; x <= 34.01; x += 3.4) put(x, rowZ, 0.12, 5.3);
    // lane markings
    for (let x = -36; x < 36; x += 5) put(x, 19.2, 2.4, 0.14);
    for (let x = -36; x < 36; x += 5) put(x, 28.4, 2.4, 0.14);
    lines.current.count = i;
    lines.current.instanceMatrix.needsUpdate = true;
  }, []);

  const plazaProps = { map: paving, color: '#9a98a2', metalness: 0.25, roughness: 0.35 };
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial map={grass} roughness={1} color="#8fa08f" />
      </mesh>
      {/* plaza (wet pavers). Reflections only on high quality. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 9]} receiveShadow>
        <planeGeometry args={[80, 18]} />
        {quality === 'high' ? (
          <MeshReflectorMaterial
            {...plazaProps}
            blur={[260, 80]} resolution={768} mixBlur={1.1} mixStrength={5.5} mixContrast={1.15}
            depthScale={0.6} minDepthThreshold={0.6} maxDepthThreshold={1.6} mirror={0.55}
          />
        ) : (
          <meshStandardMaterial map={pavingFlat} color="#a9a7b0" roughness={0.38} metalness={0.2} envMapIntensity={1.4} />
        )}
      </mesh>
      {/* parking lot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 29.6]} receiveShadow>
        <planeGeometry args={[80, 22.4]} />
        <meshStandardMaterial map={asphalt} roughness={0.55} metalness={0.15} envMapIntensity={0.8} color="#bbbbc2" />
      </mesh>
      {/* kerb between plaza and lot */}
      <mesh position={[0, 0.07, 18.1]} castShadow receiveShadow><boxGeometry args={[80, 0.16, 0.35]} /><meshStandardMaterial color="#8d8b92" roughness={0.7} /></mesh>
      <instancedMesh ref={lines} args={[undefined, undefined, 200]} frustumCulled={false}>
        <boxGeometry args={[1, 0.01, 1]} />
        <meshStandardMaterial color="#e8e6dd" roughness={0.6} />
      </instancedMesh>
      {/* accessible walkway strip + lime inlay leading to the doors */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 9.2]}>
        <planeGeometry args={[0.14, 18.2]} /><meshBasicMaterial color="#7dff3a" transparent opacity={0.22} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* --------------------------- street lamps ----------------------------- */
function Lamps() {
  const glow = useShared('glow', glowTexture);
  return (
    <group>
      {LAMPS.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 3.6, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 7.2, 10]} /><meshStandardMaterial color="#202326" metalness={0.7} roughness={0.4} /></mesh>
          <mesh position={[0.5, 7.15, 0]} castShadow><boxGeometry args={[1.1, 0.07, 0.07]} /><meshStandardMaterial color="#202326" metalness={0.7} roughness={0.4} /></mesh>
          <mesh position={[1.0, 7.08, 0]}><boxGeometry args={[0.7, 0.1, 0.32]} /><meshStandardMaterial color="#fff2d8" emissive="#ffc783" emissiveIntensity={3} toneMapped={false} /></mesh>
          <mesh position={[1.0, 7.0, 0]} renderOrder={4}>
            <planeGeometry args={[4, 4]} />
            <meshBasicMaterial map={glow} color="#ffb870" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} />
          </mesh>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.2, 0.26, 0.4, 10]} /><meshStandardMaterial color="#202326" metalness={0.6} roughness={0.5} /></mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------- trees -------------------------------- */
function Trees() {
  const trunk = useRef();
  const leaves = useRef();
  useLayoutEffect(() => {
    const rng = mulberry32(31);
    const o = new THREE.Object3D(); const c = new THREE.Color();
    let n = 0;
    TREES.forEach(([x, z, s], ti) => {
      o.position.set(x, 1.4 * s, z); o.scale.set(0.2 * s, 2.8 * s, 0.2 * s); o.rotation.set(0, 0, 0); o.updateMatrix(); trunk.current.setMatrixAt(ti, o.matrix);
      const blobs = [[0, 3.9, 0, 1.9], [0.9, 3.2, 0.3, 1.4], [-0.8, 3.3, -0.4, 1.5], [0.2, 4.9, -0.2, 1.3], [-0.2, 3.1, 0.9, 1.3]];
      blobs.forEach(([bx, by, bz, br]) => {
        o.position.set(x + bx * s, by * s, z + bz * s); o.scale.setScalar(br * s); o.rotation.set(rng(), rng(), rng()); o.updateMatrix();
        leaves.current.setMatrixAt(n, o.matrix); c.setHSL(0.27 + rng() * 0.06, 0.45, 0.14 + rng() * 0.08); leaves.current.setColorAt(n, c); n++;
      });
    });
    trunk.current.instanceMatrix.needsUpdate = true; leaves.current.instanceMatrix.needsUpdate = true; leaves.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <group>
      <instancedMesh ref={trunk} args={[undefined, undefined, TREES.length]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.5, 0.8, 1, 8]} /><meshStandardMaterial color="#3d2b1f" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, TREES.length * 5]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#ffffff" roughness={0.85} flatShading />
      </instancedMesh>
    </group>
  );
}

/* ------------------------- planters + bollards ------------------------ */
function Planters() {
  const bush = useRef();
  const bollards = useRef();
  useLayoutEffect(() => {
    const rng = mulberry32(17);
    const o = new THREE.Object3D(); const c = new THREE.Color(); let n = 0;
    for (const p of PLANTERS) {
      for (let i = 0; i < 16; i++) {
        const x = p.cx - p.w / 2 + 0.3 + (i / 15) * (p.w - 0.6) + (rng() - 0.5) * 0.3; const r = 0.35 + rng() * 0.3;
        o.position.set(x, 0.75 + rng() * 0.15, p.cz + (rng() - 0.5) * 0.5); o.scale.set(r, r * 0.9, r); o.rotation.set(rng(), rng(), rng()); o.updateMatrix();
        bush.current.setMatrixAt(n, o.matrix); c.setHSL(0.28 + rng() * 0.07, 0.5, 0.15 + rng() * 0.1); bush.current.setColorAt(n, c); n++;
      }
    }
    bush.current.instanceMatrix.needsUpdate = true; bush.current.instanceColor.needsUpdate = true;
    BOLLARDS.forEach(([x, z], i) => { o.position.set(x, 0.45, z); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.updateMatrix(); bollards.current.setMatrixAt(i, o.matrix); });
    bollards.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      {PLANTERS.map((p, i) => (
        <group key={i} position={[p.cx, 0, p.cz]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow><boxGeometry args={[p.w, 0.7, p.d]} /><meshStandardMaterial color="#3a3d42" roughness={0.6} metalness={0.2} /></mesh>
          <mesh position={[0, 0.72, 0]}><boxGeometry args={[p.w - 0.1, 0.06, p.d - 0.1]} /><meshStandardMaterial color="#2a1e15" roughness={1} /></mesh>
          <mesh position={[0, 0.05, p.d / 2 + 0.01]}><boxGeometry args={[p.w, 0.04, 0.02]} /><meshBasicMaterial color="#7dff3a" toneMapped={false} /></mesh>
        </group>
      ))}
      <instancedMesh ref={bush} args={[undefined, undefined, PLANTERS.length * 16]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={bollards} args={[undefined, undefined, BOLLARDS.length]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.13, 0.13, 0.9, 12]} /><meshStandardMaterial color="#8a8f94" metalness={0.8} roughness={0.3} />
      </instancedMesh>
      {BOLLARDS.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.78, z]}><cylinderGeometry args={[0.135, 0.135, 0.05, 12]} /><meshBasicMaterial color="#9dff7a" toneMapped={false} /></mesh>
      ))}
    </group>
  );
}

/* -------------------------------- cars -------------------------------- */
function Cars() {
  return (
    <group>
      {CARS.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]} rotation={[0, c.ry, 0]}>
          <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[1.9, 0.62, 4.4]} /><meshStandardMaterial color={c.color} metalness={0.7} roughness={0.28} envMapIntensity={1.3} /></mesh>
          <mesh position={[0, 1.12, -0.15]} castShadow><boxGeometry args={[1.62, 0.52, 2.3]} /><meshStandardMaterial color={c.color} metalness={0.7} roughness={0.28} envMapIntensity={1.3} /></mesh>
          <mesh position={[0, 1.13, -0.15]}><boxGeometry args={[1.64, 0.4, 2.1]} /><meshStandardMaterial color="#10161c" metalness={0.9} roughness={0.08} envMapIntensity={1.6} /></mesh>
          {[[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]].map(([x, z], k) => (
            <mesh key={k} position={[x, 0.33, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.33, 0.33, 0.26, 14]} /><meshStandardMaterial color="#15171a" roughness={0.8} /></mesh>
          ))}
          {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 0.7, 2.21]}><boxGeometry args={[0.4, 0.14, 0.04]} /><meshStandardMaterial color="#fff6d8" emissive="#fff0c0" emissiveIntensity={1.4} toneMapped={false} /></mesh>)}
          {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.75, -2.21]}><boxGeometry args={[0.4, 0.12, 0.04]} /><meshStandardMaterial color="#ff2a2a" emissive="#ff1a1a" emissiveIntensity={1.2} toneMapped={false} /></mesh>)}
        </group>
      ))}
    </group>
  );
}

/* ------------------------- props near entrance ------------------------ */
function CartCorral() {
  const transforms = useMemo(() => {
    const t = [];
    for (let i = 0; i < CART_CORRAL.n; i++) t.push({ p: [CART_CORRAL.cx - CART_CORRAL.w / 2 + 0.7 + i * 0.95, 0.01 + i * 0.002, CART_CORRAL.cz], ry: Math.PI / 2 + (i % 2 ? 0.03 : -0.02), s: 1.05 });
    return t;
  }, []);
  return (
    <group>
      <CartInstances transforms={transforms} castShadow />
      {/* corral rails */}
      <mesh position={[CART_CORRAL.cx, 0.75, CART_CORRAL.cz - 0.82]}><boxGeometry args={[CART_CORRAL.w + 0.3, 0.05, 0.05]} /><meshStandardMaterial color="#4b5258" metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[CART_CORRAL.cx, 0.45, CART_CORRAL.cz - 0.82]}><boxGeometry args={[CART_CORRAL.w + 0.3, 0.05, 0.05]} /><meshStandardMaterial color="#4b5258" metalness={0.8} roughness={0.35} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[CART_CORRAL.cx + s * (CART_CORRAL.w / 2 + 0.1), 0.5, CART_CORRAL.cz - 0.82]}><boxGeometry args={[0.06, 1, 0.06]} /><meshStandardMaterial color="#4b5258" metalness={0.8} roughness={0.35} /></mesh>)}
      <mesh position={[CART_CORRAL.cx, 1.4, CART_CORRAL.cz - 0.82]}><boxGeometry args={[3, 0.5, 0.05]} /><meshStandardMaterial color="#1f6f3a" roughness={0.5} /></mesh>
    </group>
  );
}

function Bin() {
  return (
    <group position={[BIN.x, 0, BIN.z]}>
      <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.7, 1.1, 0.7]} /><meshStandardMaterial color="#d7ddd6" roughness={0.6} metalness={0.1} /></mesh>
      <mesh position={[0, 1.12, 0]}><boxGeometry args={[0.74, 0.07, 0.74]} /><meshStandardMaterial color="#3a8f4a" roughness={0.6} /></mesh>
      <mesh position={[0, 0.8, 0.355]}><boxGeometry args={[0.4, 0.12, 0.01]} /><meshStandardMaterial color="#222" /></mesh>
    </group>
  );
}

export default function Exterior() {
  return (
    <group>
      <Sky />
      <Skyline />
      <Ground />
      <Lamps />
      <Trees />
      <Planters />
      <Cars />
      <CartCorral />
      <Bin />
    </group>
  );
}
