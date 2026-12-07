import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wireGridTexture } from '../lib/textures';
import { useShared } from './shared';

/* Shopping cart geometry, merged once: a wire-mesh part (alpha-tested texture) and a solid part. */
let cartGeo = null;
function buildCart() {
  if (cartGeo) return cartGeo;
  const W = 0.56, L = 0.92, H = 0.46, Y0 = 0.5;
  const wire = [];
  const pl = (w, h, uvx, uvy, fn) => {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvx, uv.getY(i) * uvy);
    fn(g); wire.push(g.toNonIndexed());
  };
  pl(W, L, W / 0.14, L / 0.14, (g) => { g.rotateX(-Math.PI / 2); g.translate(0, Y0, 0); });
  pl(W + 0.1, H, W / 0.14, H / 0.14, (g) => { g.rotateY(Math.PI); g.translate(0, Y0 + H / 2, -L / 2 - 0.02); });
  pl(W + 0.1, H, W / 0.14, H / 0.14, (g) => { g.translate(0, Y0 + H / 2, L / 2 + 0.02); });
  pl(L, H, L / 0.14, H / 0.14, (g) => { g.rotateY(Math.PI / 2); g.translate(W / 2 + 0.03, Y0 + H / 2, 0); });
  pl(L, H, L / 0.14, H / 0.14, (g) => { g.rotateY(-Math.PI / 2); g.translate(-W / 2 - 0.03, Y0 + H / 2, 0); });
  const wireGeo = mergeGeometries(wire);

  const solids = [];
  const col = (g, hex) => {
    const c = new THREE.Color(hex); const n = g.attributes.position.count; const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    solids.push(g.toNonIndexed());
  };
  const bx = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); col(g, hex); };
  const cy = (r, h, x, y, z, hex, rz = false, rx = false) => { const g = new THREE.CylinderGeometry(r, r, h, 10); if (rz) g.rotateZ(Math.PI / 2); if (rx) g.rotateX(Math.PI / 2); g.translate(x, y, z); col(g, hex); };
  // lower tray rails
  bx(0.03, 0.03, L, -0.24, 0.24, 0, '#b8c0c6'); bx(0.03, 0.03, L, 0.24, 0.24, 0, '#b8c0c6');
  bx(0.5, 0.03, 0.03, 0, 0.24, -0.4, '#b8c0c6'); bx(0.5, 0.03, 0.03, 0, 0.24, 0.4, '#b8c0c6');
  // uprights
  bx(0.03, 0.3, 0.03, -0.26, 0.36, -0.44, '#b8c0c6'); bx(0.03, 0.3, 0.03, 0.26, 0.36, -0.44, '#b8c0c6');
  bx(0.03, 0.3, 0.03, -0.26, 0.36, 0.44, '#b8c0c6'); bx(0.03, 0.3, 0.03, 0.26, 0.36, 0.44, '#b8c0c6');
  // basket rim
  bx(W + 0.08, 0.03, 0.03, 0, Y0 + H, -L / 2 - 0.02, '#c9d1d6'); bx(W + 0.08, 0.03, 0.03, 0, Y0 + H, L / 2 + 0.02, '#c9d1d6');
  bx(0.03, 0.03, L + 0.04, -W / 2 - 0.03, Y0 + H, 0, '#c9d1d6'); bx(0.03, 0.03, L + 0.04, W / 2 + 0.03, Y0 + H, 0, '#c9d1d6');
  // handle (brand green)
  bx(0.03, 0.14, 0.03, -0.27, Y0 + H + 0.07, L / 2 + 0.03, '#b8c0c6'); bx(0.03, 0.14, 0.03, 0.27, Y0 + H + 0.07, L / 2 + 0.03, '#b8c0c6');
  cy(0.024, 0.62, 0, Y0 + H + 0.15, L / 2 + 0.03, '#2fbf3a', true);
  // wheels
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { cy(0.065, 0.045, sx * 0.25, 0.065, sz * 0.38, '#25292c', true); bx(0.03, 0.12, 0.03, sx * 0.25, 0.14, sz * 0.38, '#8d969c'); }
  const solidGeo = mergeGeometries(solids);
  cartGeo = { wireGeo, solidGeo, W, L };
  return cartGeo;
}

export function useCartMaterials() {
  const grid = useShared('wire', wireGridTexture);
  return useMemo(() => ({
    wire: new THREE.MeshStandardMaterial({ map: grid, alphaTest: 0.45, side: THREE.DoubleSide, metalness: 0.7, roughness: 0.35, color: '#e6ebee' }),
    solid: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.4 }),
  }), [grid]);
}

/** Many carts via two InstancedMeshes. transforms: [{p:[x,y,z], ry}] */
export function CartInstances({ transforms, castShadow = false }) {
  const wireRef = useRef();
  const solidRef = useRef();
  const g = useMemo(() => buildCart(), []);
  const mats = useCartMaterials();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    transforms.forEach((t, i) => {
      o.position.set(...t.p); o.rotation.set(0, t.ry || 0, 0); o.scale.setScalar(t.s || 1); o.updateMatrix();
      wireRef.current.setMatrixAt(i, o.matrix); solidRef.current.setMatrixAt(i, o.matrix);
    });
    wireRef.current.instanceMatrix.needsUpdate = true; solidRef.current.instanceMatrix.needsUpdate = true;
  }, [transforms]);
  return (
    <group>
      <instancedMesh ref={wireRef} args={[g.wireGeo, mats.wire, transforms.length]} castShadow={castShadow} frustumCulled={false} />
      <instancedMesh ref={solidRef} args={[g.solidGeo, mats.solid, transforms.length]} castShadow={castShadow} frustumCulled={false} />
    </group>
  );
}

/** Cart attached to the camera (first-person), drawn on top of the world. */
export function cartGeometries() { return buildCart(); }
