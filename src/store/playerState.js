/**
 * Mutable per-frame state shared between systems (Player, Doors, HUD, minimap).
 * Kept outside React/zustand on purpose: it changes every frame.
 */
import { SPAWN } from '../data/layout';

export const player = {
  x: SPAWN.x, y: 1.65, z: SPAWN.z,
  yaw: SPAWN.yaw, pitch: 0,
  vx: 0, vz: 0,
  speed: 0,
  autoWalk: null, // { points:[[x,z],...], yaw? }
  teleport: null, // { x, z, yaw }
  fade: 0,        // 0..1 black overlay used for fast-travel
};

export const doorState = { open: 0, target: 0, forced: false };

export const input = {
  keys: Object.create(null),
  joyX: 0, joyY: 0,
  lookDX: 0, lookDY: 0, // accumulated touch / drag deltas (radians)
  tap: null,            // {x,y} NDC from a touch tap
  interactPressed: false,
};

export const camRig = { t: 0, from: null }; // intro blend

export function resetInput() {
  for (const k of Object.keys(input.keys)) input.keys[k] = false;
  input.joyX = 0; input.joyY = 0;
}

/** Registry of raycast targets (instanced product meshes etc.) */
export const interactables = new Set();
export const occluders = new Set();
