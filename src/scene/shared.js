import { useMemo } from 'react';
import * as THREE from 'three';
import { getShared } from '../lib/textures';

/** Returns a clone of a cached canvas texture with its own repeat. */
export function useTiled(key, factory, rx = 1, ry = 1) {
  return useMemo(() => {
    const t = getShared(key, factory).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  }, [key, factory, rx, ry]);
}

export function useShared(key, factory) {
  return useMemo(() => getShared(key, factory), [key, factory]);
}

export const COLORS = {
  lime: '#7dff3a',
  metal: '#1b1e22',
  alu: '#aeb7bd',
  cream: '#efe9dc',
  shelf: '#dfe3e5',
  shelfDark: '#2c3338',
};

export const glassProps = {
  color: '#a9d8d0', transparent: true, opacity: 0.17, roughness: 0.04, metalness: 0.05, envMapIntensity: 2.4, depthWrite: false,
};
