// Episode 6 vignettes, all BLENDER-BAKED with Episode 1's pipeline (blender/sets/{porch,busstop,callcenter,balcony}.py via bake_kit.py / bake_tail.py): real Poly Haven PBR textures,
// bevelled 3D props, a Cycles indirect-light lightmap, exported as glTF into public/e4/<set>/. One loader serves all four (the bakery has its own file, engine4/bakery.ts): the GLB is
// loaded as-is (MeshStandardMaterial), the lightmap goes on uv channel 1, and the DIRECT light is live per set: a sun-slot key (so the 2D cards' side gradient follows it), warm lamp
// lights with real card shadows, a hemisphere fill, fog, and per-set atmosphere (rain at the bus stop). `light: "night"` selects each set's second state (the porch at night, the
// balcony's cold dusk before the golden-hour flip). Same colour management as the kitchen; every set sets `root.userData.baked = true` so the clean look leaves its lights alone.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";
import { staticFile } from "remotion";
import { registerPreload } from "../look/preload";
import { CARD_K } from "../look/cardshade";
import { lampFlicker } from "./kitchen";
import type { BuiltSet } from "../sets/types";

type V3 = [number, number, number];
type State = { sun: { color: string; intensity: number; dir: V3 }; hemi: { sky: string; ground: string; intensity: number }; fog: { color: string; near: number; far: number }; lm: number; lamp: number; sky: number; gain: number; skyTint?: string };
type Cfg = {
  id: string; room: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }; spots: Record<string, V3>; views: { name: string; pos: V3; look: V3; fov: number }[];
  lamps: { p: V3; intensity: number; flicker?: number }[]; day: State; night?: State; /** Episode 7: light "interior" = golden hour when given (light "day" = `day`, the sunny state) */ golden?: State;
  /** Episode 7: a big backdrop far behind the baked sky plane, so a camera tilted above the plane sees the sky colour of the state, not the page background */ backdrop?: { day: string; night: string; golden: string }; warm: V3[]; rain?: boolean; stand: { box: V3; size: V3 }[];
};
const loaded: Record<string, { scene: THREE.Group; lm: THREE.Texture } | undefined> = {};
const names: string[] = [];
const reg = (id: string) => {
  if (names.includes(id)) return; names.push(id);
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    registerPreload(Promise.all([
      new GLTFLoader().loadAsync(staticFile(`e4/${id}/${id}.glb`)),
      new EXRLoader().setDataType(THREE.HalfFloatType).loadAsync(staticFile(`e4/${id}/${id}_lm.exr`)),
    ]).then(([g, lm]) => { loaded[id] = { scene: g.scene, lm }; }).catch((e) => { console.error(`e4 ${id}: load failed`, e); }));
  }
};
["porch", "busstop", "callcenter", "balcony", "mainstreet", "bakeryext", "rooftop", "switchboard", "plaza"].forEach(reg);

const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
type Mats = { lit: THREE.MeshStandardMaterial[]; sky: { mat: THREE.MeshStandardMaterial; col: THREE.Color; ei: number }[]; glow: { mat: THREE.MeshStandardMaterial; base: number }[] };
function prepare(root: THREE.Object3D, lm: THREE.Texture): Mats {
  lm.colorSpace = THREE.NoColorSpace; lm.channel = 1; lm.flipY = false; lm.repeat.set(1, -1); lm.offset.set(0, 1); lm.generateMipmaps = false; lm.minFilter = lm.magFilter = THREE.LinearFilter;
  const out: Mats = { lit: [], sky: [], glow: [] };
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial, name = mat.name, emissive = lum(mat.emissive) * mat.emissiveIntensity > 0.05 || name === "sky";
    m.castShadow = !(name === "sky" || name === "glass" || emissive); m.receiveShadow = true;
    mat.aoMap = null; mat.envMapIntensity = 0.4;
    if (emissive) { mat.lightMap = null; if (name === "sky") { mat.emissive.set("#ffffff"); out.sky.push({ mat, col: mat.emissive.clone(), ei: mat.emissiveIntensity }); } else out.glow.push({ mat, base: mat.emissiveIntensity }); }
    else { mat.lightMap = lm; mat.lightMapIntensity = Math.PI; out.lit.push(mat); }
    if (name === "glass") { mat.transparent = true; mat.opacity = 0.1; mat.depthWrite = false; mat.roughness = 0.05; mat.lightMap = null; }
    if (mat.metalness > 0.5) { mat.metalness = 0.45; mat.roughness = Math.max(mat.roughness, 0.32); }   // no environment map in the live scene: full metal renders black
    mat.needsUpdate = true;
  });
  return out;
}

