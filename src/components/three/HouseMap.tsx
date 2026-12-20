'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EVENT, PARTIES } from '@/content/event';

/**
 * The live House: a 250-seat hemicycle in 3D. Paid delegations fill seats left to
 * right in party blocs; empty seats wait in dim leather. Clicking a party in the
 * legend lifts its bloc out of the chamber.
 */

type SeatData = { capacity: number; filled: number; parties: Record<string, number>; live: boolean };

const ROWS = 10;
const R_IN = 3.2;
const R_OUT = 8.6;

function layout(total: number) {
  const radii = Array.from({ length: ROWS }, (_, i) => R_IN + ((R_OUT - R_IN) * i) / (ROWS - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.round((total * r) / sum));
  let diff = total - counts.reduce((a, b) => a + b, 0);
  for (let i = ROWS - 1; diff !== 0; i = (i - 1 + ROWS) % ROWS) {
    counts[i] += Math.sign(diff);
    diff -= Math.sign(diff);
  }
  const seats: { x: number; z: number; a: number; row: number }[] = [];
  radii.forEach((r, row) => {
    const n = counts[row];
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (n === 1 ? Math.PI / 2 : (i / (n - 1)) * Math.PI);
      seats.push({ x: Math.cos(a) * r, z: -Math.sin(a) * r, a, row });
    }
  });
  // left → right across the whole House, inner rows first at equal angles
  return seats.sort((p, q) => q.a - p.a || p.row - q.row);
}

