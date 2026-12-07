import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { COLLIDERS, STORE, getSection } from '../data/layout';
import { player, doorState, input, camRig } from '../store/playerState';
import { useGame, useSettings } from '../store/useStore';
import { sfx } from '../audio/sound';
import { interact, closePanel, requestLock, toggleDirectory } from '../lib/actions';

const RADIUS = 0.42;
const WALK = 3.6;
const SPRINT = 5.6;
const EYE = 1.65;
const DOOR_BOX = { x0: -STORE.doorHalf - 0.05, x1: STORE.doorHalf + 0.05, z0: -0.28, z1: 0.28 };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const angleDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

function pushOut(b) {
  const cx = clamp(player.x, b.x0, b.x1);
  const cz = clamp(player.z, b.z0, b.z1);
  const dx = player.x - cx, dz = player.z - cz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= RADIUS * RADIUS) return;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2), p = RADIUS - d;
    player.x += (dx / d) * p; player.z += (dz / d) * p;
  } else {
    // centre inside the box: eject along the shallowest axis
    const l = player.x - b.x0, r = b.x1 - player.x, t = player.z - b.z0, bt = b.z1 - player.z;
    const m = Math.min(l, r, t, bt);
    if (m === l) player.x = b.x0 - RADIUS; else if (m === r) player.x = b.x1 + RADIUS;
    else if (m === t) player.z = b.z0 - RADIUS; else player.z = b.z1 + RADIUS;
  }
}
function collide() {
  for (let i = 0; i < 3; i++) {
    for (const b of COLLIDERS) pushOut(b);
    if (doorState.open < 0.82) pushOut(DOOR_BOX);
  }
}