/** rain: short falling streaks, a pure function of time (so chunked renders match) */
function makeRain(box: { x0: number; x1: number; z0: number; z1: number; y: number }) {
  const n = 420, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), base: number[] = []; let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) base.push(box.x0 + rnd() * (box.x1 - box.x0), rnd(), box.z0 + rnd() * (box.z1 - box.z0), 5 + rnd() * 3);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.35, depthWrite: false, fog: false })); lines.frustumCulled = false;
  const update = (t: number) => {
    for (let i = 0; i < n; i++) { const x = base[i * 4], ph = base[i * 4 + 1], z = base[i * 4 + 2], v = base[i * 4 + 3], y = box.y - ((t * v + ph * box.y) % box.y); pos.set([x, y, z, x - 0.02, y + 0.28, z], i * 6); }
    g.attributes.position.needsUpdate = true;
  };
  return { obj: lines, update };
}

const tintOf = (warm: V3[]) => (x: number, y: number, z: number): [number, number, number] => {
  const d = Math.min(...warm.map((p) => Math.hypot(x - p[0], (y - p[1]) * 0.6, z - p[2]))), w = Math.exp(-((d / 1.7) ** 2)) * 0.75;
  return [1 - 0 * w, 1 - 0.22 * w, 1 - 0.45 * w];
};

const build = (cfg: Cfg): BuiltSet => {
  const root = new THREE.Group(); root.userData.baked = true;
  const lamps = cfg.lamps.map((l) => {
    const sp = new THREE.SpotLight(0xffb870, l.intensity, 0, 1.2, 0.9, 2); sp.position.set(...l.p); sp.target.position.set(l.p[0], 0, l.p[2]);
    sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.camera.near = 0.15; sp.shadow.camera.far = 8; sp.shadow.bias = -0.0004; sp.shadow.normalBias = 0.02; sp.shadow.radius = 4; root.add(sp, sp.target); return sp;
  });
  const rain = cfg.rain ? makeRain({ x0: -3.2, x1: 3.2, z0: -2.4, z1: 4.2, y: 4.2 }) : undefined; if (rain) root.add(rain.obj);
  let backdrop: THREE.Mesh | undefined;
  if (cfg.backdrop) { backdrop = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshBasicMaterial({ color: cfg.backdrop.day, toneMapped: false, fog: false, depthWrite: false })); backdrop.position.set(0, 40, -90); backdrop.renderOrder = -10; root.add(backdrop); }
  let mats: Mats | undefined; const L = loaded[cfg.id];
  if (L) { mats = prepare(L.scene, L.lm); root.add(L.scene); }
  else for (const s of cfg.stand) { const m = new THREE.Mesh(new THREE.BoxGeometry(...s.size), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(...s.box); root.add(m); }   // Node: clearance stand-ins
  const e4: NonNullable<BuiltSet["e4"]> = {
    apply: ({ env, focus, t, light }) => {
      const st = light === "night" && cfg.night ? cfg.night : light === "interior" && cfg.golden ? cfg.golden : cfg.day, s = env.sun, d = new THREE.Vector3(...st.sun.dir).normalize();
      s.color.set(st.sun.color); s.intensity = st.sun.intensity * (1 + 0.03 * Math.sin(t * 0.7)); s.position.copy(focus).addScaledVector(d, 60); s.target.position.copy(focus);
      const sc = s.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 20; sc.far = 100; sc.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.radius = 3; s.shadow.mapSize.set(4096, 4096);
      env.hemi.color.set(st.hemi.sky); env.hemi.groundColor.set(st.hemi.ground); env.hemi.intensity = st.hemi.intensity; env.fog.color.set(st.fog.color); env.fog.near = st.fog.near; env.fog.far = st.fog.far;
      CARD_K.uGain.value = st.gain;
      if (backdrop && cfg.backdrop) (backdrop.material as THREE.MeshBasicMaterial).color.set(light === "night" ? cfg.backdrop.night : light === "interior" ? cfg.backdrop.golden : cfg.backdrop.day);
      if (mats) {
        for (const m of mats.lit) m.lightMapIntensity = Math.PI * st.lm;
        for (const k of mats.sky) { k.mat.emissive.set(st.skyTint ?? "#ffffff"); k.mat.emissiveIntensity = k.ei * st.sky; }
        const f0 = lampFlicker(t); for (const g of mats.glow) g.mat.emissiveIntensity = g.base * (0.97 + 0.03 * f0) * (st.lamp > 0.2 ? 1 : 0.7);
      }
      cfg.lamps.forEach((l, i) => { lamps[i].intensity = l.intensity * st.lamp * lampFlicker(t + i * 3.7 + 0) * (l.flicker ?? 1); });
      rain?.update(t);
    },
    tint: tintOf(cfg.warm),
  };
  return { root, env: { clouds: false, sky: false }, spots: cfg.spots, views: cfg.views.map((v) => ({ ...v })), e4 };
};