export function HouseMap() {
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<{ setData: (d: SeatData) => void; focus: (id: string | null) => void } | null>(null);
  const [data, setData] = useState<SeatData | null>(null);
  const [focus, setFocus] = useState<string | null>(null);

  useEffect(() => {
    let stop = false;
    const load = () =>
      fetch('/api/seats')
        .then((r) => r.json())
        .then((d: SeatData) => !stop && setData(d))
        .catch(() => {});
    load();
    const id = setInterval(load, 45_000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (data) api.current?.setData(data);
  }, [data]);
  useEffect(() => {
    api.current?.focus(focus);
  }, [focus]);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xfff3dc, 0x061410, 0.9));
    const key = new THREE.DirectionalLight(0xffe4b8, 1.6);
    key.position.set(-4, 10, 8);
    scene.add(key);

    const seats = layout(EVENT.capacity);
    const geo = new THREE.CylinderGeometry(0.21, 0.24, 0.22, 18);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 });
    const mesh = new THREE.InstancedMesh(geo, mat, seats.length);
    scene.add(mesh);

    const well = new THREE.Mesh(new THREE.CircleGeometry(R_IN - 0.6, 64, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1a5a40, roughness: 0.9 }));
    well.rotation.x = -Math.PI / 2;
    scene.add(well);
    const floor = new THREE.Mesh(new THREE.RingGeometry(R_IN - 0.45, R_OUT + 0.55, 96, 1, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x123528, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.12;
    scene.add(floor);
    const chair = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.7), new THREE.MeshStandardMaterial({ color: 0xd4af5f, metalness: 0.8, roughness: 0.35 }));
    chair.position.set(0, 0.1, 0.6);
    scene.add(chair);

    const vacant = new THREE.Color('#3f6b58');
    const colors = seats.map(() => vacant.clone());
    const targets = seats.map(() => vacant.clone());
    const owner: (string | null)[] = seats.map(() => null);
    const lift = new Float32Array(seats.length);
    let focused: string | null = null;

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    const p = new THREE.Vector3();
    const tc = new THREE.Color();
    const apply = () => {
      seats.forEach((st, i) => {
        const filled = owner[i] !== null;
        const want = focused ? (owner[i] === focused ? 0.55 : 0) : filled ? 0.12 : 0;
        lift[i] += (want - lift[i]) * 0.12;
        colors[i].lerp(targets[i], 0.08);
        const dim = focused && owner[i] !== focused ? 0.35 : 1;
        mesh.setColorAt(i, tc.setRGB(colors[i].r * dim, colors[i].g * dim, colors[i].b * dim));
        mesh.setMatrixAt(i, m.compose(p.set(st.x, lift[i], st.z), q, s));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    api.current = {
      setData(d) {
        let i = 0;
        owner.fill(null);
        for (const party of PARTIES) {
          const n = Math.min(d.parties[party.id] ?? 0, seats.length - i);
          for (let k = 0; k < n; k++, i++) owner[i] = party.id;
        }
        seats.forEach((_, j) => targets[j].set(owner[j] ? PARTIES.find((x) => x.id === owner[j])!.color : vacant));
        if (reduce) {
          colors.forEach((c, j) => c.copy(targets[j]));
          apply();
          renderer.render(scene, camera);
        }
      },
      focus(id) {
        focused = id;
        if (reduce) {
          lift.fill(0);
          apply();
          renderer.render(scene, camera);
        }
      },
    };

    const pointer = { x: 0, sx: 0 };
    const onMove = (e: PointerEvent) => (pointer.x = (e.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener('pointermove', onMove, { passive: true });

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.fov = w / h < 1.2 ? 44 : 30;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      const a = pointer.sx * 0.25;
      camera.position.set(Math.sin(a) * 17, 13, 5 + Math.cos(a) * 9);
      camera.lookAt(0, 0, -3.4);
      apply();
      renderer.render(scene, camera);
    };
    camera.position.set(0, 13, 14);
    camera.lookAt(0, 0, -3.4);
    apply();
    renderer.render(scene, camera);
    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      ro.disconnect();
      io.disconnect();
      api.current = null;
      mesh.dispose();
      [geo, well.geometry, floor.geometry, chair.geometry].forEach((g) => g.dispose());
      [mat, well.material, floor.material, chair.material].forEach((x) => (x as THREE.Material).dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  // Push data that arrived before the scene mounted.
  useEffect(() => {
    if (data && api.current) api.current.setData(data);
  });

  const filled = data?.filled ?? 0;
  const capacity = data?.capacity ?? EVENT.capacity;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center">
      <div ref={mount} className="relative aspect-[16/10] w-full min-w-0 min-h-[18rem] overflow-hidden [&_canvas]:!w-full" />
      <div>
        <div className="flex items-end justify-between border-b border-[var(--rule-strong)] pb-4">
          <div>
            <p className="label text-muted">Seats filled</p>
            <p className="mt-1 font-display text-5xl tabular">
              {filled}
              <span className="text-2xl text-muted"> / {capacity}</span>
            </p>
          </div>
          <p className="label flex items-center gap-2 text-muted">
            <span className={`h-2 w-2 rounded-full ${data?.live ? 'live-dot bg-jade' : 'bg-muted/50'}`} />
            {data?.live ? 'Live' : 'Opening soon'}
          </p>
        </div>
        <div className="mt-2 h-1.5 w-full bg-leather">
          <div className="h-full bg-brass transition-[width] duration-700" style={{ width: `${Math.min(100, (filled / capacity) * 100)}%` }} />
        </div>
        <ul className="mt-6 space-y-1">
          {PARTIES.map((p) => {
            const n = data?.parties[p.id] ?? 0;
            const on = focus === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setFocus(on ? null : p.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${on ? 'bg-leather' : 'hover:bg-bench'}`}
                >
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: p.color }} />
                  <span className="flex-1 text-[0.9375rem]">
                    <span className="font-semibold">{p.abbr}</span> <span className="text-muted">· {p.name}</span>
                    {p.kind === 'movement' ? <span className="label ml-2 text-saffron">Movement</span> : null}
                  </span>
                  <span className="font-mono text-sm tabular text-brass-soft">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[0.8125rem] text-muted">Seats fill as delegations complete payment. Tap a party to lift its bloc.</p>
      </div>
    </div>
  );
}
