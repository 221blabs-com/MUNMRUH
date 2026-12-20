'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { entranceDelay } from '@/lib/motion';
import { PARTIES } from '@/content/event';

/**
 * A procedural Lok Sabha: a raked horseshoe of green benches filled with young
 * delegates, the Speaker's dais at the open end, and a ring of sandstone columns
 * after the circular Sansad Bhavan. Delegates rise in turn, hands raised — Question Hour.
 *
 * Everything is generated in code (no model downloads), drawn with instancing, and
 * the loop only runs while the canvas is on screen.
 */

const CENTER = new THREE.Vector3(0, 0, 4.2);
const ARC_START = THREE.MathUtils.degToRad(158);
const ARC_END = THREE.MathUtils.degToRad(382);
const ROWS = 8;
const R0 = 4.8;
const ROW_GAP = 0.98;
const SEAT_GAP = 0.98;
const RAKE = 0.34;

const SKIN = ['#8d5a3b', '#a8714c', '#c08a62', '#6f4429', '#d2a27a', '#9a6442'].map((c) => new THREE.Color(c));
const KURTA = ['#efe6d2', '#e3d6bb', '#f6f1e6'].map((c) => new THREE.Color(c));

type Seat = { pos: THREE.Vector3; yaw: number; angle: number };

function buildSeats(): Seat[] {
  const seats: Seat[] = [];
  for (let row = 0; row < ROWS; row++) {
    const r = R0 + row * ROW_GAP;
    const count = Math.floor(((ARC_END - ARC_START) * r) / SEAT_GAP);
    for (let i = 0; i < count; i++) {
      const a = ARC_START + ((i + 0.5) / count) * (ARC_END - ARC_START);
      const pos = new THREE.Vector3(CENTER.x + r * Math.cos(a), row * RAKE, CENTER.z + r * Math.sin(a));
      const yaw = Math.atan2(CENTER.x - pos.x, CENTER.z - pos.z);
      seats.push({ pos, yaw, angle: a });
    }
  }
  return seats;
}

