import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SHELF_UNITS, SHELF_LEVELS, ISLANDS, ISLAND_SIZE, CHECKOUTS, PLANTS, SIGNS, INDOOR_CART_BAYS, STORE, mulberry32,
} from '../data/layout';
import { PRODUCT_MAP, money } from '../data/products';
import { sectionSignTexture, welcomeMatTexture, chevronTexture, textTexture, roundRect, makeCanvas, toTexture, font } from '../lib/textures';
import { getShared } from '../lib/textures';
import { occluders, interactables } from '../store/playerState';
import { COLORS, glassProps, useShared } from './shared';
import { CartInstances } from './Carts';

const trackOccluder = (o) => {
  if (!o) return;
  o.userData.occluder = true;
  occluders.add(o);
  return () => occluders.delete(o);
};

/* ------------------------------ shelves ------------------------------- */
const shelfMat = new THREE.MeshStandardMaterial({ color: COLORS.shelf, roughness: 0.5, metalness: 0.35 });
const shelfDark = new THREE.MeshStandardMaterial({ color: COLORS.shelfDark, roughness: 0.6, metalness: 0.4 });
const limeMat = new THREE.MeshBasicMaterial({ color: COLORS.lime, toneMapped: false });
const white = new THREE.MeshStandardMaterial({ color: '#f3f5f4', roughness: 0.45, metalness: 0.15 });

