// Episode 6 vignette "Corner Bakery Counter": a PBR shop BAKED IN BLENDER with Episode 1's exact pipeline (blender/sets/bakery_counter.py: real Poly Haven PBR textures,
// bevelled wood counter, glass pastry display, brass balance scale, bread shelves; the INDIRECT light baked once in Cycles into a lightmap, exported as glTF). Here the GLB is
// loaded as-is (MeshStandardMaterial), the lightmap goes on uv channel 1, and the DIRECT light is live: a warm morning sun through the window (the sun slot, so the 2D
// characters' shadow and side gradient follow it), two warm pendant spot lights (real card shadows), a low hemisphere fill, fog and drifting dust motes in the sun shaft.
// Same colour management as the kitchen: GLB colour textures are sRGB, the lightmap is linear (EXR); the composer ends in AgX (cleanLook) or ACES.
// Coordinates (three, metres): shop x -1.9..1.9, z -2.4 (back wall, window x -1.6..-0.2) .. 2.8 (front wall, the "fourth wall" cameras shoot from), height 2.8.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";
import { staticFile } from "remotion";
import { registerPreload } from "../look/preload";
import { ctex } from "../materials/paint";
import { CARD_K } from "../look/cardshade";
import { lampFlicker } from "./kitchen";
import type { BuiltSet } from "../sets/types";

export const BAKERY_ROOM = { x0: -1.85, x1: 1.85, z0: -2.35, z1: 2.75, y0: 0.1, y1: 2.7 };
export const LAMP_A: [number, number, number] = [-0.7, 1.93, -0.85];
export const LAMP_B: [number, number, number] = [0.75, 1.93, -0.85];
export const WINDOW: [number, number, number] = [-0.9, 1.55, -2.3];
/** world direction toward the (morning) sun, from outside the back wall: about 30 degrees up and a little to the left: a sunlit pool on the customer-side floor in front of the counter, with long window-bar shadows */
export const SUN_DIR = new THREE.Vector3(-0.25, 0.5, -0.83).normalize();

let loaded: { scene: THREE.Group; lm: THREE.Texture } | undefined;
if (typeof window !== "undefined" && typeof document !== "undefined") {
  registerPreload(Promise.all([
    new GLTFLoader().loadAsync(staticFile("e4/bakery/bakery_counter.glb")),
    new EXRLoader().setDataType(THREE.HalfFloatType).loadAsync(staticFile("e4/bakery/bakery_counter_lm.exr")),
  ]).then(([g, lm]) => { loaded = { scene: g.scene, lm }; }).catch((e) => { console.error("e4 bakery: load failed", e); }));
}

const NO_CAST = new Set(["sky", "silhouette", "winlit", "lampshade", "bulb", "cord", "glass"]);   // outside the window, the lamps, the glass: never block the lights
const EMISSIVE = new Set(["lampshade", "bulb", "winlit"]);
const GLOW: { mat: THREE.MeshStandardMaterial; base: number }[] = [];
function prepare(root: THREE.Object3D, lm: THREE.Texture) {
  lm.colorSpace = THREE.NoColorSpace; lm.channel = 1; lm.flipY = false; lm.repeat.set(1, -1); lm.offset.set(0, 1);   // EXRLoader rows run bottom-up; glTF uv v runs top-down
  lm.generateMipmaps = false; lm.minFilter = lm.magFilter = THREE.LinearFilter;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial, name = mat.name;
    m.castShadow = !NO_CAST.has(name); m.receiveShadow = true;
    mat.aoMap = null;                                                   // the exporter's dummy white occlusion (it only carried the second UV set)
    mat.lightMap = lm; mat.lightMapIntensity = Math.PI;                   // Blender bakes E/pi; three multiplies by albedo/pi
    if (EMISSIVE.has(name) || name === "sky" || name === "glass") mat.lightMap = null;
    if (name === "sky") { mat.emissive.set("#ffe2aa"); mat.emissiveIntensity = 1; }
    if (name === "glass") { mat.transparent = true; mat.opacity = 0.12; mat.depthWrite = false; mat.roughness = 0.05; }
    mat.envMapIntensity = 0.4;
    if (mat.metalness > 0.5) { mat.metalness = 0.45; mat.roughness = Math.max(mat.roughness, 0.32); }   // no environment map in the live scene: full metal would render black
    if ((name === "bulb" || name === "lampshade") && !GLOW.some((g) => g.mat === mat)) GLOW.push({ mat, base: mat.emissiveIntensity });
    mat.needsUpdate = true;
  });
}