export function ChamberScene({ className = '' }: { className?: string }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' });
    } catch {
      el.dataset.fallback = 'true';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.4 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x071510, 30, 72);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

    /* ---------- light ---------- */
    scene.add(new THREE.HemisphereLight(0xfff0d2, 0x06120d, 0.75));
    const sun = new THREE.DirectionalLight(0xffdfae, 1.7);
    sun.position.set(-8, 16, 12);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x7fd1a8, 0.55);
    rim.position.set(10, 6, -14);
    scene.add(rim);
    const chairLamp = new THREE.PointLight(0xffc979, 26, 16, 1.6);
    chairLamp.position.set(CENTER.x, 3.2, CENTER.z + 0.4);
    scene.add(chairLamp);

    /* ---------- floor & carpet ---------- */
    const floor = new THREE.Mesh(track(new THREE.CircleGeometry(40, 96)), track(new THREE.MeshStandardMaterial({ color: 0x0a1c15, roughness: 0.95 })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    scene.add(floor);

    const well = new THREE.Mesh(track(new THREE.CircleGeometry(R0 - 0.5, 72)), track(new THREE.MeshStandardMaterial({ color: 0x1a5a40, roughness: 0.9 })));
    well.rotation.x = -Math.PI / 2;
    well.position.set(CENTER.x, 0.005, CENTER.z);
    scene.add(well);

    /* ---------- benches (instanced) ---------- */
    const seats = buildSeats();
    const leather = track(new THREE.MeshStandardMaterial({ color: 0x2b7a55, roughness: 0.55, metalness: 0.05 }));
    const benchGeo = track(new THREE.BoxGeometry(0.78, 0.32, 0.52));
    const backGeo = track(new THREE.BoxGeometry(0.78, 0.62, 0.12));
    const benches = new THREE.InstancedMesh(benchGeo, leather, seats.length);
    const backs = new THREE.InstancedMesh(backGeo, leather, seats.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const one = new THREE.Vector3(1, 1, 1);
    seats.forEach((s, i) => {
      q.setFromAxisAngle(up, s.yaw);
      const base = s.pos.clone().add(new THREE.Vector3(0, 0.16, 0));
      benches.setMatrixAt(i, m.compose(base, q, one));
      const back = s.pos.clone().add(new THREE.Vector3(-Math.sin(s.yaw) * 0.3, 0.5, -Math.cos(s.yaw) * 0.3));
      backs.setMatrixAt(i, m.compose(back, q, one));
    });
    scene.add(benches, backs);

    /* tiers + curved desk fronts, one per row */
    const wood = track(new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.6, side: THREE.DoubleSide }));
    const tierMat = track(new THREE.MeshStandardMaterial({ color: 0x123a2b, roughness: 0.9, side: THREE.DoubleSide }));
    const brass = track(new THREE.MeshStandardMaterial({ color: 0xd4af5f, metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide }));
    const thetaStart = (r: number) => ({ start: Math.PI / 2 - ARC_END, len: ARC_END - ARC_START, r });
    for (let row = 0; row < ROWS; row++) {
      const r = R0 + row * ROW_GAP;
      const t = thetaStart(r);
      // stepped tier: tread + riser
      const tread = new THREE.Mesh(track(new THREE.RingGeometry(r - ROW_GAP / 2, r + ROW_GAP / 2, 72, 1, -ARC_END, ARC_END - ARC_START)), tierMat);
      tread.rotation.x = -Math.PI / 2;
      tread.position.set(CENTER.x, row * RAKE + 0.004, CENTER.z);
      scene.add(tread);
      if (row > 0) {
        const riser = new THREE.Mesh(track(new THREE.CylinderGeometry(r - ROW_GAP / 2, r - ROW_GAP / 2, RAKE, 72, 1, true, t.start, t.len)), tierMat);
        riser.position.set(CENTER.x, row * RAKE - RAKE / 2, CENTER.z);
        scene.add(riser);
      }
      if (row === ROWS - 1) {
        const wall = new THREE.Mesh(track(new THREE.CylinderGeometry(r + ROW_GAP / 2, r + ROW_GAP / 2, row * RAKE + 1.1, 72, 1, true, t.start, t.len)), wood);
        wall.position.set(CENTER.x, (row * RAKE + 1.1) / 2, CENTER.z);
        scene.add(wall);
      }
      // desk in front of the bench
      const desk = new THREE.Mesh(track(new THREE.CylinderGeometry(r - 0.42, r - 0.42, 0.5, 72, 1, true, t.start, t.len)), wood);
      desk.position.set(CENTER.x, row * RAKE + 0.25, CENTER.z);
      scene.add(desk);
      const top = new THREE.Mesh(track(new THREE.RingGeometry(r - 0.62, r - 0.36, 72, 1, -ARC_END, ARC_END - ARC_START)), wood);
      top.rotation.x = -Math.PI / 2;
      top.position.set(CENTER.x, row * RAKE + 0.51, CENTER.z);
      scene.add(top);
      const trim = new THREE.Mesh(track(new THREE.CylinderGeometry(r - 0.36, r - 0.36, 0.04, 72, 1, true, t.start, t.len)), brass);
      trim.position.set(CENTER.x, row * RAKE + 0.53, CENTER.z);
      scene.add(trim);
    }

    /* ---------- delegates: young MPs ---------- */
    const occupied = seats.map((_, i) => i).filter((i) => (i * 7919) % 100 < 86); // ~86% of seats taken
    const bodyGeo = track(new THREE.CapsuleGeometry(0.17, 0.34, 4, 10));
    const headGeo = track(new THREE.SphereGeometry(0.13, 14, 10));
    const armGeo = track(new THREE.CapsuleGeometry(0.05, 0.36, 3, 6));
    const bodyMat = track(new THREE.MeshStandardMaterial({ roughness: 0.75 }));
    const headMat = track(new THREE.MeshStandardMaterial({ roughness: 0.6 }));
    const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, occupied.length);
    const heads = new THREE.InstancedMesh(headGeo, headMat, occupied.length);
    const arms = new THREE.InstancedMesh(armGeo, bodyMat, occupied.length);
    const partyColors = PARTIES.map((p) => new THREE.Color(p.color));
    const color = new THREE.Color();
    occupied.forEach((seatIdx, i) => {
      const s = seats[seatIdx];
      // party blocs sweep across the horseshoe; most delegates wear ivory with a party-coloured sash tone
      const bloc = Math.min(partyColors.length - 1, Math.floor(((s.angle - ARC_START) / (ARC_END - ARC_START)) * partyColors.length));
      color.copy(KURTA[i % KURTA.length]).lerp(partyColors[bloc], (i * 31) % 10 < 6 ? 0.78 : 0.18);
      bodies.setColorAt(i, color);
      arms.setColorAt(i, color);
      heads.setColorAt(i, SKIN[(i * 13) % SKIN.length]);
    });
    scene.add(bodies, heads, arms);

    // A rolling set of delegates stands to speak, hand raised.
    const rise = new Float32Array(occupied.length);
    const riseTarget = new Float32Array(occupied.length);
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const tmp = new THREE.Vector3();
    function placeDelegates() {
      occupied.forEach((seatIdx, i) => {
        const s = seats[seatIdx];
        const k = rise[i];
        q.setFromAxisAngle(up, s.yaw);
        const sitBack = 0.08 * (1 - k);
        const bx = s.pos.x - Math.sin(s.yaw) * sitBack;
        const bz = s.pos.z - Math.cos(s.yaw) * sitBack;
        const by = s.pos.y + 0.55 + k * 0.34;
        bodies.setMatrixAt(i, m.compose(tmp.set(bx, by, bz), q, one));
        heads.setMatrixAt(i, m.compose(tmp.set(bx, by + 0.42, bz), q, one));
        if (k > 0.02) {
          const side = new THREE.Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)).multiplyScalar(0.2);
          arms.setMatrixAt(i, m.compose(tmp.set(bx + side.x, by + 0.25 + k * 0.38, bz + side.z), q, new THREE.Vector3(1, k, 1)));
        } else arms.setMatrixAt(i, hidden);
      });
      bodies.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
      arms.instanceMatrix.needsUpdate = true;
    }
    placeDelegates();

    /* ---------- the Chair ---------- */
    const dais = new THREE.Group();
    const stone = track(new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.55 }));
    const step1 = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.4, 2.2)), stone);
    step1.position.y = 0.2;
    const step2 = new THREE.Mesh(track(new THREE.BoxGeometry(3, 0.5, 1.4)), stone);
    step2.position.set(0, 0.65, 0.25);
    const chairBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.9, 0.18)), track(new THREE.MeshStandardMaterial({ color: 0x1f6b4a, roughness: 0.5 })));
    chairBack.position.set(0, 1.85, 0.75);
    const canopy = new THREE.Mesh(track(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 32, 1, false, 0, Math.PI)), brass);
    canopy.rotation.set(0, Math.PI / 2, 0);
    canopy.position.set(0, 2.85, 0.75);
    const table = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.5, 0.9)), wood);
    table.position.set(0, 0.25, -1.9);
    const mace = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 12)), brass);
    mace.rotation.z = Math.PI / 2;
    mace.position.set(0, 0.56, -1.9);
    const maceHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 16, 12)), brass);
    maceHead.position.set(0.8, 0.56, -1.9);
    const speaker = new THREE.Mesh(bodyGeo, track(new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.7 })));
    speaker.position.set(0, 1.42, 0.55);
    const speakerHead = new THREE.Mesh(headGeo, track(new THREE.MeshStandardMaterial({ color: 0x9a6442, roughness: 0.6 })));
    speakerHead.position.set(0, 1.86, 0.55);
    dais.add(step1, step2, chairBack, canopy, table, mace, maceHead, speaker, speakerHead);
    dais.position.copy(CENTER);
    dais.rotation.y = Math.PI; // faces the House
    scene.add(dais);

    /* ---------- the colonnade (Sansad Bhavan) ---------- */
    const COLS = small ? 44 : 64;
    const RING = 15.5;
    const sandstone = track(new THREE.MeshStandardMaterial({ color: 0xc27e5e, roughness: 0.8 }));
    const colGeo = track(new THREE.CylinderGeometry(0.3, 0.34, 4.6, 14));
    const capGeo = track(new THREE.BoxGeometry(0.8, 0.22, 0.8));
    const cols = new THREE.InstancedMesh(colGeo, sandstone, COLS);
    const caps = new THREE.InstancedMesh(capGeo, sandstone, COLS * 2);
    for (let i = 0; i < COLS; i++) {
      const a = (i / COLS) * Math.PI * 2;
      const x = CENTER.x + Math.cos(a) * RING;
      const z = CENTER.z - 2 + Math.sin(a) * RING;
      q.setFromAxisAngle(up, -a);
      cols.setMatrixAt(i, m.compose(tmp.set(x, 2.55, z), q, one));
      caps.setMatrixAt(i * 2, m.compose(tmp.set(x, 0.11 + 0.15, z), q, one));
      caps.setMatrixAt(i * 2 + 1, m.compose(tmp.set(x, 4.96, z), q, one));
    }
    scene.add(cols, caps);
    const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(RING + 1.2, RING + 1.4, 0.3, 96, 1, true)), sandstone);
    plinth.position.set(CENTER.x, 0.15, CENTER.z - 2);
    const entablature = new THREE.Mesh(track(new THREE.CylinderGeometry(RING + 0.55, RING + 0.55, 0.7, 96, 1, true)), sandstone);
    entablature.position.set(CENTER.x, 5.4, CENTER.z - 2);
    const cornice = new THREE.Mesh(track(new THREE.TorusGeometry(RING + 0.55, 0.12, 6, 120)), brass);
    cornice.rotation.x = Math.PI / 2;
    cornice.position.set(CENTER.x, 5.8, CENTER.z - 2);
    scene.add(plinth, entablature, cornice);

    /* ---------- drifting motes ---------- */
    const MOTES = small ? 160 : 360;
    const motePos = new Float32Array(MOTES * 3);
    for (let i = 0; i < MOTES; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 14;
      motePos.set([CENTER.x + Math.cos(a) * r, Math.random() * 9, CENTER.z - 2 + Math.sin(a) * r], i * 3);
    }
    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(moteGeo, track(new THREE.PointsMaterial({ color: 0xecd8a4, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false })));
    scene.add(motes);

    /* ---------- camera, input, loop ---------- */
    const target = new THREE.Vector3(0, 1.2, -1.2);
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.fov = w / h < 0.9 ? 52 : 36;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(el);

    const clock = new THREE.Clock();
    let nextRise = 0;
    let raf = 0;

    // establishing shot: swoop in once the Festora intro / curtain has cleared
    const swoopStart = entranceDelay();
    // "Call a division": the House stands in a wave from left to right, then sits
    const yaws = occupied.map((idx) => seats[idx].yaw);
    const yMin = Math.min(...yaws);
    const ySpan = Math.max(...yaws) - yMin || 1;
    let divisionAt = -1;
    const onDivision = () => (divisionAt = clock.elapsedTime);
    window.addEventListener('chamber:division', onDivision);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      const sinceDivision = divisionAt < 0 ? -1 : t - divisionAt;
      if (sinceDivision >= 0 && sinceDivision < 4.6) {
        for (let i = 0; i < occupied.length; i++) {
          const k = (yaws[i] - yMin) / ySpan;
          riseTarget[i] = sinceDivision > k * 1.4 && sinceDivision < 2.6 + k * 1.4 ? 1 : 0;
        }
        nextRise = t + 1.2;
      } else if (t > nextRise) {
        // Question Hour: every ~1.3s another member is recognised.
        nextRise = t + 1.1 + Math.random() * 0.8;
        riseTarget.fill(0);
        const n = 1 + Math.floor(Math.random() * 3);
        for (let k = 0; k < n; k++) riseTarget[Math.floor(Math.random() * occupied.length)] = 1;
      }
      for (let i = 0; i < rise.length; i++) rise[i] += (riseTarget[i] - rise[i]) * Math.min(1, dt * 4);
      placeDelegates();

      const pos = moteGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < MOTES; i++) {
        let y = pos.getY(i) + dt * 0.18;
        if (y > 9) y = 0;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;

      pointer.sx += (pointer.x - pointer.sx) * 0.04;
      pointer.sy += (pointer.y - pointer.sy) * 0.04;
      const scroll = Math.min(1, window.scrollY / Math.max(1, el.clientHeight));
      const orbit = Math.sin(t * 0.07) * 0.22 + pointer.sx * 0.18;
      const sw = Math.min(1, Math.max(0, (t - swoopStart) / 3.2));
      const swoop = 1 - Math.pow(1 - sw, 4);
      const dist = 25 - scroll * 6 + (1 - swoop) * 16;
      camera.position.set(Math.sin(orbit + (1 - swoop) * 0.6) * dist, 9.5 + pointer.sy * -1.2 + scroll * 3 + (1 - swoop) * 9, CENTER.z + Math.cos(orbit + (1 - swoop) * 0.6) * dist - 2);
      camera.lookAt(target);
      chairLamp.intensity = 24 + Math.sin(t * 2.1) * 2;
      renderer.render(scene, camera);
    };

    if (reduce) {
      camera.position.set(0, 10, 23);
      camera.lookAt(target);
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(frame);
    }
    el.dataset.ready = 'true';

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('chamber:division', onDivision);
      ro.disconnect();
      io.disconnect();
      [benches, backs, bodies, heads, arms, cols, caps].forEach((im) => im.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className={className} />;
}