function GondolaFrame({ u }) {
  const { len, depth, sides } = u;
  const double = sides.length === 2;
  const H = 2.62;
  const spineZ = double ? 0 : -depth / 2 + 0.025;
  return (
    <group position={[u.cx, 0, u.cz]} rotation={[0, u.rot, 0]}>
      <mesh material={shelfDark} position={[0, 0.07, 0]}><boxGeometry args={[len, 0.14, depth]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={white} position={[s * (len / 2 - 0.03), H / 2, 0]}><boxGeometry args={[0.06, H, depth]} /></mesh>)}
      <mesh ref={trackOccluder} material={shelfMat} position={[0, H / 2, spineZ]}><boxGeometry args={[len, H, 0.05]} /></mesh>
      {SHELF_LEVELS.map((y) => (
        <group key={y}>
          <mesh material={shelfMat} position={[0, y - 0.0175, 0]}><boxGeometry args={[len - 0.12, 0.035, depth - 0.04]} /></mesh>
          {sides.map((s) => (
            <group key={s}>
              <mesh material={white} position={[0, y - 0.045, s * (depth / 2 - 0.012)]}><boxGeometry args={[len - 0.12, 0.07, 0.014]} /></mesh>
              <mesh material={limeMat} position={[0, y - 0.075, s * (depth / 2 - 0.004)]}><boxGeometry args={[len - 0.12, 0.012, 0.004]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* header cap */}
      <mesh material={white} position={[0, H + 0.1, 0]}><boxGeometry args={[len, 0.2, depth + 0.02]} /></mesh>
      {sides.map((s) => <mesh key={s} material={limeMat} position={[0, H + 0.02, s * (depth / 2 + 0.012)]}><boxGeometry args={[len, 0.03, 0.006]} /></mesh>)}
      {/* end-cap graphic */}
      {double && [-1, 1].map((s) => <mesh key={s} position={[s * (len / 2 + 0.002), 1.25, 0]} rotation={[0, s * Math.PI / 2, 0]}><planeGeometry args={[depth - 0.1, 0.5]} /><meshBasicMaterial color="#1f6f3a" toneMapped={false} /></mesh>)}
    </group>
  );
}

function FridgeFrame({ u }) {
  const { len, depth } = u;
  const doors = 4;
  const dw = len / doors;
  const front = depth / 2;
  const innerMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e6f1f7', roughness: 0.4, metalness: 0.2, emissive: u.cold, emissiveIntensity: 0.18 }), [u.cold]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.1, envMapIntensity: 2.2, depthWrite: false }), []);
  const light = useMemo(() => new THREE.MeshBasicMaterial({ color: u.cold, toneMapped: false }), [u.cold]);
  return (
    <group position={[u.cx, 0, u.cz]}>
      <mesh ref={trackOccluder} material={innerMat} position={[0, 1.4, -front + 0.03]}><boxGeometry args={[len, 2.8, 0.06]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={white} position={[s * (len / 2 - 0.04), 1.4, 0]}><boxGeometry args={[0.08, 2.8, depth]} /></mesh>)}
      <mesh material={shelfDark} position={[0, 0.09, 0]}><boxGeometry args={[len, 0.18, depth]} /></mesh>
      <mesh material={white} position={[0, 2.95, 0]}><boxGeometry args={[len, 0.4, depth]} /></mesh>
      <mesh material={limeMat} position={[0, 2.78, front + 0.005]}><boxGeometry args={[len, 0.03, 0.01]} /></mesh>
      <mesh material={innerMat} position={[0, 2.7, 0]}><boxGeometry args={[len - 0.1, 0.05, depth - 0.04]} /></mesh>
      {[0.25, 0.85, 1.45, 2.05].map((y) => <mesh key={y} material={innerMat} position={[0, y - 0.015, -0.04]}><boxGeometry args={[len - 0.14, 0.03, depth - 0.12]} /></mesh>)}
      <mesh material={light} position={[0, 2.62, front - 0.18]}><boxGeometry args={[len - 0.4, 0.04, 0.12]} /></mesh>
      {/* doors */}
      {Array.from({ length: doors }, (_, i) => {
        const x = -len / 2 + dw * (i + 0.5);
        return (
          <group key={i} position={[x, 0, front + 0.005]}>
            <mesh material={glass} position={[0, 1.4, 0]}><boxGeometry args={[dw - 0.06, 2.5, 0.02]} /></mesh>
            <mesh material={shelfDark} position={[-dw / 2 + 0.03, 1.4, 0.01]}><boxGeometry args={[0.06, 2.55, 0.05]} /></mesh>
            <mesh material={shelfDark} position={[0, 2.67, 0.01]}><boxGeometry args={[dw, 0.07, 0.05]} /></mesh>
            <mesh material={shelfDark} position={[0, 0.2, 0.01]}><boxGeometry args={[dw, 0.07, 0.05]} /></mesh>
            <mesh material={shelfMat} position={[dw / 2 - 0.17, 1.4, 0.06]}><boxGeometry args={[0.03, 0.9, 0.03]} /></mesh>
          </group>
        );
      })}
      <mesh material={shelfDark} position={[len / 2 - 0.0, 1.4, front + 0.015]}><boxGeometry args={[0.06, 2.55, 0.05]} /></mesh>
    </group>
  );
}

function Shelves() {
  return (
    <group>
      {SHELF_UNITS.map((u) => (u.kind === 'fridge' ? <FridgeFrame key={u.id} u={u} /> : <GondolaFrame key={u.id} u={u} />))}
    </group>
  );
}

/* ----------------------------- display islands ------------------------ */
function PriceSign({ product, position }) {
  const tex = useMemo(() => {
    const [c, g] = makeCanvas(512, 160);
    roundRect(g, 4, 4, 504, 152, 22); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2fbf3a'; g.stroke();
    g.fillStyle = '#143d1f'; g.font = font(700, 50); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(product.name, 28, 58);
    g.fillStyle = '#d62828'; g.font = font(800, 54); g.fillText(money(product.price), 28, 114);
    g.fillStyle = '#6b7280'; g.font = font(500, 32); g.fillText(product.unit || '', 214, 116);
    return toTexture(c);
  }, [product]);
  return (
    <mesh position={position} rotation={[-0.35, 0, 0]}>
      <planeGeometry args={[0.78, 0.245]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

function Islands() {
  const { w, d, tableH, crateW, crateD, crateH } = ISLAND_SIZE;
  const tableMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4a3524', roughness: 0.7 }), []);
  const crateMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b98655', roughness: 0.75 }), []);
  const fillMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2b1d12', roughness: 1 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1f6f3a', roughness: 0.5 }), []);
  return (
    <group>
      {ISLANDS.map((isl) => (
        <group key={isl.id} position={[isl.cx, 0, isl.cz]}>
          <mesh material={tableMat} position={[0, (tableH - 0.08) / 2, 0]}><boxGeometry args={[w, tableH - 0.08, d - 0.1]} /></mesh>
          <mesh material={trim} position={[0, tableH - 0.04, 0]}><boxGeometry args={[w + 0.06, 0.08, d]} /></mesh>
          <mesh material={limeMat} position={[0, 0.08, d / 2 - 0.04]}><boxGeometry args={[w - 0.2, 0.02, 0.01]} /></mesh>
          {isl.products.map((pid, i) => {
            const x = (i - 1) * (crateW + 0.1);
            return (
              <group key={pid} position={[x, 0, 0]}>
                <mesh material={fillMat} position={[0, tableH + crateH - 0.075, 0]}><boxGeometry args={[crateW - 0.06, 0.02, crateD - 0.06]} /></mesh>
                <mesh material={crateMat} position={[0, tableH + (crateH - 0.06) / 2, 0]}><boxGeometry args={[crateW, crateH - 0.06, crateD]} /></mesh>
                <mesh material={fillMat} position={[0, tableH + crateH - 0.06, 0]}><boxGeometry args={[crateW - 0.12, 0.01, crateD - 0.12]} /></mesh>
                {/* rim slats */}
                <mesh material={crateMat} position={[0, tableH + crateH - 0.03, crateD / 2 - 0.02]}><boxGeometry args={[crateW + 0.03, 0.06, 0.05]} /></mesh>
                <mesh material={crateMat} position={[0, tableH + crateH - 0.03, -crateD / 2 + 0.02]}><boxGeometry args={[crateW + 0.03, 0.06, 0.05]} /></mesh>
                <mesh material={crateMat} position={[-crateW / 2 + 0.02, tableH + crateH - 0.03, 0]}><boxGeometry args={[0.05, 0.06, crateD]} /></mesh>
                <mesh material={crateMat} position={[crateW / 2 - 0.02, tableH + crateH - 0.03, 0]}><boxGeometry args={[0.05, 0.06, crateD]} /></mesh>
                <PriceSign product={PRODUCT_MAP[pid]} position={[0, tableH + crateH + 0.09, crateD / 2 + 0.02]} />
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------ checkout ------------------------------ */
function CheckoutScreen({ position }) {
  const ref = useRef();
  const tex = useMemo(() => {
    const [c, g] = makeCanvas(512, 320);
    const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#12331d'); gr.addColorStop(1, '#0a1d11');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#7dff3a'; g.font = font(700, 54); g.textAlign = 'center'; g.fillText('Self Checkout', 256, 100);
    g.fillStyle = '#fff'; g.font = font(500, 36); g.fillText('Tap or press E', 256, 170);
    roundRect(g, 120, 214, 272, 70, 35); g.fillStyle = '#22a94a'; g.fill();
    g.fillStyle = '#fff'; g.font = font(700, 38); g.fillText('Pay now', 256, 262);
    return toTexture(c);
  }, []);
  useLayoutEffect(() => {
    const m = ref.current; m.userData.kind = 'checkout'; interactables.add(m);
    return () => interactables.delete(m);
  }, []);
  return (
    <mesh ref={ref} position={position} rotation={[-0.45, 0, 0]}>
      <boxGeometry args={[0.62, 0.4, 0.05]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

function Checkouts() {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e7efe9', roughness: 0.45, metalness: 0.1 }), []);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: '#23282c', roughness: 0.3, metalness: 0.5 }), []);
  const belt = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0c0d0e', roughness: 0.9 }), []);
  return (
    <group>
      {CHECKOUTS.map((k) => (
        <group key={k.id} position={[k.cx, 0, k.cz]}>
          <mesh material={body} position={[0, 0.47, 0]}><boxGeometry args={[k.w, 0.94, k.d]} /></mesh>
          <mesh material={limeMat} position={[0, 0.25, k.d / 2 + 0.003]}><boxGeometry args={[k.w - 0.2, 0.04, 0.005]} /></mesh>
          <mesh material={top} position={[0, 0.96, 0]}><boxGeometry args={[k.w + 0.06, 0.04, k.d + 0.06]} /></mesh>
          <mesh material={belt} position={[-0.6, 0.99, 0]}><boxGeometry args={[k.w * 0.55, 0.02, 0.62]} /></mesh>
          {/* till + screen */}
          <mesh material={top} position={[1.35, 1.12, 0.1]}><boxGeometry args={[0.5, 0.28, 0.4]} /></mesh>
          <CheckoutScreen position={[1.35, 1.42, 0.12]} />
          <mesh material={top} position={[1.35, 1.25, -0.05]}><boxGeometry args={[0.1, 0.3, 0.1]} /></mesh>
          {/* scanner glass */}
          <mesh position={[0.55, 0.985, 0.12]}><boxGeometry args={[0.32, 0.01, 0.22]} /><meshBasicMaterial color="#ff2a2a" toneMapped={false} /></mesh>
          {/* bag rack */}
          <mesh material={top} position={[-k.w / 2 - 0.06, 0.95, 0.1]}><boxGeometry args={[0.04, 0.5, 0.04]} /></mesh>
        </group>
      ))}
    </group>
  );
}

/* -------------------------------- signs ------------------------------- */
function Signs() {
  return (
    <group>
      {SIGNS.map((s, i) => {
        const tex = getShared(`sec-${s.cat}`, () => sectionSignTexture(s.cat));
        const w = s.wall ? 6.4 : 4.6;
        const h = w / 4;
        if (s.wall) {
          return (
            <mesh key={i} position={[s.x, 4.15, STORE.innerBack + 0.04]}>
              <planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          );
        }
        return (
          <group key={i} position={[s.x, s.y, s.z]}>
            {[-1, 1].map((k) => <mesh key={k} position={[k * (w / 2 - 0.4), (STORE.ceilH - s.y) / 2 + h / 2, 0]}><cylinderGeometry args={[0.012, 0.012, STORE.ceilH - s.y - h / 2 + 0.0, 6]} /><meshStandardMaterial color="#a8b0b5" metalness={0.8} roughness={0.3} /></mesh>)}
            <mesh position={[0, 0, 0.03]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
            <mesh position={[0, 0, -0.03]} rotation={[0, Math.PI, 0]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
            <mesh><boxGeometry args={[w + 0.04, h + 0.04, 0.05]} /><meshStandardMaterial color="#111" roughness={0.6} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------- plants ------------------------------- */
function Plants() {
  const leafRef = useRef();
  useLayoutEffect(() => {
    const rng = mulberry32(5);
    const o = new THREE.Object3D(); const c = new THREE.Color(); let n = 0;
    PLANTS.forEach(([x, z]) => {
      for (let i = 0; i < 14; i++) {
        const a = rng() * Math.PI * 2; const r = rng() * 0.28; const h = 0.8 + rng() * 0.9;
        o.position.set(x + Math.cos(a) * r, 0.6 + h / 2, z + Math.sin(a) * r);
        o.rotation.set((rng() - 0.5) * 0.9, a, (rng() - 0.5) * 0.9);
        o.scale.set(0.16 + rng() * 0.12, h, 0.03); o.updateMatrix();
        leafRef.current.setMatrixAt(n, o.matrix); c.setHSL(0.3 + rng() * 0.05, 0.55, 0.2 + rng() * 0.12); leafRef.current.setColorAt(n, c); n++;
      }
    });
    leafRef.current.instanceMatrix.needsUpdate = true; leafRef.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <group>
      {PLANTS.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.3, 0.22, 0.6, 14]} /><meshStandardMaterial color="#ece8de" roughness={0.5} /></mesh>
          <mesh position={[0, 0.58, 0]}><cylinderGeometry args={[0.27, 0.27, 0.04, 14]} /><meshStandardMaterial color="#2b1d12" roughness={1} /></mesh>
        </group>
      ))}
      <instancedMesh ref={leafRef} args={[undefined, undefined, PLANTS.length * 14]} frustumCulled={false}>
        <sphereGeometry args={[0.5, 8, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.7} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  );
}

/* --------------------------- ceiling & floor detail ------------------- */
function Ceiling() {
  const strips = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D(); let i = 0;
    for (const x of [-18, -9, 0, 9, 18]) for (let z = -3.5; z > -41; z -= 4.5) { o.position.set(x, STORE.ceilH - 0.04, z); o.updateMatrix(); strips.current.setMatrixAt(i++, o.matrix); }
    strips.current.count = i; strips.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      <instancedMesh ref={strips} args={[undefined, undefined, 80]} frustumCulled={false}>
        <boxGeometry args={[3.6, 0.05, 0.45]} /><meshBasicMaterial color="#fff4e2" toneMapped={false} />
      </instancedMesh>
      {[-10, -22, -34].map((z) => (
        <mesh key={z} position={[0, STORE.ceilH - 0.22, z]}><boxGeometry args={[49, 0.3, 0.55]} /><meshStandardMaterial color="#c9ccd0" roughness={0.6} metalness={0.3} /></mesh>
      ))}
      {[-16, -28, -39].map((z) => (
        <mesh key={z} position={[0, STORE.ceilH - 0.12, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 49, 10]} /><meshStandardMaterial color="#9aa1a7" metalness={0.8} roughness={0.35} /></mesh>
      ))}
    </group>
  );
}

function FloorDetail() {
  const mat = useShared('welcome', welcomeMatTexture);
  const chev = useShared('chevron', chevronTexture);
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((m, i) => { if (m) m.material.opacity = 0.15 + 0.85 * Math.max(0, Math.sin(t * 2.6 - i * 0.9)); });
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -1.9]}><planeGeometry args={[5, 1.25]} /><meshStandardMaterial map={mat} roughness={0.9} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -3.8 - i * 1.1]}>
          <planeGeometry args={[1.5, 0.75]} />
          <meshBasicMaterial map={chev} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {/* soft contact shadows under shelves / islands / counters */}
      {SHELF_UNITS.map((u) => {
        const rot = Math.abs(Math.sin(u.rot)) > 0.5;
        return (
          <mesh key={u.id} rotation={[-Math.PI / 2, 0, 0]} position={[u.cx, 0.006, u.cz]}>
            <planeGeometry args={[(rot ? u.depth : u.len) + 0.9, (rot ? u.len : u.depth) + 0.9]} />
            <meshBasicMaterial color="#000" transparent opacity={0.16} depthWrite={false} />
          </mesh>
        );
      })}
      {ISLANDS.map((i) => <mesh key={i.id} rotation={[-Math.PI / 2, 0, 0]} position={[i.cx, 0.006, i.cz]}><planeGeometry args={[ISLAND_SIZE.w + 0.8, ISLAND_SIZE.d + 0.8]} /><meshBasicMaterial color="#000" transparent opacity={0.16} depthWrite={false} /></mesh>)}
      {CHECKOUTS.map((i) => <mesh key={i.id} rotation={[-Math.PI / 2, 0, 0]} position={[i.cx, 0.006, i.cz]}><planeGeometry args={[i.w + 0.8, i.d + 0.8]} /><meshBasicMaterial color="#000" transparent opacity={0.16} depthWrite={false} /></mesh>)}
    </group>
  );
}

function IndoorCarts() {
  const transforms = useMemo(() => {
    const t = [];
    INDOOR_CART_BAYS.forEach((b) => { for (let i = 0; i < b.n; i++) t.push({ p: [b.x - 1.15 + i * 0.58, 0, b.z], ry: Math.PI / 2, s: 1.05 }); });
    return t;
  }, []);
  return <CartInstances transforms={transforms} />;
}

export default function Interior() {
  return (
    <group>
      <Shelves />
      <Islands />
      <Checkouts />
      <Signs />
      <Plants />
      <Ceiling />
      <FloorDetail />
      <IndoorCarts />
    </group>
  );
}
