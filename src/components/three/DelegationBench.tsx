'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Your delegation's bench in the House: a curved front bench of five seats.
 * Delegates take their seats as members are added, wear the chosen party's colour,
 * and the leader carries a brass badge. In `celebrate` mode they stand, raise their
 * hands and tricolour confetti falls (used on the confirmation page).
 *
 * Props flow through refs so the scene is built once and only animates on change.
 */

const SEATS = 5;
const R = 3.1;
const C = new THREE.Vector3(0, 0, 2.7);
const SPREAD = 0.62; // half-angle of the bench arc (radians)
const SKIN = ['#8d5a3b', '#c08a62', '#a8714c', '#6f4429', '#d2a27a'].map((c) => new THREE.Color(c));
const KURTA = new THREE.Color('#efe6d2');
const TRICOLOUR = ['#ec8a3f', '#f2ead8', '#2f8a5f', '#d4af5f'];

type Props = { count: number; color?: string | null; celebrate?: boolean; className?: string };

export function DelegationBench({ count, color, celebrate = false, className = '' }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const live = useRef({ count, color, celebrate });
  useEffect(() => {
    live.current = { count, color, celebrate };
  }, [count, color, celebrate]);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      el.dataset.fallback = 'true';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

    scene.add(new THREE.HemisphereLight(0xfff0d2, 0x06120d, 0.85));
    const sun = new THREE.DirectionalLight(0xffdfae, 1.8);
    sun.position.set(3, 7, 6);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x7fd1a8, 0.7);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    // floor + green carpet strip
    const floor = new THREE.Mesh(track(new THREE.CircleGeometry(9, 64)), track(new THREE.MeshStandardMaterial({ color: 0x0a1c15, roughness: 0.95 })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    scene.add(floor);
    const carpet = new THREE.Mesh(track(new THREE.RingGeometry(R - 1.3, R + 0.9, 64, 1, -Math.PI / 2 - SPREAD - 0.25, 2 * SPREAD + 0.5)), track(new THREE.MeshStandardMaterial({ color: 0x1a5a40, roughness: 0.9 })));
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(C.x, 0, C.z);
    carpet.scale.y = -1; // flip so the arc sits behind the centre, facing the camera
    scene.add(carpet);

    const leather = track(new THREE.MeshStandardMaterial({ color: 0x2b7a55, roughness: 0.55 }));
    const wood = track(new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.6, side: THREE.DoubleSide }));
    const brass = track(new THREE.MeshStandardMaterial({ color: 0xd4af5f, metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide }));
    const partyMat = track(new THREE.MeshStandardMaterial({ color: 0x93a99d, roughness: 0.6, emissive: 0x000000 }));

    // curved desk in front of the bench
    const t0 = -Math.PI / 2 - SPREAD - 0.12;
    const tl = 2 * SPREAD + 0.24;
    // CylinderGeometry thetaStart is measured from +z towards +x; convert from our arc angle
    const deskR = R - 0.72;
    const desk = new THREE.Mesh(track(new THREE.CylinderGeometry(deskR, deskR, 0.62, 48, 1, true, Math.PI - SPREAD - 0.12, tl)), wood);
    desk.position.set(C.x, 0.31, C.z);
    scene.add(desk);
    const deskTop = new THREE.Mesh(track(new THREE.RingGeometry(deskR - 0.02, deskR + 0.26, 48, 1, t0, tl)), wood);
    deskTop.rotation.x = -Math.PI / 2;
    deskTop.scale.y = -1;
    deskTop.position.set(C.x, 0.62, C.z);
    scene.add(deskTop);
    const trim = new THREE.Mesh(track(new THREE.CylinderGeometry(deskR + 0.005, deskR + 0.005, 0.045, 48, 1, true, Math.PI - SPREAD - 0.12, tl)), brass);
    trim.position.set(C.x, 0.56, C.z);
    scene.add(trim);
    // party pennant on the desk
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 8)), brass);
    const pennant = new THREE.Mesh(track(new THREE.PlaneGeometry(0.42, 0.26, 8, 1)), partyMat);
    const flag = new THREE.Group();
    pole.position.y = 0.75;
    pennant.position.set(0.22, 1.36, 0);
    flag.add(pole, pennant);
    // stands on the floor just past the end of the bench, clear of every seat
    const fa = SPREAD + 0.2;
    flag.position.set(C.x + (R + 0.55) * Math.sin(fa), 0, C.z - (R + 0.55) * Math.cos(fa));
    scene.add(flag);
    const pennantBase = (pennant.geometry.attributes.position.array as Float32Array).slice();

    // seats + delegates
    const seatGeo = track(new THREE.BoxGeometry(0.78, 0.32, 0.52));
    const backGeo = track(new THREE.BoxGeometry(0.78, 0.62, 0.12));
    const bodyGeo = track(new THREE.CapsuleGeometry(0.17, 0.34, 4, 12));
    const sashGeo = track(new THREE.TorusGeometry(0.19, 0.035, 6, 20, Math.PI * 1.1));
    const headGeo = track(new THREE.SphereGeometry(0.13, 16, 12));
    const hairGeo = track(new THREE.SphereGeometry(0.135, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2));
    const armGeo = track(new THREE.CapsuleGeometry(0.05, 0.34, 3, 6));
    const badgeGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16));
    const kurtaMat = track(new THREE.MeshStandardMaterial({ color: KURTA, roughness: 0.75 }));
    const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8 }));

    type D = { root: THREE.Group; body: THREE.Group; armL: THREE.Mesh; armR: THREE.Mesh; scale: number; stand: number; phase: number };
    const delegates: D[] = [];
    for (let i = 0; i < SEATS; i++) {
      const a = -SPREAD + (i / (SEATS - 1)) * 2 * SPREAD;
      const x = C.x + R * Math.sin(a);
      const z = C.z - R * Math.cos(a);
      const yaw = Math.atan2(C.x - x, C.z - z);
      const seat = new THREE.Group();
      seat.position.set(x, 0, z);
      seat.rotation.y = yaw;
      const s = new THREE.Mesh(seatGeo, leather);
      s.position.y = 0.16;
      const b = new THREE.Mesh(backGeo, leather);
      b.position.set(0, 0.55, -0.24);
      seat.add(s, b);
      scene.add(seat);

      const root = new THREE.Group();
      const body = new THREE.Group();
      const torso = new THREE.Mesh(bodyGeo, kurtaMat);
      torso.position.y = 0.34;
      const sash = new THREE.Mesh(sashGeo, partyMat);
      sash.position.set(0, 0.42, 0.02);
      sash.rotation.set(0.25, 0, -0.9);
      const head = new THREE.Mesh(headGeo, track(new THREE.MeshStandardMaterial({ color: SKIN[i], roughness: 0.6 })));
      head.position.y = 0.76;
      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.position.y = 0.79;
      hair.rotation.x = -0.25;
      const armL = new THREE.Mesh(armGeo, kurtaMat);
      const armR = new THREE.Mesh(armGeo, kurtaMat);
      armL.position.set(-0.2, 0.46, 0.02);
      armR.position.set(0.2, 0.46, 0.02);
            body.add(torso, sash, head, hair, armL, armR);
      if (i === Math.floor(SEATS / 2)) {
        // the delegation leader sits at the centre of the bench, wearing the brass badge
        const badge = new THREE.Mesh(badgeGeo, brass);
        badge.rotation.x = Math.PI / 2;
        badge.position.set(0.08, 0.5, 0.17);
        body.add(badge);
      }
      root.add(body);
      root.position.set(0, 0.32, 0);
      root.scale.setScalar(0.0001);
      seat.add(root);
      delegates.push({ root, body, armL, armR, scale: 0, stand: 0, phase: Math.random() * Math.PI * 2 });
    }
    // seat order fills from the centre out: leader first
    const order = [2, 1, 3, 0, 4];

    // tricolour confetti (only drawn in celebrate mode)
    const CONF = 140;
    const confGeo = track(new THREE.PlaneGeometry(0.07, 0.11));
    const confMat = track(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2 }));
    const confetti = new THREE.InstancedMesh(confGeo, confMat, CONF);
    const conf = Array.from({ length: CONF }, (_, i) => ({
      p: new THREE.Vector3((Math.random() - 0.5) * 7, 3 + Math.random() * 5, (Math.random() - 0.5) * 3),
      v: 0.6 + Math.random() * 0.9,
      r: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      s: 0.5 + Math.random() * 0.5,
      c: new THREE.Color(TRICOLOUR[i % TRICOLOUR.length]),
    }));
    conf.forEach((c, i) => confetti.setColorAt(i, c.c));
    confetti.visible = false;
    scene.add(confetti);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const sv = new THREE.Vector3();

    const target = new THREE.Vector3(0, 0.7, 0.2);
    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      // pull back on narrow frames so the whole bench stays in view
      const d = camera.aspect < 1.3 ? 7.6 : 5.9;
      camera.position.set(0, 2.6, d);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(el);

    const want = new THREE.Color();
    const neutral = new THREE.Color('#93a99d');
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      const { count: n, color: col, celebrate: party } = live.current;
      const k = reduce ? 1 : 1 - Math.exp(-dt * 9);

      want.set(col || neutral);
      partyMat.color.lerp(want, reduce ? 1 : 1 - Math.exp(-dt * 6));
      partyMat.emissive.copy(partyMat.color).multiplyScalar(0.12);

      order.forEach((seatIdx, rank) => {
        const d = delegates[seatIdx];
        const on = rank < n ? 1 : 0;
        // springy pop: overshoot slightly on the way in
        const prev = d.scale;
        d.scale += (on - d.scale) * k;
        const pop = on && !reduce ? Math.sin(Math.min(d.scale, 1) * Math.PI) * 0.12 : 0;
        const sc = Math.max(0.0001, d.scale + pop * (d.scale > prev ? 1 : 0));
        d.root.scale.setScalar(sc);

        d.stand += ((party ? 1 : 0) - d.stand) * (reduce ? 1 : 1 - Math.exp(-dt * (4 + rank)));
        const bob = party && !reduce ? Math.abs(Math.sin(t * 3 + d.phase)) * 0.08 : 0;
        d.root.position.y = 0.32 + d.stand * 0.22 + bob;
        const cheer = party && !reduce ? Math.sin(t * 6 + d.phase) * 0.25 : 0;
        d.armL.rotation.z = -d.stand * (2.6 + cheer);
        d.armR.rotation.z = d.stand * (2.6 - cheer);
        d.armL.position.y = d.armR.position.y = 0.46 + d.stand * 0.24;
        // idle: a gentle breath and look about
        if (!reduce) d.body.rotation.y = Math.sin(t * 0.7 + d.phase) * 0.12;
      });

      // pennant waves
      if (!reduce) {
        const pos = pennant.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pennantBase[i * 3];
          pos.setZ(i, Math.sin(t * 4 + x * 9) * 0.04 * (x + 0.21));
        }
        pos.needsUpdate = true;
      }

      confetti.visible = !!party && !reduce;
      if (confetti.visible) {
        for (let i = 0; i < CONF; i++) {
          const c = conf[i];
          c.p.y -= c.v * dt;
          c.p.x += Math.sin(t * 2 + i) * dt * 0.3;
          c.r.x += dt * 3;
          c.r.y += dt * 2;
          if (c.p.y < 0) c.p.y = 4 + Math.random() * 3;
          q.setFromEuler(c.r);
          sv.setScalar(c.s);
          m4.compose(c.p, q, sv);
          confetti.setMatrixAt(i, m4);
        }
        confetti.instanceMatrix.needsUpdate = true;
      }

      // slow camera drift keeps the scene alive without stealing attention
      if (!reduce) {
        camera.position.x = Math.sin(t * 0.25) * 0.6;
        camera.lookAt(target);
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      confetti.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className={`relative h-full w-full ${className}`} />;
}