export default function Player() {
  const { camera, gl } = useThree();
  const stepDist = useRef(0);
  const bob = useRef(0);
  const flagTimer = useRef(0);
  const time = useRef(0);
  const wasPlaying = useRef(false);
  const fadeDir = useRef(0);
  const lookAt = useRef(new THREE.Vector3());
  const tmpPos = useRef(new THREE.Vector3());
  const tmpQ = useRef(new THREE.Quaternion());
  const tmpE = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const tmpM = useRef(new THREE.Matrix4());

  useEffect(() => {
    camera.rotation.order = 'YXZ';
    const canvas = gl.domElement;
    let everLocked = false;
    let dragging = false;
    let lookAccum = 0;
    const typing = (e) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName);

    const onKeyDown = (e) => {
      if (typing(e)) return;
      const g = useGame.getState();
      const k = e.code;
      if (k === 'Escape') {
        if (g.panel !== 'none') { closePanel(false); e.preventDefault(); return; }
        if (g.phase === 'playing' && !document.pointerLockElement) useGame.setState({ paused: !g.paused });
        return;
      }
      if (g.phase !== 'playing' || g.panel !== 'none' || g.paused) return;
      input.keys[k] = true;
      if (k === 'KeyE' && !e.repeat) interact();
      if ((k === 'KeyM' || k === 'Tab') && !e.repeat) { e.preventDefault(); toggleDirectory(); }
      if (k === 'KeyN' && !e.repeat) { const st = useSettings.getState(); st.setSetting('muted', !st.muted); }
      if (['ArrowUp', 'ArrowDown', 'Space'].includes(k)) e.preventDefault();
    };
    const onKeyUp = (e) => { input.keys[e.code] = false; };
    const onBlur = () => { for (const k of Object.keys(input.keys)) input.keys[k] = false; };

    const onMouseMove = (e) => {
      const g = useGame.getState();
      if (g.phase !== 'playing' || g.panel !== 'none' || g.paused) return;
      const s = 0.0022 * useSettings.getState().sensitivity;
      if (document.pointerLockElement) {
        player.yaw -= e.movementX * s; player.pitch = clamp(player.pitch - e.movementY * s, -1.35, 1.35);
        // a deliberate look-around (not hand jitter) hands control back from an auto-walk
        if (player.autoWalk) { lookAccum += Math.abs(e.movementX) + Math.abs(e.movementY); if (lookAccum > 60) { player.autoWalk = null; lookAccum = 0; } } else lookAccum = 0;
      } else if (dragging) {
        player.yaw -= e.movementX * s * 1.1; player.pitch = clamp(player.pitch - e.movementY * s * 1.1, -1.35, 1.35);
      }
    };
    const onDown = (e) => {
      const g = useGame.getState();
      if (g.phase !== 'playing' || g.panel !== 'none' || g.paused || e.pointerType === 'touch') return;
      if (e.button !== 0) return;
      if (document.pointerLockElement) { interact(); return; }
      dragging = true;
      // un-locked click: interact if the cursor is over something, otherwise try to grab the mouse
      if (g.hover) interact(); else requestLock();
    };
    const onUp = () => { dragging = false; };
    const onLockChange = () => {
      const locked = !!document.pointerLockElement;
      useGame.setState({ locked });
      if (locked) everLocked = true;
      const g = useGame.getState();
      if (!locked && everLocked && g.phase === 'playing' && g.panel === 'none' && !g.isTouch) useGame.setState({ paused: true });
      for (const k of Object.keys(input.keys)) input.keys[k] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('pointerlockchange', onLockChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, [camera, gl]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    time.current += dt;
    const g = useGame.getState();
    const playing = g.phase === 'playing';

    /* --------- cinematic idle camera (welcome screen) --------- */
    if (!playing) {
      const t = time.current;
      // tall/narrow screens (phones in portrait): back off a little so the whole sign still fits,
      // staying in front of the parked cars and trees
      const aspect = state.size.width / Math.max(1, state.size.height);
      const back = THREE.MathUtils.clamp((1.3 / aspect - 1) * 4, 0, 7.5);
      const swing = back > 0 ? 2.6 : 4.5;
      camera.position.set(Math.sin(t * 0.17) * swing, 2.1 + back * 0.1 + Math.sin(t * 0.23) * 0.15, 20 + back - Math.min(t * 0.4, 5) + Math.sin(t * 0.11) * 0.8);
      lookAt.current.set(Math.sin(t * 0.09) * 1.2, 4.3, 0);
      camera.lookAt(lookAt.current);
      camera.updateMatrixWorld();
      return;
    }

    /* --------- capture the idle camera for a smooth hand-over --------- */
    if (!wasPlaying.current) {
      wasPlaying.current = true;
      camRig.from = { pos: camera.position.clone(), quat: camera.quaternion.clone() };
      camRig.t = 0;
    }

    const paused = g.paused || g.panel !== 'none';

    /* --------- look input from touch --------- */
    if (!paused) {
      player.yaw -= input.lookDX; player.pitch = clamp(player.pitch - input.lookDY, -1.35, 1.35);
    }
    input.lookDX = 0; input.lookDY = 0;

    /* --------- movement --------- */
    let mx = 0, mz = 0;
    if (!paused) {
      const k = input.keys;
      mz += (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
      mx += (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      mx += input.joyX; mz += input.joyY;
    }
    const manual = Math.hypot(mx, mz) > 0.05;
    if (manual && player.autoWalk) player.autoWalk = null;

    let wantX = 0, wantZ = 0;
    const sprint = !!(input.keys.ShiftLeft || input.keys.ShiftRight);
    const maxSpeed = sprint ? SPRINT : WALK;

    if (player.autoWalk && !paused) {
      const pts = player.autoWalk.points;
      const [tx, tz] = pts[0];
      const dx = tx - player.x, dz = tz - player.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.35) { pts.shift(); if (!pts.length) { const fy = player.autoWalk.yaw; player.autoWalk = null; player.autoYaw = fy; } }
      else {
        wantX = (dx / d) * 3.1; wantZ = (dz / d) * 3.1;
        const targetYaw = Math.atan2(-dx, -dz);
        player.yaw += angleDiff(player.yaw, targetYaw) * Math.min(1, dt * 3.2);
        player.pitch += (0 - player.pitch) * Math.min(1, dt * 2.5);
      }
    } else if (manual) {
      const len = Math.max(1, Math.hypot(mx, mz));
      const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
      const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
      wantX = ((fx * mz + rx * mx) / len) * maxSpeed * Math.min(1, len);
      wantZ = ((fz * mz + rz * mx) / len) * maxSpeed * Math.min(1, len);
    }
    if (player.autoYaw !== undefined && !player.autoWalk) {
      player.yaw += angleDiff(player.yaw, player.autoYaw) * Math.min(1, dt * 3);
      if (Math.abs(angleDiff(player.yaw, player.autoYaw)) < 0.01) player.autoYaw = undefined;
    }

    // acceleration / smoothing
    const accel = manual || player.autoWalk ? 14 : 18;
    player.vx += (wantX - player.vx) * Math.min(1, accel * dt);
    player.vz += (wantZ - player.vz) * Math.min(1, accel * dt);
    const px = player.x, pz = player.z;
    player.x += player.vx * dt; player.z += player.vz * dt;
    collide();
    const moved = Math.hypot(player.x - px, player.z - pz);
    player.speed = moved / Math.max(dt, 1e-4);

    /* --------- footsteps & head-bob --------- */
    if (player.speed > 0.6) {
      stepDist.current += moved;
      bob.current += moved * 3.1;
      if (stepDist.current > 1.7) { stepDist.current = 0; sfx.step(player.z < -0.3); }
    }
    const bobAmt = Math.min(1, player.speed / WALK);
    const eyeY = EYE + Math.sin(bob.current * 2) * 0.028 * bobAmt;
    const sway = Math.sin(bob.current) * 0.012 * bobAmt;

    /* --------- fast-travel fade --------- */
    if (player.teleport) {
      fadeDir.current = 1;
      player.fade = Math.min(1, player.fade + dt * 5);
      if (player.fade >= 1) {
        const t = player.teleport; player.teleport = null;
        player.x = t.x; player.z = t.z; player.yaw = t.yaw; player.pitch = 0; player.vx = player.vz = 0;
        fadeDir.current = -1;
      }
    } else if (fadeDir.current < 0) {
      player.fade = Math.max(0, player.fade - dt * 3.2);
      if (player.fade <= 0) fadeDir.current = 0;
    }

    /* --------- apply to camera (with intro blend) --------- */
    tmpPos.current.set(player.x + Math.cos(player.yaw) * sway, eyeY, player.z - Math.sin(player.yaw) * sway);
    tmpE.current.set(player.pitch, player.yaw, 0, 'YXZ');
    tmpQ.current.setFromEuler(tmpE.current);
    if (camRig.t < 1 && camRig.from) {
      camRig.t = Math.min(1, camRig.t + dt / 1.9);
      const e = ease(camRig.t);
      camera.position.lerpVectors(camRig.from.pos, tmpPos.current, e);
      camera.quaternion.slerpQuaternions(camRig.from.quat, tmpQ.current, e);
    } else {
      camera.position.copy(tmpPos.current);
      camera.quaternion.copy(tmpQ.current);
    }

    /* --------- doors proximity (auto sliding) --------- */
    const dDoor = Math.hypot(player.x, player.z);
    const inThreshold = Math.abs(player.x) < 4.5 && Math.abs(player.z) < 4.5;
    const wasOpen = doorState.target === 1;
    if (!wasOpen && (dDoor < 8.5)) { doorState.target = 1; sfx.doorOpen(); }
    else if (wasOpen && dDoor > 12 && !inThreshold) { doorState.target = 0; sfx.doorClose(); }

    /* --------- throttled React flags --------- */
    flagTimer.current += dt;
    if (flagTimer.current > 0.12) {
      flagTimer.current = 0;
      const inside = player.z < -0.35;
      const near = !inside && player.z < 15 && Math.abs(player.x) < 16;
      const open = doorState.open > 0.5;
      const cur = useGame.getState();
      if (cur.inside !== inside || cur.nearEntrance !== near || cur.doorsOpen !== open) useGame.setState({ inside, nearEntrance: near, doorsOpen: open });
      const sec = inside ? getSection(player.x, player.z) : 'outside';
      if (sec !== cur.section) cur.setSection(sec);
    }
  });

  return null;
}