// ------------------------------------------------------------------------------------------------ the four vignettes
export const PORCH_ROOM = { x0: -1.95, x1: 1.95, z0: -1.55, z1: 3.9, y0: 0.1, y1: 8 };
export const BUSSTOP_ROOM = { x0: -2.55, x1: 2.55, z0: -2.3, z1: 4.3, y0: 0.1, y1: 8 };
export const CALLCENTER_ROOM = { x0: -1.95, x1: 1.95, z0: -2.55, z1: 2.95, y0: 0.1, y1: 2.75 };
export const BALCONY_ROOM = { x0: -1.75, x1: 1.75, z0: -1.35, z1: 3.1, y0: 0.1, y1: 2.7 };
const overcast = (lm: number, sunI: number): State => ({ sun: { color: "#b9c8e8", intensity: sunI, dir: [0.15, 0.7, 0.7] }, hemi: { sky: "#8a9ab8", ground: "#4a4a50", intensity: 0.32 }, fog: { color: "#8c98ac", near: 4, far: 22 }, lm, lamp: 1, sky: 1, gain: 0.9 });

export const PORCH: Cfg = {
  id: "porch", room: PORCH_ROOM, spots: { door: [0.5, 0.35, -0.7], table: [-1.35, 0.35, -0.2], steps: [0, 0.23, 0.6], ground: [0, 0, 2.2], mom: [-0.3, 0.35, -0.3], leo: [0.4, 0, 1.8] },
  views: [{ name: "wide", pos: [1.6, 1.7, 3.4], look: [0, 0.9, -0.5], fov: 50 }, { name: "table", pos: [-0.2, 1.3, 1.0], look: [-1.35, 1.0, -0.55], fov: 38 }],
  lamps: [{ p: [0.5, 2.25, -1.3], intensity: 7, flicker: 1 }, { p: [-1.15, 1.55, -1.2], intensity: 3 }], warm: [[0.5, 2.2, -1.4], [-1.15, 1.55, -1.3]],
  day: overcast(0.9, 1.4), night: { sun: { color: "#4a5f9a", intensity: 0.5, dir: [0.15, 0.7, 0.7] }, hemi: { sky: "#1c2540", ground: "#15141a", intensity: 0.12 }, fog: { color: "#10142a", near: 3, far: 16 }, lm: 0.35, lamp: 1.6, sky: 0.25, gain: 0.75 },
  stand: [{ box: [0, 0.17, -0.6], size: [4, 0.35, 2] }, { box: [0, 0.1, 0.9], size: [2.4, 0.2, 1.2] }, { box: [0, -0.05, 1.2], size: [4.4, 0.1, 5.6] }, { box: [0.5, 1.2, -1.55], size: [3.8, 2.4, 0.3] }],
};
export const BUSSTOP: Cfg = {
  id: "busstop", room: BUSSTOP_ROOM, spots: { shelter: [0, 0.12, -0.9], bench: [0, 0.58, -1.1], puddle: [0.15, 0.12, 0.0], curb: [-0.6, 0.12, 0.5], road: [0, 0, 2.0], tom: [0.15, 0.12, 0.0] },
  views: [{ name: "wide", pos: [1.8, 1.6, 3.6], look: [0, 1.1, -1.0], fov: 50 }],
  lamps: [{ p: [-1.5, 3.42, -0.2], intensity: 14 }], warm: [[-1.5, 3.4, -0.2], [-1.2, 1.4, -2.2]],
  day: { ...overcast(0.85, 0.9), fog: { color: "#7f8b9e", near: 3, far: 18 } }, rain: true,
  stand: [{ box: [0, 0.06, -0.8], size: [5.2, 0.12, 3.2] }, { box: [0, -0.05, 2.6], size: [5.2, 0.1, 3.5] }, { box: [0, 1.7, -2.4], size: [5.2, 3.4, 0.3] }],
};
export const CALLCENTER: Cfg = {
  id: "callcenter", room: CALLCENTER_ROOM, spots: { desk: [-0.2, 0, -0.9], chair: [-0.15, 0.47, -1.05], aisle: [0.4, 0, 0.6], door: [0, 0, 1.9] },
  views: [{ name: "wide", pos: [1.0, 1.5, 2.7], look: [-0.2, 1.0, -1.4], fov: 52 }],
  lamps: [{ p: [0.52, 1.0, -1.95], intensity: 3 }], warm: [[0.52, 1.0, -1.95]],
  day: { sun: { color: "#cfe0ff", intensity: 0.7, dir: [0.1, 0.8, 0.6] }, hemi: { sky: "#b8c8e8", ground: "#3a4050", intensity: 0.34 }, fog: { color: "#2a3042", near: 5, far: 18 }, lm: 1.1, lamp: 1, sky: 1, gain: 0.88 },
  stand: [{ box: [0, -0.05, 0.2], size: [4, 0.1, 5.6] }, { box: [-0.2, 0.37, -1.8], size: [2, 0.74, 0.8] }, { box: [-0.2, 0.85, -2.28], size: [2.26, 1.7, 0.06] }],
};
export const BALCONY: Cfg = {
  id: "balcony", room: BALCONY_ROOM, spots: { rail: [0, 0, -0.9], table: [0.9, 0, -0.5], door: [1.5, 0, 0.15], center: [-0.2, 0, 0.5], chairA: [0.35, 0.42, -0.2], chairB: [1.45, 0.42, -0.35] },
  views: [{ name: "wide", pos: [0.9, 1.45, 2.7], look: [0, 0.9, -0.9], fov: 52 }],
  lamps: [{ p: [1.5, 2.1, 0.15], intensity: 6 }], warm: [[1.7, 1.2, 0.15]],
  // light "interior" = the golden hour (the baked state); light "night" = the cold dusk before the flip: the baked sun is dimmed and the key turns blue
  day: { sun: { color: "#ffc98a", intensity: 3.4, dir: [-0.22, 0.28, -0.93] }, hemi: { sky: "#e8c9a0", ground: "#6a4a30", intensity: 0.3 }, fog: { color: "#e0b890", near: 4, far: 20 }, lm: 1.0, lamp: 0.6, sky: 1, gain: 0.95 },
  night: { sun: { color: "#7d96d8", intensity: 0.9, dir: [-0.1, 0.5, -0.86] }, hemi: { sky: "#546088", ground: "#2a2a3a", intensity: 0.3 }, fog: { color: "#3a4468", near: 3, far: 16 }, lm: 0.28, lamp: 1.2, sky: 0.55, gain: 0.8, skyTint: "#9aa8d8" },
  stand: [{ box: [0, -0.06, 0.9], size: [3.8, 0.12, 4.6] }, { box: [0, 0.55, -1.4], size: [3.6, 1.1, 0.1] }],
};
export const buildE4Porch = () => build(PORCH);
export const buildE4BusStop = () => build(BUSSTOP);
export const buildE4CallCenter = () => build(CALLCENTER);
export const buildE4Balcony = () => build(BALCONY);

