import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STORE } from '../data/layout';
import { doorState } from '../store/playerState';
import {
  woodCladdingTexture, storeSignTexture, posterTexture, menuBoardTexture, glowTexture, floorTileTexture, ceilingTexture,
} from '../lib/textures';
import { useTiled, useShared, COLORS, glassProps } from './shared';

const ease = (t) => t * t * (3 - 2 * t);

function Glow({ position, size, color = '#8dff4d', opacity = 0.55, rotation }) {
  const tex = useShared('glow', glowTexture);
  return (
    <mesh position={position} rotation={rotation} renderOrder={5}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
}

/** Two glass panels that really slide apart (driven by doorState, set from proximity in Player) */
function SlidingDoors() {
  const left = useRef();
  const right = useRef();
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9d1d6', metalness: 0.9, roughness: 0.28 }), []);
  const lime = useMemo(() => new THREE.MeshBasicMaterial({ color: COLORS.lime, toneMapped: false }), []);

  useFrame((_, dt) => {
    const speed = 1 / 1.25;
    if (doorState.open < doorState.target) doorState.open = Math.min(doorState.target, doorState.open + dt * speed);
    else if (doorState.open > doorState.target) doorState.open = Math.max(doorState.target, doorState.open - dt * speed * 0.9);
    const e = ease(doorState.open);
    if (left.current) left.current.position.x = -1.5 - e * 3.0;
    if (right.current) right.current.position.x = 1.5 + e * 3.0;
  });

  const Panel = ({ refProp, x, side }) => (
    <group ref={refProp} position={[x, 0, -0.2]}>
      <mesh position={[0, 1.85, 0]}><boxGeometry args={[2.96, 3.7, 0.03]} /><meshStandardMaterial {...glassProps} opacity={0.2} /></mesh>
      {/* aluminium frame */}
      <mesh material={frame} position={[0, 3.66, 0]}><boxGeometry args={[3, 0.1, 0.1]} /></mesh>
      <mesh material={frame} position={[0, 0.06, 0]}><boxGeometry args={[3, 0.12, 0.1]} /></mesh>
      <mesh material={frame} position={[-1.46, 1.85, 0]}><boxGeometry args={[0.1, 3.7, 0.1]} /></mesh>
      <mesh material={frame} position={[1.46, 1.85, 0]}><boxGeometry args={[0.1, 3.7, 0.1]} /></mesh>
      {/* visibility bands + handle */}
      <mesh position={[0, 1.2, 0.02]}><boxGeometry args={[2.7, 0.07, 0.005]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.55} depthWrite={false} /></mesh>
      <mesh position={[0, 1.55, 0.02]}><boxGeometry args={[2.7, 0.03, 0.005]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} /></mesh>
      <mesh material={frame} position={[side * -1.3, 1.1, 0.07]}><boxGeometry args={[0.04, 0.6, 0.04]} /></mesh>
    </group>
  );

  return (
    <group>
      <Panel refProp={left} x={-1.5} side={1} />
      <Panel refProp={right} x={1.5} side={-1} />
      {/* top track + sensor housing */}
      <mesh position={[0, 3.82, -0.1]}><boxGeometry args={[12.5, 0.24, 0.5]} /><meshStandardMaterial color="#14171a" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 3.72, 0.17]}><boxGeometry args={[0.5, 0.06, 0.06]} /><meshBasicMaterial color="#38bdf8" toneMapped={false} /></mesh>
      {/* floor track */}
      <mesh position={[0, 0.01, -0.2]}><boxGeometry args={[12.5, 0.02, 0.12]} /><meshStandardMaterial color="#3b4045" metalness={0.8} roughness={0.35} /></mesh>
      {/* lime door-frame edge lights */}
      <mesh material={lime} position={[-3.06, 1.85, 0.05]}><boxGeometry args={[0.04, 3.7, 0.04]} /></mesh>
      <mesh material={lime} position={[3.06, 1.85, 0.05]}><boxGeometry args={[0.04, 3.7, 0.04]} /></mesh>
    </group>
  );
}

