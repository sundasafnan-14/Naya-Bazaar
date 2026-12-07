import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { interactables, occluders, input } from '../store/playerState';
import { useGame } from '../store/useStore';
import { PRODUCT_MAP, money } from '../data/products';
import { interact } from '../lib/actions';
import { sfx } from '../audio/sound';

const REACH = 4.6;

/**
 * Casts a ray every other frame from the crosshair (pointer-locked / touch) or the
 * mouse cursor (unlocked) and publishes what is under it. A glowing outline marks
 * the hovered product instance.
 */
export default function Interaction() {
  const { camera, gl } = useThree();
  const marker = useRef();
  const frame = useRef(0);
  const targets = useRef([]);
  const lastSig = useRef(-1);
  const rc = useMemo(() => { const r = new THREE.Raycaster(); r.far = REACH; return r; }, []);
  const v2 = useMemo(() => new THREE.Vector2(), []);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const scl = useMemo(() => new THREE.Vector3(), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), []);
  const lastHoverKey = useRef('');

  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  useFrame(({ pointer }) => {
    const g = useGame.getState();
    const active = g.phase === 'playing' && g.panel === 'none' && !g.paused;
    if (!active) {
      if (g.hover) g.setHover(null);
      if (marker.current) marker.current.visible = false;
      return;
    }
    const tap = input.tap;
    frame.current++;
    if (!tap && frame.current % 2) return;

    const sig = interactables.size * 1000 + occluders.size;
    if (sig !== lastSig.current) { lastSig.current = sig; targets.current = [...interactables, ...occluders]; }

    const center = g.locked || g.isTouch;
    if (tap) v2.set(tap.x, tap.y); else if (center) v2.set(0, 0); else v2.set(pointer.x, pointer.y);
    rc.setFromCamera(v2, camera);
    const hit = rc.intersectObjects(targets.current, false)[0];

    let next = null;
    if (hit && !hit.object.userData.occluder) {
      const ud = hit.object.userData;
      if (ud.pid && hit.instanceId !== undefined) {
        const p = PRODUCT_MAP[ud.pid];
        next = { kind: 'product', id: ud.pid, label: p.name, price: money(p.price), instanceId: hit.instanceId, mesh: hit.object };
      } else if (ud.kind === 'checkout') next = { kind: 'checkout', id: 'checkout', label: 'Self-Checkout' };
    }

    if (tap) { input.tap = null; if (next) { g.setHover(next ? { kind: next.kind, id: next.id, label: next.label } : null); interact(); } }

    const key = next ? `${next.kind}:${next.id}:${next.instanceId ?? ''}` : '';
    if (key !== lastHoverKey.current) {
      lastHoverKey.current = key;
      g.setHover(next ? { kind: next.kind, id: next.id, label: next.label, price: next.price } : null);
      if (next) sfx.hover();
      if (!center) document.body.style.cursor = next ? 'pointer' : '';
      if (marker.current) {
        if (next?.mesh) {
          next.mesh.getMatrixAt(next.instanceId, m4);
          m4.decompose(pos, quat, scl);
          marker.current.position.copy(pos); marker.current.quaternion.copy(quat);
          marker.current.scale.copy(scl).multiplyScalar(1.12).addScalar(0.012);
          marker.current.visible = true;
        } else if (next?.kind === 'checkout') {
          marker.current.visible = false;
        } else marker.current.visible = false;
      }
    }
  });

  return (
    <lineSegments ref={marker} geometry={edges} visible={false} renderOrder={20}>
      <lineBasicMaterial color="#8dff5a" transparent opacity={0.95} depthTest={false} toneMapped={false} />
    </lineSegments>
  );
}