// ------------------------------------------------------------------------------------------------ Episode 7 "The Mood-Ring Roofs" (blender/sets/{mainstreet,bakeryext,rooftop,switchboard,plaza}.py)
// light "day" = the sunny storybook state (the baked key), "night" = the cold overcast / night blue of Act 2, "interior" = the warm golden hour of Act 3.
export const MAINSTREET_ROOM = { x0: -4.2, x1: 4.2, z0: -2.35, z1: 5.0, y0: 0.1, y1: 8 };
export const BAKERYEXT_ROOM = { x0: -4.2, x1: 4.2, z0: -1.5, z1: 5.0, y0: 0.1, y1: 8 };
export const ROOFTOP_ROOM = { x0: -2.1, x1: 2.1, z0: -2.1, z1: 4.4, y0: -2.0, y1: 6 };
export const SWITCHBOARD_ROOM = { x0: -2.0, x1: 2.0, z0: -2.3, z1: 4.0, y0: 0.1, y1: 2.5 };
export const PLAZA_ROOM = { x0: -4.5, x1: 4.5, z0: -3.1, z1: 6.5, y0: 0.1, y1: 8 };
const sunny = (sun: string, sunI: number, dir: V3): State => ({ sun: { color: sun, intensity: sunI, dir }, hemi: { sky: "#cfe4ff", ground: "#9a8a68", intensity: 0.5 }, fog: { color: "#cfe0f4", near: 12, far: 60 }, lm: 1.0, lamp: 0.3, sky: 1, gain: 1.0 });
const gloom = (lm: number): State => ({ sun: { color: "#a9b8d8", intensity: 1.1, dir: [-0.15, 0.7, 0.7] }, hemi: { sky: "#8896b8", ground: "#4a4a5a", intensity: 0.46 }, fog: { color: "#6f7c98", near: 6, far: 32 }, lm, lamp: 1.2, sky: 0.1, gain: 0.9, skyTint: "#5a6a98" });
const golden = (lm: number): State => ({ sun: { color: "#ffb870", intensity: 2.9, dir: [-0.5, 0.26, 0.82] }, hemi: { sky: "#f0c898", ground: "#7a5a38", intensity: 0.34 }, fog: { color: "#e8a070", near: 8, far: 40 }, lm, lamp: 0.7, sky: 0.1, gain: 0.98, skyTint: "#ff4400" });
export const MAINSTREET: Cfg = {
  id: "mainstreet", room: MAINSTREET_ROOM, spots: { street: [0, 0, 1.8], walk: [0, 0.12, -1.5], h1: [-3.0, 0.12, -2.3], h2: [-1.5, 0.12, -2.3], h3: [0, 0.12, -2.3], h4: [1.5, 0.12, -2.3], h5: [3.0, 0.12, -2.3] },
  views: [{ name: "wide", pos: [1.2, 1.5, 5.0], look: [0, 2.2, -3.5], fov: 50 }],
  backdrop: { day: "#9fcdf5", night: "#5b6a92", golden: "#e89a60" },
  lamps: [], warm: [], day: sunny("#fff0d0", 3.6, [-0.45, 0.72, 0.6]), night: gloom(0.8), golden: golden(0.9),
  stand: [{ box: [0, -0.05, 1.6], size: [8.4, 0.1, 6.4] }, { box: [0, 0.06, -1.5], size: [8.4, 0.12, 1.8] }, { box: [0, 1.0, -2.9], size: [8.4, 2.0, 1.0] }],
};
export const BAKERYEXT: Cfg = {
  id: "bakeryext", room: BAKERYEXT_ROOM, spots: { door: [-0.4 + 1.25, 0.12, -1.4], bench: [0.2, 0.5, 0.35], lamp: [2.3, 0.12, 0.2], ladder: [1.9, 0.12, 0.8], street: [0, 0, 2.2] },
  views: [{ name: "wide", pos: [1.2, 1.5, 5.6], look: [-0.3, 1.8, -1.6], fov: 50 }],
  lamps: [{ p: [1.92, 3.2, 0.2], intensity: 8 }, { p: [-0.9, 1.4, -1.2], intensity: 4 }], warm: [[1.9, 3.2, 0.2], [-0.9, 1.2, -1.4]], day: sunny("#fff0d0", 3.6, [-0.45, 0.72, 0.6]), night: gloom(0.8), golden: golden(0.9), backdrop: { day: "#9fcdf5", night: "#5b6a92", golden: "#e89a60" },
  stand: [{ box: [0, -0.05, 2.2], size: [9, 0.1, 5.4] }, { box: [0, 0.06, -0.6], size: [9, 0.12, 3.2] }, { box: [-0.4, 1.5, -2.3], size: [4.0, 3.0, 1.4] }],
};
export const ROOFTOP: Cfg = {
  id: "rooftop", room: ROOFTOP_ROOM, spots: { lantern: [0.2, 0, -0.4], ladder: [-1.2, 0, 2.0], hatch: [-1.4, 0.2, -1.2] },
  views: [{ name: "wide", pos: [1.4, 1.5, 4.4], look: [0, 0.9, -0.5], fov: 50 }],
  lamps: [{ p: [0.2, 1.4, -0.4], intensity: 2 }], warm: [], backdrop: { day: "#0e1430", night: "#0e1430", golden: "#0e1430" }, day: { ...gloom(1.0), sun: { color: "#9fb4ff", intensity: 2.4, dir: [-0.5, 0.6, 0.6] }, hemi: { sky: "#5a6aa8", ground: "#2a2a3c", intensity: 0.6 }, fog: { color: "#1c2442", near: 5, far: 30 }, lm: 2.0, sky: 1.1, lamp: 1 },
  stand: [{ box: [0, -0.06, -0.1], size: [4.4, 0.12, 4.2] }, { box: [0, 0.3, -2.2], size: [4.6, 0.6, 0.2] }],
};
export const SWITCHBOARD: Cfg = {
  id: "switchboard", room: SWITCHBOARD_ROOM, spots: { panel: [-0.3, 0, -2.2], master: [1.75, 0, -2.2], desk: [0.2, 0, -0.6], window: [-1.0, 1.8, 2.2] },
  views: [{ name: "wide", pos: [0.9, 1.5, 2.1], look: [-0.2, 1.3, -1.8], fov: 52 }],
  lamps: [{ p: [0.82, 1.1, -0.75], intensity: 10 }, { p: [0.0, 2.45, 0.4], intensity: 6 }], warm: [[0.82, 1.1, -0.75]],
  day: { sun: { color: "#cfe0ff", intensity: 1.2, dir: [0.1, 0.8, 0.6] }, hemi: { sky: "#b8c8d8", ground: "#3a4046", intensity: 0.6 }, fog: { color: "#243034", near: 5, far: 16 }, lm: 2.0, lamp: 1, sky: 1, gain: 0.95 },
  stand: [{ box: [0, -0.05, -0.1], size: [4.2, 0.1, 4.6] }, { box: [0.2, 0.4, -0.6], size: [1.6, 0.8, 0.8] }, { box: [-0.3, 1.45, -2.35], size: [3.2, 1.9, 0.1] }],
};
export const PLAZA: Cfg = {
  id: "plaza", room: PLAZA_ROOM, spots: { door: [0, 0.75, -3.1], balcony: [0, 3.4, -2.2], mic: [0, 3.4, -1.9], plaza: [0, 0, 3.0], steps: [0, 0.45, 0.0] },
  views: [{ name: "wide", pos: [1.0, 1.6, 6.5], look: [0, 2.2, -2.5], fov: 50 }],
  lamps: [], warm: [], day: sunny("#fff0d0", 3.6, [-0.45, 0.72, 0.6]), night: gloom(0.8), golden: golden(0.9), backdrop: { day: "#9fcdf5", night: "#5b6a92", golden: "#e89a60" },
  stand: [{ box: [0, -0.05, 2.6], size: [10, 0.1, 8] }, { box: [0, 0.37, -0.9], size: [4.4, 0.75, 4] }, { box: [0, 2.6, -3.4], size: [7, 5.2, 0.4] }, { box: [0, 3.3, -2.25], size: [3.8, 0.14, 1.9] }],
};
export const buildE4MainStreet = () => build(MAINSTREET);
export const buildE4BakeryExt = () => build(BAKERYEXT);
export const buildE4Rooftop = () => build(ROOFTOP);
export const buildE4Switchboard = () => build(SWITCHBOARD);
export const buildE4Plaza = () => build(PLAZA);
