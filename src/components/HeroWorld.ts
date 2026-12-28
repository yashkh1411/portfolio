import * as THREE from 'three';
import gsap from 'gsap';
import { core } from '../lib/core';
import { reduced } from '../lib/bus';

export type HeroMode = 'core' | 'orbit';
export type HeroWorldController = { setMode: (mode: HeroMode) => void; dispose: () => void };

type Orbit = {
  group: THREE.Group; material: THREE.MeshPhysicalMaterial; marker: THREE.Mesh;
  markerMaterial: THREE.MeshPhysicalMaterial; from: THREE.Quaternion; to: THREE.Quaternion;
  radius: number; phase: number; emphasis: number;
};
const projects = ['do', 'fin', 'steadynest'];
const orientation = (x: number, y: number, z: number) =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

/** Large studio cards produce continuous reflection bands rather than point-light blobs. */
function makeStudio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#38352f');
  const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 14, 18),
    new THREE.MeshBasicMaterial({ color: '#575247', side: THREE.BackSide }));
  room.add(wall);
  const card = (w: number, h: number, color: THREE.Color, x: number, y: number, z: number) => {
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }));
    surface.position.set(x, y, z); surface.lookAt(0, 0, 0); room.add(surface);
  };
  card(3.1, 9, new THREE.Color(2.2, 2.12, 1.95), -4.5, 2.5, 4);
  card(1.0, 8, new THREE.Color(1.45, 1.5, 1.5), 4.0, .7, 3.0);
  card(7.0, 1.7, new THREE.Color(1.9, 1.84, 1.7), 0, 5.2, -.8);
  card(1.4, 7.0, new THREE.Color(.65, .18, .075), 3, -.1, -3.7);
  card(2.5, 8.0, new THREE.Color(.035, .032, .027), .6, 0, 5);
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, .035, .1, 30);
  room.traverse(object => {
    if (object instanceof THREE.Mesh) { object.geometry.dispose(); (object.material as THREE.Material).dispose(); }
  });
  return { generator, target };
}

function makeOrbit(index: number, radius: number): Orbit {
  const group = new THREE.Group();
  const material = new THREE.MeshPhysicalMaterial({
    color: index ? '#918777' : '#C66535', metalness: .92, roughness: .25,
    clearcoat: .45, clearcoatRoughness: .2, envMapIntensity: 1.1,
    transparent: true, depthWrite: false, opacity: .65,
  });
  group.add(new THREE.Mesh(new THREE.TorusGeometry(radius, index ? .008 : .012, 12, 240), material));
  const markerMaterial = new THREE.MeshPhysicalMaterial({
    color: '#a87d5c', metalness: .75, roughness: .22, clearcoat: .55, envMapIntensity: 1.15,
  });
  const marker = new THREE.Mesh(new THREE.SphereGeometry(.065, 32, 24), markerMaterial);
  group.add(marker);
  const frames = [
    { core: [.88, -.14, -.16], orbit: [1.11, -.12, -.13] },
    { core: [.78, .10, .12], orbit: [.40, -.38, -.09] },
    { core: [.86, .17, -.03], orbit: [1.39, .25, .18] },
  ];
  const frame = frames[index];
  return { group, material, marker, markerMaterial, radius, phase: [.5, 2.8, 4.8][index],
    from: orientation(...frame.core as [number, number, number]),
    to: orientation(...frame.orbit as [number, number, number]), emphasis: index === 0 ? 1 : 0 };
}

function makeShadow() {
  const paper = document.createElement('canvas'); paper.width = 256; paper.height = 128;
  const ink = paper.getContext('2d')!;
  const gradient = ink.createRadialGradient(128, 64, 0, 128, 64, 63);
  gradient.addColorStop(0, 'rgba(44,34,20,.21)'); gradient.addColorStop(.45, 'rgba(44,34,20,.07)'); gradient.addColorStop(1, 'rgba(44,34,20,0)');
  ink.fillStyle = gradient; ink.fillRect(0, 0, 256, 128);
  const texture = new THREE.CanvasTexture(paper);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: .42 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), material);
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = -1.16;
  return { mesh, texture };
}