// ---- dust motes drifting in the sun shaft (a pure function of time, so chunked renders match)
const N = 70;
function makeDust() {
  const g = new THREE.BufferGeometry(), base = new Float32Array(N * 3), pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < N; i++) { const k = 0.2 + rnd() * 0.8; base.set([-1.5 + rnd() * 1.2 + k * -0.5, 0.7 + rnd() * 1.6, -2.2 + k * 2.6], i * 3); col.set([1.0, 0.86, 0.6], i * 3); }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const tex = ctex("e4dust", 64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.006, map: tex, vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
  pts.frustumCulled = false;
  const update = (t: number) => {
    for (let i = 0; i < N; i++) {
      const ph = i * 1.713, sp = 0.3 + (i % 7) * 0.05;
      pos[i * 3] = base[i * 3] + Math.sin(t * sp + ph) * 0.07; pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * sp * 0.8 + ph * 1.3) * 0.05; pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * sp * 0.9 + ph) * 0.07;
    }
    g.attributes.position.needsUpdate = true;
  };
  return { pts, update };
}

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
/** the shop's lights on a character card: warm near the pendants, a golden cast near the window (subtle: a few per cent) */
const tint = (x: number, y: number, z: number): [number, number, number] => {
  const dl = Math.min(Math.hypot(x - LAMP_A[0], (y - LAMP_A[1]) * 0.6, z - LAMP_A[2]), Math.hypot(x - LAMP_B[0], (y - LAMP_B[1]) * 0.6, z - LAMP_B[2])), dw = Math.hypot(x - WINDOW[0], (y - WINDOW[1]) * 0.6, z - WINDOW[2]);
  const wl = Math.exp(-((dl / 1.6) ** 2)) * 0.7, wc = Math.exp(-((dw / 1.8) ** 2)) * 0.5;
  let c = [1, 1, 1]; c = mix(c, [1.0, 0.8, 0.58], wl); c = mix(c, [1.0, 0.92, 0.78], wc);
  return [c[0], c[1], c[2]];
};

export const SPOTS: Record<string, [number, number, number]> = { a: [0.1, 0, 0.25], b: [-0.9, 0, 0.55], c: [0.9, 0, 0.3], counter: [0.1, 0, 0.25], table: [-1.2, 0, 0.55], door: [1.5, 0, 1.3], behind: [0.5, 0, -1.7] };
export const VIEWS = [
  { name: "wide", pos: [1.5, 1.45, 2.3] as [number, number, number], look: [-0.2, 1.0, -0.8] as [number, number, number], fov: 54 },
  { name: "counter", pos: [-0.4, 1.35, 1.5] as [number, number, number], look: [0.5, 1.1, -0.85] as [number, number, number], fov: 40 },
  { name: "scale", pos: [1.0, 1.4, 0.4] as [number, number, number], look: [0.78, 1.25, -0.8] as [number, number, number], fov: 30 },
];

export const buildE4Bakery = (): BuiltSet => {
  const root = new THREE.Group();
  const dust = makeDust();
  const mkLamp = (p: [number, number, number]) => {
    const l = new THREE.SpotLight(0xffb870, 9, 0, 1.15, 0.9, 2); l.position.set(...p); l.target.position.set(p[0], 0, p[2]);
    l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.near = 0.15; l.shadow.camera.far = 6; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
    root.add(l, l.target); return l;
  };
  const lampA = mkLamp(LAMP_A), lampB = mkLamp(LAMP_B);
  root.add(dust.pts);
  root.userData.baked = true;      // clean look: keep this set's own lights; only the post chain and the matte cards apply
  if (loaded) { prepare(loaded.scene, loaded.lm); root.add(loaded.scene); }
  else {
    // no GLB (Node: floor maps, validators): coarse invisible stand-ins for the solids so clearance checks have something to hit
    const box = (c: [number, number, number], s: [number, number, number]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(...c); root.add(m); };
    box([0, -0.05, 0.2], [3.8, 0.1, 5.2]); box([0, 0.5, -0.85], [2.9, 1.0, 0.7]); box([1.0, 1.0, -2.2], [1.7, 2.0, 0.3]);
  }
  const e4: NonNullable<BuiltSet["e4"]> = {
    apply: ({ env, focus, t }) => {
      const s = env.sun;
      s.color.set("#ffd9a0"); s.intensity = 3.0; s.position.copy(focus).addScaledVector(SUN_DIR, 60); s.target.position.copy(focus);
      const sc = s.shadow.camera; sc.left = -4.5; sc.right = 4.5; sc.top = 4.5; sc.bottom = -4.5; sc.near = 20; sc.far = 100; sc.updateProjectionMatrix();
      s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.radius = 3; s.shadow.mapSize.set(4096, 4096);
      env.hemi.color.set("#e8d6b8"); env.hemi.groundColor.set("#6a4a30"); env.hemi.intensity = 0.2;
      env.fog.color.set("#d9c4a0"); env.fog.near = 3; env.fog.far = 18;
      CARD_K.uGain.value = 0.95;
      dust.update(t);
      const fl = lampFlicker(t);
      lampA.intensity = 13 * fl; lampB.intensity = 13 * lampFlicker(t + 3.7); for (const gl of GLOW) gl.mat.emissiveIntensity = gl.base * fl;
      s.intensity = 3.0 * (1 + 0.04 * Math.sin(t * 0.7) + 0.02 * Math.sin(t * 1.9 + 2));   // slow cloud light from the window
    },
    tint,
  };
  return { root, env: { clouds: false, sky: false }, spots: SPOTS, views: VIEWS, e4 };
};
