import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { pointer, reduced, isMobile } from "../lib/bus";
import { core } from "../lib/core";

function etched() {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, 2048, 1024);
  g.strokeStyle = "#d8d8d8"; g.lineWidth = 2.2;
  for (let i = 0; i <= 24; i++) { const x = (i / 24) * 2048; g.globalAlpha = i % 6 === 0 ? 0.9 : 0.28; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  for (let j = 1; j < 12; j++) { const y = (j / 12) * 1024; g.globalAlpha = j === 6 ? 0.9 : 0.28; g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  g.globalAlpha = 0.16; g.strokeStyle = "#111";
  for (let i = 0; i < 260; i++) { g.lineWidth = 1; const y = Math.random() * 1024; g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y + (Math.random() - 0.5) * 3); g.stroke(); } // brushed grain
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}

export function mountSphere(canvas: HTMLCanvasElement, parent: HTMLElement) {
  document.documentElement.dataset.sphere = "1";
  const mobile = isMobile();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(mobile ? 1.5 : 2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0, 8.7);
  const pm = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment(); const environment = pm.fromScene(room, 0.04); scene.environment = environment.texture; room.dispose();

  const group = new THREE.Group(); scene.add(group);
  const bump = etched();
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xd8d0bf, metalness: 1, roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.18, bumpMap: bump, bumpScale: 0.55, envMapIntensity: 1.15 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, mobile ? 64 : 128, mobile ? 48 : 96), mat);
  group.add(ball);

  const ring = (r: number, color: number, tilt: [number, number], tube = 0.0065) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 220), new THREE.MeshBasicMaterial({ color }));
    const holder = new THREE.Group(); holder.rotation.set(tilt[0], tilt[1], 0); holder.add(m); group.add(holder); return holder;
  };
  const r1 = ring(1.42, 0xd2401c, [1.25, 0.2], 0.008);
  const r2 = ring(1.78, 0x14110f, [0.5, -0.5]);
  const r3 = ring(2.15, 0x14110f, [-0.25, 0.9], 0.0045);
  const bead = (holder: THREE.Group, radius: number, color: number, size: number) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 16), new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.3 }));
    const pivot = new THREE.Group(); b.position.x = radius; pivot.add(b); holder.add(pivot); return pivot;
  };
  const b1 = bead(r1, 1.42, 0xd2401c, 0.05), b2 = bead(r2, 1.78, 0x14110f, 0.045), b3 = bead(r3, 2.15, 0xe0a35a, 0.04);

  // dust shell, ink speckle like the Ink Orbit reference
  const n = mobile ? 380 : 900; const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, rr = 2.3 + Math.random() * 0.9, s = Math.sqrt(1 - u * u); pos.set([rr * s * Math.cos(a), rr * u, rr * s * Math.sin(a)], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x14110f, size: 0.016, transparent: true, opacity: 0.55, sizeAttenuation: true }));
  group.add(dust);

  const key = new THREE.PointLight(0xffe0b0, 55, 0, 2); key.position.set(2, 2, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd2401c, 0.9); rim.position.set(-3, -1, -2); scene.add(rim);

  let w = 1, h = 1, visible = true, disposed = false;
  const resize = () => { const r = parent.getBoundingClientRect(); w = Math.max(2, r.width); h = Math.max(2, r.height); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); core.r = h / (2 * Math.tan((15 * Math.PI) / 180) * 8.7); };
  const ro = new ResizeObserver(resize); ro.observe(parent); resize();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" }); io.observe(parent);

  const t0 = performance.now();
  const tick = () => {
    if (!visible || disposed || document.hidden) return;
    const t = (performance.now() - t0) / 1000;
    const rect = parent.getBoundingClientRect();
    // pointer relative to the sphere stage, so the gaze tracks the actual centre
    const px = (pointer.snx), py = (pointer.sny);
    const k = reduced ? 0 : 1;
    ball.rotation.y = t * 0.09 * k + px * 1.0 * k; ball.rotation.x = py * 0.4 * k;
    r1.rotation.z = t * 0.12 * k + px * 0.35; r2.rotation.z = -t * 0.08 * k - px * 0.25; r3.rotation.z = t * 0.05 * k;
    r1.rotation.x = 1.25 + py * 0.3 * k; r2.rotation.x = 0.5 - py * 0.22 * k; r3.rotation.y = 0.9 + px * 0.28 * k;
    b1.rotation.z = t * 0.9 * k; b2.rotation.z = -t * 0.6 * k + 1.2; b3.rotation.z = t * 0.42 * k + 2.1;
    dust.rotation.y = t * 0.02 * k + px * 0.2; dust.rotation.x = py * 0.12;
    const gx = px * 0.2 * k, gy = -py * 0.14 * k; group.position.set(gx, gy, 0);
    const unit = h / (2 * Math.tan((15 * Math.PI) / 180) * 8.7);
    core.ox = gx * unit; core.oy = -gy * unit;
    // key light follows the cursor around the sphere
    key.position.set(px * 3.6, -py * 3.0, 3.6);
    core.pulse = Math.max(0, core.pulse - 0.025);
    rim.intensity = 0.9 + core.pulse * 3.2; const sc = 1 + core.pulse * 0.025; ball.scale.setScalar(sc);
    void rect;
    renderer.render(scene, cam);
  };
  if (!reduced) gsap.ticker.add(tick);
  // one frame immediately so the reduced-motion / no-scroll case is never blank
  requestAnimationFrame(() => tick());
  return () => { disposed = true; gsap.ticker.remove(tick); ro.disconnect(); io.disconnect(); scene.traverse(o => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); const ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(m=>m.dispose()); } }); environment.dispose(); renderer.dispose(); pm.dispose(); bump.dispose(); };
}