/** One assembled instrument. Mode changes unfold its rings without exploding the centre. */
export function mountHeroWorld(canvas: HTMLCanvasElement, host: HTMLElement, onLost: () => void): HeroWorldController {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene(), system = new THREE.Group(); scene.add(system);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 35);
  const studio = makeStudio(renderer); scene.environment = studio.target.texture;
  const metal = new THREE.MeshPhysicalMaterial({
    color: '#cdc8bb', metalness: .96, roughness: .22, clearcoat: .32,
    clearcoatRoughness: .22, envMapIntensity: .95,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 112, 80), metal); system.add(sphere);
  const seamMaterial = new THREE.MeshPhysicalMaterial({
    color: '#6d6250', metalness: 1, roughness: .27, envMapIntensity: .85,
  });
  const seam = new THREE.Mesh(new THREE.TorusGeometry(1.003, .004, 8, 224), seamMaterial);
  seam.rotation.x = Math.PI / 2; sphere.add(seam);
  const orbits = [1.27, 1.65, 2.03].map((radius, index) => makeOrbit(index, radius));
  orbits.forEach(orbit => system.add(orbit.group));
  const shadow = makeShadow(); scene.add(shadow.mesh);
  const key = new THREE.DirectionalLight('#fff1d6', 1.65); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#bb7351', .95); rim.position.set(3, 1, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight('#e4e9eb', .55); fill.position.set(4, 1, 3); scene.add(fill);
  scene.add(new THREE.AmbientLight('#eee6d7', .28));

  const state = { orbit: 0, x: 0, y: 0, targetX: 0, targetY: 0 };
  const centre = new THREE.Vector3(), edge = new THREE.Vector3(), right = new THREE.Vector3(), worldScale = new THREE.Vector3();
  const baseColour = new THREE.Color('#918777'), accentColour = new THREE.Color('#C66535');
  const markerNeutral = new THREE.Color('#8b8170'), markerAccent = new THREE.Color('#bd7954');
  let alive = true, visible = true, ticking = false, contextLost = false, width = 1, height = 1, elapsed = 0;
  let bounds = host.getBoundingClientRect(), layoutFrame = 0;

  function paint(dt = 1 / 60) {
    if (!alive || contextLost || !visible || document.hidden) return;
    const transition = state.orbit;
    state.x = THREE.MathUtils.damp(state.x, state.targetX, 8, dt);
    state.y = THREE.MathUtils.damp(state.y, state.targetY, 8, dt);
    const x = reduced ? 0 : state.x, y = reduced ? 0 : state.y;
    // Both poses share one centre, lens and scale. Only the instrument's construction opens.
    camera.position.set(x * .09, .20 + transition * .58, 7.65 + transition * .25); camera.lookAt(0, .03, 0);
    system.rotation.set(y * .045, x * .075, 0);
    sphere.scale.setScalar(1 - transition * .04);
    sphere.rotation.set(y * .045, elapsed * .025 + x * .06, 0);
    core.pulse = reduced ? 0 : THREE.MathUtils.damp(core.pulse, 0, 8, dt);
    rim.intensity = .95 + core.pulse * .09;
    orbits.forEach((orbit, index) => {
      const selected = projects[index] === (host.dataset.project || 'do');
      orbit.emphasis = reduced ? (selected ? 1 : 0) : THREE.MathUtils.damp(orbit.emphasis, selected ? 1 : 0, 7, dt);
      orbit.group.quaternion.copy(orbit.from).slerp(orbit.to, transition);
      const phase = orbit.phase + elapsed * [.055, .042, .031][index];
      orbit.marker.position.set(Math.cos(phase) * orbit.radius, Math.sin(phase) * orbit.radius, 0);
      orbit.marker.scale.setScalar(.76 + transition * .24 + orbit.emphasis * .13);
      orbit.material.color.copy(baseColour).lerp(accentColour, orbit.emphasis);
      orbit.material.opacity = THREE.MathUtils.lerp(index ? .18 : .7, .48, transition) + orbit.emphasis * .19;
      orbit.markerMaterial.color.copy(markerNeutral).lerp(markerAccent, orbit.emphasis);
    });
    key.position.x = -3 + x * .35;
    camera.updateMatrixWorld(); system.updateMatrixWorld(true);
    sphere.getWorldPosition(centre); sphere.getWorldScale(worldScale);
    camera.getWorldDirection(right); right.cross(camera.up).normalize();
    edge.copy(centre).addScaledVector(right, worldScale.x); centre.project(camera); edge.project(camera);
    core.ox = centre.x * width / 2; core.oy = -centre.y * height / 2;
    core.r = Math.max(8, Math.abs(edge.x - centre.x) * width / 2);
    host.parentElement?.style.setProperty('--hw-orbit', transition.toFixed(4));
    renderer.render(scene, camera);
  }
  const tick = (_time: number, milliseconds: number) => {
    const dt = Math.min(.05, Math.max(.001, milliseconds / 1000)); elapsed += dt; paint(dt);
  };
  const syncActivity = () => {
    const shouldTick = alive && !contextLost && visible && !document.hidden && !reduced;
    if (shouldTick !== ticking) { ticking = shouldTick; if (ticking) gsap.ticker.add(tick); else gsap.ticker.remove(tick); }
    if (alive && visible && !document.hidden) paint();
  };
  const cacheBounds = () => { layoutFrame = 0; bounds = host.getBoundingClientRect(); };
  const onScroll = () => { if (visible && !layoutFrame) layoutFrame = requestAnimationFrame(cacheBounds); };
  const resize = () => {
    cacheBounds(); width = Math.max(2, bounds.width); height = Math.max(2, bounds.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 450 ? 1.8 : 2));
    renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); paint();
  };
  const move = (event: PointerEvent) => {
    if (reduced || event.pointerType === 'touch') return;
    state.targetX = THREE.MathUtils.clamp((event.clientX - bounds.left) / Math.max(1, bounds.width) * 2 - 1, -1, 1);
    state.targetY = THREE.MathUtils.clamp((event.clientY - bounds.top) / Math.max(1, bounds.height) * 2 - 1, -1, 1);
  };
  const leave = () => { state.targetX = state.targetY = 0; };
  const lost = () => {
    if (!alive || contextLost) return;
    contextLost = true; syncActivity(); onLost();
  };
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);
  const selection = new MutationObserver(() => { if (reduced || !ticking) paint(); });
  selection.observe(host, { attributes: true, attributeFilter: ['data-project'] });
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncActivity(); }, { rootMargin: '60px' });
  intersection.observe(host);
  host.addEventListener('pointerenter', cacheBounds); host.addEventListener('pointermove', move, { passive: true }); host.addEventListener('pointerleave', leave);
  canvas.addEventListener('webglcontextlost', lost);
  addEventListener('scroll', onScroll, { passive: true }); document.addEventListener('visibilitychange', syncActivity);
  resize(); syncActivity();

  return {
    setMode(mode) {
      gsap.to(state, { orbit: mode === 'orbit' ? 1 : 0, duration: reduced ? 0 : 1.3,
        ease: 'power2.inOut', overwrite: true, onUpdate: () => { if (!ticking) paint(); } });
    },
    dispose() {
      alive = false; gsap.killTweensOf(state); gsap.ticker.remove(tick); cancelAnimationFrame(layoutFrame);
      resizeObserver.disconnect(); selection.disconnect(); intersection.disconnect();
      host.removeEventListener('pointerenter', cacheBounds); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', lost); removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', syncActivity);
      const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) { geometries.add(object.geometry); (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => materials.add(material)); }
      });
      geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose());
      shadow.texture.dispose(); studio.target.dispose(); studio.generator.dispose(); renderer.dispose();
    },
  };
}