export default function Building() {
  const { halfW, depth, wallH } = STORE;
  const wood = useTiled('wood', woodCladdingTexture, 12, 1);
  const woodWing = useTiled('wood', woodCladdingTexture, 2, 1.4);
  const woodSide = useTiled('wood', woodCladdingTexture, 10, 1.6);
  const sign = useShared('sign', storeSignTexture);
  const poster = useShared('poster', posterTexture);
  const menu = useShared('menu', menuBoardTexture);

  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: COLORS.metal, metalness: 0.75, roughness: 0.35 }), []);
  const neon = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c6ff9f', emissive: '#7dff3a', emissiveIntensity: 3.2, toneMapped: false }), []);

  const mullionX = [-15, -12, -9, -6, 6, 9, 12, 15];
  const floorTex = useTiled('floor', floorTileTexture, (STORE.innerHalfW * 2) / 2.4, 41.4 / 2.4);
  const ceilTex = useTiled('ceiling', ceilingTexture, 24, 20);

  return (
    <group>
      {/* ---------------- exterior shell ---------------- */}
      <mesh position={[0, 7.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[halfW * 2 + 0.6, 5.2, 0.6]} />
        <meshStandardMaterial map={wood} roughness={0.7} color="#d3c0a8" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 21.15, 2.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.3, 5.2, 0.6]} />
          <meshStandardMaterial map={woodWing} roughness={0.7} color="#d3c0a8" />
        </mesh>
      ))}
      {/* side + back walls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * halfW, wallH / 2, -depth / 2]} castShadow receiveShadow>
          <boxGeometry args={[0.6, wallH, depth + 0.6]} />
          <meshStandardMaterial map={woodSide} roughness={0.75} color="#bba58b" />
        </mesh>
      ))}
      <mesh position={[0, wallH / 2, -depth]} castShadow receiveShadow>
        <boxGeometry args={[halfW * 2 + 0.6, wallH, 0.6]} />
        <meshStandardMaterial map={wood} roughness={0.75} color="#bba58b" />
      </mesh>
      {/* roof + parapet */}
      <mesh position={[0, wallH + 0.15, -depth / 2]} castShadow>
        <boxGeometry args={[halfW * 2 + 1.2, 0.3, depth + 1.2]} />
        <meshStandardMaterial color="#2a2d31" roughness={0.8} />
      </mesh>
      <mesh position={[0, wallH + 0.2, 0.55]} castShadow>
        <boxGeometry args={[halfW * 2 + 1.4, 0.55, 0.9]} />
        <meshStandardMaterial color="#222529" roughness={0.6} metalness={0.3} />
      </mesh>
      {/* entrance canopy */}
      <mesh position={[0, 5.32, 0.9]} castShadow>
        <boxGeometry args={[17, 0.14, 1.7]} />
        <meshStandardMaterial color="#1c1f22" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* ---------------- glass curtain wall ---------------- */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 10, 2.75, 0.02]}><boxGeometry args={[14, 4.9, 0.04]} /><meshStandardMaterial {...glassProps} /></mesh>
          <mesh position={[s * 10, 0.15, 0]} castShadow><boxGeometry args={[14, 0.3, 0.5]} /><meshStandardMaterial color="#26292d" roughness={0.5} metalness={0.4} /></mesh>
        </group>
      ))}
      {/* transom over the doors */}
      <mesh position={[0, 4.45, 0.02]}><boxGeometry args={[6, 1.5, 0.04]} /><meshStandardMaterial {...glassProps} /></mesh>
      <mesh material={metal} position={[0, 3.72, 0.05]}><boxGeometry args={[34, 0.1, 0.12]} /></mesh>
      <mesh material={metal} position={[0, 5.18, 0.05]}><boxGeometry args={[34, 0.12, 0.14]} /></mesh>
      {mullionX.map((x) => <mesh key={x} material={metal} position={[x, 2.75, 0.05]}><boxGeometry args={[0.1, 4.9, 0.12]} /></mesh>)}
      {[-17, -3.05, 3.05, 17].map((x) => <mesh key={x} material={metal} position={[x, 2.6, 0.05]}><boxGeometry args={[0.16, 5.2, 0.16]} /></mesh>)}

      <SlidingDoors />

      {/* ---------------- neon entrance frame ---------------- */}
      <mesh material={neon} position={[-8.2, 2.65, 0.4]}><boxGeometry args={[0.14, 5.3, 0.14]} /></mesh>
      <mesh material={neon} position={[8.2, 2.65, 0.4]}><boxGeometry args={[0.14, 5.3, 0.14]} /></mesh>
      <mesh material={neon} position={[0, 5.3, 0.4]}><boxGeometry args={[16.5, 0.14, 0.14]} /></mesh>
      <Glow position={[-8.2, 2.65, 0.55]} size={[2.2, 6.2]} opacity={0.35} />
      <Glow position={[8.2, 2.65, 0.55]} size={[2.2, 6.2]} opacity={0.35} />
      <Glow position={[0, 5.3, 0.55]} size={[17.5, 2.0]} opacity={0.4} />
      {/* light on the plaza in front of the entrance */}
      <Glow position={[0, 0.03, 4.2]} size={[17, 7]} opacity={0.18} rotation={[-Math.PI / 2, 0, 0]} />

      {/* ---------------- signage ---------------- */}
      <mesh position={[0, 7.95, 0.33]} castShadow><boxGeometry args={[14.7, 4.5, 0.1]} /><meshStandardMaterial color="#5a4630" roughness={0.6} /></mesh>
      <mesh position={[0, 7.95, 0.39]}>
        <planeGeometry args={[14.4, 4.24]} />
        <meshBasicMaterial map={sign} transparent toneMapped={false} fog={false} />
      </mesh>
      <Glow position={[0, 7.95, 0.3]} size={[20, 8]} opacity={0.2} color="#ffb766" />
      <mesh position={[-21.2, 2.75, 0.34]}><boxGeometry args={[4.5, 4.8, 0.06]} /><meshStandardMaterial color="#17191b" roughness={0.5} /></mesh>
      <mesh position={[-21.2, 2.75, 0.38]}><planeGeometry args={[4.2, 4.5]} /><meshStandardMaterial map={poster} emissiveMap={poster} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.5} /></mesh>
      <mesh position={[21.2, 2.75, 0.33]}><boxGeometry args={[3.4, 5.0, 0.08]} /><meshStandardMaterial color="#16181a" roughness={0.5} /></mesh>
      <mesh position={[21.2, 2.75, 0.38]}><planeGeometry args={[3.25, 4.87]} /><meshBasicMaterial map={menu} toneMapped={false} /></mesh>
      {/* uplighters on the facade */}
      {[-14, -6, 6, 14, -21, 21].map((x) => (
        <group key={x} position={[x, 5.0, 0.6]}>
          <mesh><cylinderGeometry args={[0.07, 0.07, 0.18, 8]} /><meshStandardMaterial color="#222" metalness={0.8} roughness={0.3} /></mesh>
        </group>
      ))}

      {/* ---------------- interior shell ---------------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -(0.3 + 41.7) / 2]} receiveShadow>
        <planeGeometry args={[STORE.innerHalfW * 2, 41.4]} />
        <meshStandardMaterial map={floorTex} color="#b4a58b" roughness={0.42} metalness={0.06} envMapIntensity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, STORE.ceilH, -(0.3 + 41.7) / 2]}>
        <planeGeometry args={[STORE.innerHalfW * 2, 41.4]} />
        <meshStandardMaterial map={ceilTex} roughness={0.9} />
      </mesh>
      {/* interior wall surfaces */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (STORE.innerHalfW + 0.005), STORE.ceilH / 2, -21]} rotation={[0, -s * Math.PI / 2, 0]}>
          <planeGeometry args={[41.4, STORE.ceilH]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, STORE.ceilH / 2, STORE.innerBack + 0.005]}>
        <planeGeometry args={[STORE.innerHalfW * 2, STORE.ceilH]} />
        <meshStandardMaterial color={COLORS.cream} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 21.15, STORE.ceilH / 2, -0.32]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[7.9, STORE.ceilH]} />
          <meshStandardMaterial color={COLORS.cream} roughness={0.9} />
        </mesh>
      ))}
      {/* soffit above the glass line inside */}
      <mesh position={[0, 5.4, -0.32]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[50, 0.6]} />
        <meshStandardMaterial color="#d9d3c5" roughness={0.9} />
      </mesh>
      {/* baseboard */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (STORE.innerHalfW - 0.03), 0.1, -21]}><boxGeometry args={[0.06, 0.2, 41.4]} /><meshStandardMaterial color="#3b3f43" roughness={0.6} /></mesh>
      ))}
    </group>
  );
}
