import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PRODUCTS, PRODUCT_MAP } from '../data/products';
import { getPlacements } from '../data/layout';
import { getUnitGeometry, getProductMaterial } from '../lib/textures';
import { interactables } from '../store/playerState';

/**
 * One InstancedMesh per product => ~50 draw calls for thousands of items.
 * To use real models later: look up `product.model` here and render a GLTF
 * (e.g. drei <Instances>) instead of the primitive geometry below.
 */
function ProductInstances({ product, items }) {
  const ref = useRef();
  const geometry = useMemo(() => getUnitGeometry(product.shape), [product.shape]);
  const material = useMemo(() => getProductMaterial(product), [product]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const needsJitter = !Array.isArray(material);
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(it.r[0], it.r[1], it.r[2], 'XYZ');
      o.scale.set(...it.s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      if (needsJitter) { col.setScalar(it.j); mesh.setColorAt(i, col); }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.userData.pid = product.id;
    interactables.add(mesh);
    return () => { interactables.delete(mesh); };
  }, [items, material, product.id]);

  return <instancedMesh ref={ref} args={[geometry, material, items.length]} frustumCulled={false} />;
}

export default function Products() {
  const { byProduct } = useMemo(() => getPlacements(), []);
  return (
    <group>
      {PRODUCTS.map((p) => (byProduct[p.id]?.length ? <ProductInstances key={p.id} product={p} items={byProduct[p.id]} /> : null))}
    </group>
  );
}
export { PRODUCT_MAP };
