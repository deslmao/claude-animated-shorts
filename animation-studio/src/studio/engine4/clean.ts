// Engine 4.5 CLEAN LOOK (opt-in: `cleanLook: true` on an Engine 4 storyboard; every new episode from Episode 6 sets it).
// Episodes 1-5 never call any of this, so they render exactly as before.
//
// What it does to a built set (once, on first use, `cleanSet`) and to its lights (every frame, `cleanFrame`):
//  1. Tone and glare: AgX tone mapping and a soft bloom are set in look/StudioFilm; here the ceiling panels' emissive is pulled down, the
//     hemisphere/ambient and the ceiling point lights are scaled back, so nothing clips to #FFFFFF.
//  2. Episode 1's lighting formula: ONE warm practical (a pendant bulb, a point light) + a directional window key light (the sun slot, low
//     and warm, long grounded shadows) + stronger ambient occlusion (N8AO, in StudioFilm). No flat overhead flood.
//  3. No flat untextured surfaces: flat-colour floors/walls/ceilings/doors/lockers get procedural PBR detail (plaster bump + roughness,
//     plank or tile grain with a glossier floor, scuffed metal roughness) and a cohesive per-room colour palette (no white-on-white).
//  4. Lived-in dressing: 4-6 small grounded background props per room (wall clock, posters, a corkboard, a plant, a rug, a bin) and a pendant lamp.
// Matte character cards are done in look/cardshade.ts (the `uMatte` uniform, set by SetWorld).
import * as THREE from "three";
import { ctex } from "../materials/paint";
import { HALLWAY_ROOM, GYM_ROOM } from "./school";
import { CAFE_ROOM, CLASS_ROOM, PRINCIPAL_ROOM, LIBRARY_ROOM } from "./school2";
import { BEDROOM_ROOM, OFFICE_ROOM } from "./rooms";

type Room = { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number };
type Palette = { wall: string; trim: string; ceiling: string; floor?: string; rug?: string };
type Kit = { room: Room; pal: Palette; rug?: boolean; plant?: boolean; hall?: boolean; practical?: boolean };

/** per-set room, palette and which dressing fits (sets not listed: only the lighting and the materials apply, no dressing) */
export const CLEAN_KITS: Record<string, Kit> = {
  e4Hallway: { room: HALLWAY_ROOM, pal: { wall: "#b7c8b0", trim: "#7a1d1d", ceiling: "#d9d3c4", floor: "#c9bfa6" }, hall: true, practical: true },
  e4Classroom: { room: CLASS_ROOM, pal: { wall: "#e2d1a8", trim: "#2f6fb3", ceiling: "#dcd2bd", floor: "#b98a55" }, plant: true, practical: true },
  e4Cafe: { room: CAFE_ROOM, pal: { wall: "#ebc79c", trim: "#c8552d", ceiling: "#ddd0bb", floor: "#c9a77c" }, plant: true, practical: true },
  e4Library: { room: LIBRARY_ROOM, pal: { wall: "#cdb98f", trim: "#4a6b3a", ceiling: "#d5c9ae", floor: "#9a6b3e", rug: "#7a2f2f" }, rug: true, plant: true, practical: true },
  e4Principal: { room: PRINCIPAL_ROOM, pal: { wall: "#c4ab88", trim: "#6a2430", ceiling: "#d2c4a8", floor: "#7d5530", rug: "#5a2230" }, rug: true, plant: true, practical: true },
  e4Gym: { room: GYM_ROOM, pal: { wall: "#c9b48a", trim: "#c8252d", ceiling: "#9a948a", floor: "#c89a5a" } },
  e4Bedroom: { room: BEDROOM_ROOM, pal: { wall: "#c9bcd0", trim: "#5b4a78", ceiling: "#dcd3dc", floor: "#a8794a", rug: "#4a5f8a" }, rug: true, plant: true, practical: true },
  e4Office: { room: OFFICE_ROOM, pal: { wall: "#bcc7c0", trim: "#37524a", ceiling: "#d6d6cf", floor: "#8a8f94", rug: "#37524a" }, rug: true, plant: true, practical: true },
};

// ---- procedural PBR detail (canvas textures, shared through ctex's cache; clones only change the repeat)
const grey = (g: CanvasRenderingContext2D, w: number, h: number, base: number) => { g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, w, h); };
const plasterTex = () => ctex("cl_plaster", 256, 256, (g, r) => { grey(g, 256, 256, 150); for (let i = 0; i < 1800; i++) { const v = 110 + Math.floor(r() * 90); g.fillStyle = `rgba(${v},${v},${v},0.5)`; g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3); } });
const grainTex = () => ctex("cl_grain", 256, 256, (g, r) => { grey(g, 256, 256, 226); for (let i = 0; i < 70; i++) { const v = 170 + Math.floor(r() * 60); g.fillStyle = `rgba(${v - 30},${v - 38},${v - 52},0.35)`; g.fillRect(0, r() * 256, 256, 1 + r() * 2); } for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(60,40,20,0.22)"; g.fillRect(i * 43, 0, 1.5, 256); } });
const scuffTex = () => ctex("cl_scuff", 256, 256, (g, r) => { grey(g, 256, 256, 120); for (let i = 0; i < 160; i++) { const v = 60 + Math.floor(r() * 150); g.strokeStyle = `rgba(${v},${v},${v},0.55)`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 12); g.stroke(); } });
const tiled = (t: THREE.Texture, rx: number, ry: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };

const box3 = new THREE.Box3(), size = new THREE.Vector3(), ctr = new THREE.Vector3();
const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const done = new WeakSet<THREE.Material>();

const detail = (root: THREE.Object3D, pal: Palette) => {
  const wallC = new THREE.Color(pal.wall), ceilC = new THREE.Color(pal.ceiling), floorC = new THREE.Color(pal.floor ?? "#b89a74");
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mat = m.material as THREE.Material;
    if (!(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial || done.has(mat)) return;
    const s = mat as THREE.MeshStandardMaterial;
    if (s.transparent || s.emissiveIntensity > 0.5 && lum(s.emissive) > 0.3) return;    // glass, light panels
    box3.setFromObject(m); box3.getSize(size); box3.getCenter(ctr);
    const flat = !s.map, light = lum(s.color) > 0.6, area = size.x * size.z;
    const horiz = size.y < 0.3 && area > 6, vert = (size.x < 0.4 || size.z < 0.4) && size.y > 1.2 && Math.max(size.x, size.z) > 2;
    if (horiz && ctr.y < 0.3) {                                           // the floor: grain, a glossier, grounded specular
      if (flat) { s.map = tiled(grainTex(), size.x / 1.6, size.z / 1.6); s.color.copy(floorC); }
      s.bumpMap = tiled(grainTex(), size.x / 1.6, size.z / 1.6); s.bumpScale = 0.5; s.roughness = Math.min(s.roughness, 0.5); s.metalness = Math.max(s.metalness, 0.02); s.needsUpdate = true; done.add(mat);
    } else if (horiz && ctr.y > 2) {                                      // the ceiling: warm, soft, never white
      if (flat) s.color.copy(ceilC); s.roughness = 0.95; s.bumpMap = tiled(plasterTex(), 4, 4); s.bumpScale = 0.3; s.needsUpdate = true; done.add(mat);
    } else if (vert) {                                                    // walls: painted plaster, in the room's palette
      if (flat) { if (light) s.color.lerp(wallC, 0.88); s.roughnessMap = tiled(plasterTex(), size.x / 1.5, 2); s.bumpMap = tiled(plasterTex(), size.x / 1.5, 2); s.bumpScale = 0.6; s.roughness = 0.92; }
      else { s.roughnessMap = tiled(scuffTex(), 3, 1); s.metalness = Math.max(s.metalness, 0.3); s.roughness = Math.min(s.roughness, 0.6); }   // lockers: scuffed metal
      s.needsUpdate = true; done.add(mat);
    } else if (size.y > 1.8 && size.y < 2.6 && size.x > 0.5 && size.x < 1.5 && Math.min(size.x, size.z) < 0.2) {   // doors: scuffed, slightly metallic
      s.roughnessMap = tiled(scuffTex(), 1, 2); s.bumpMap = tiled(scuffTex(), 1, 2); s.bumpScale = 0.08; s.metalness = Math.max(s.metalness, 0.12); s.needsUpdate = true; done.add(mat);
    }
  });
};

// ---- dressing: small grounded props (wall-mounted or against a wall / in a corner, never in the playing area)
const mkM = (root: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = false; q.receiveShadow = true; root.add(q); return q; };
const std = (c: string | THREE.Texture, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ ...(typeof c === "string" ? { color: c } : { map: c }), roughness: 0.85, ...o });
const clockTex = () => ctex("cl_clock", 256, 256, (g) => { g.fillStyle = "#f4efe2"; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.strokeStyle = "#2a2a2a"; g.lineWidth = 10; g.stroke(); g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.beginPath(); g.moveTo(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 48, 128 - 28); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 20, 128 - 82); g.stroke(); });
const posterTex = (key: string, a: string, b: string, word: string) => ctex("cl_poster_" + key, 256, 340, (g) => { const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 256, 340); g.fillStyle = "#ffffff"; g.globalAlpha = 0.9; g.beginPath(); g.arc(128, 130, 62, 0, 6.3); g.fill(); g.globalAlpha = 1; g.fillStyle = b; g.beginPath(); g.moveTo(128, 78); g.lineTo(168, 170); g.lineTo(88, 170); g.closePath(); g.fill(); g.fillStyle = "#ffffff"; g.font = "900 38px Arial Black, sans-serif"; g.textAlign = "center"; g.fillText(word, 128, 262); g.fillRect(40, 286, 176, 6); });
const corkTex = () => ctex("cl_cork", 256, 170, (g, r) => { g.fillStyle = "#b98a58"; g.fillRect(0, 0, 256, 170); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${100 + r() * 60},${60 + r() * 40},30,0.35)`; g.fillRect(r() * 256, r() * 170, 2, 2); } const cols = ["#ffffff", "#fff3a0", "#ffb3c6", "#a8e6ff"]; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 4]; g.fillRect(14 + (i % 3) * 80, 14 + Math.floor(i / 3) * 76, 64, 58); g.fillStyle = "#c0392b"; g.beginPath(); g.arc(46 + (i % 3) * 80, 18 + Math.floor(i / 3) * 76, 4, 0, 6.3); g.fill(); g.fillStyle = "#666"; for (let k = 0; k < 4; k++) g.fillRect(22 + (i % 3) * 80, 34 + Math.floor(i / 3) * 76 + k * 9, 46, 3); } });

/** adds the dressing and the warm pendant practical; returns the practical light so cleanFrame can keep its level */
const dress = (root: THREE.Object3D, kit: Kit): THREE.PointLight | undefined => {
  const R = kit.room, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2, ceil = Math.min(R.y1, 3.0), g = new THREE.Group(); g.name = "cleanDressing"; root.add(g);
  const frame = std("#3a2a1e", { roughness: 0.5 });
  const wallClock = (x: number, y: number, z: number, ry: number) => { mkM(g, new THREE.CircleGeometry(0.2, 28), std(clockTex(), { roughness: 0.4 }), x, y, z, ry); mkM(g, new THREE.CylinderGeometry(0.215, 0.215, 0.03, 28).rotateX(Math.PI / 2), frame, x + Math.sin(ry) * -0.012, y, z + Math.cos(ry) * -0.012, ry); };
  const poster = (key: string, a: string, b: string, word: string, x: number, y: number, z: number, ry: number) => { mkM(g, new THREE.PlaneGeometry(0.42, 0.56), std(posterTex(key, a, b, word), { roughness: 0.7 }), x, y, z, ry); mkM(g, new THREE.PlaneGeometry(0.46, 0.6), frame, x + Math.sin(ry) * -0.006, y, z + Math.cos(ry) * -0.006, ry); };
  const cork = (x: number, y: number, z: number, ry: number) => { mkM(g, new THREE.PlaneGeometry(1.0, 0.66), std(corkTex(), { roughness: 0.95 }), x, y, z, ry); mkM(g, new THREE.PlaneGeometry(1.06, 0.72), frame, x + Math.sin(ry) * -0.006, y, z + Math.cos(ry) * -0.006, ry); };
  if (kit.hall) {   // the corridor: above the lockers on the side walls, a mat and a bin at the far end
    wallClock(R.x1 - 0.03, 2.42, -2.2, -Math.PI / 2);
    poster("a", "#2f6fb3", "#1d428a", "READ", R.x0 + 0.03, 2.4, -3.0, Math.PI / 2); poster("b", "#c8552d", "#7a1d1d", "TEAM", R.x0 + 0.03, 2.4, -7.2, Math.PI / 2); poster("c", "#4a6b3a", "#27421f", "GROW", R.x1 - 0.03, 2.4, -6.6, -Math.PI / 2);
    mkM(g, new THREE.BoxGeometry(1.4, 0.015, 0.8), std("#6b2a2a", { roughness: 0.95 }), 0, 0.01, -8.2);
    mkM(g, new THREE.CylinderGeometry(0.2, 0.17, 0.5, 16), std("#3a4a56", { roughness: 0.5, metalness: 0.4 }), R.x1 - 0.45, 0.25, -8.1);
  } else {
    // side walls only (the back wall carries each set's own board, shelves and windows): posters on the left wall, a clock and a corkboard on the right
    const left = R.x0 + 0.03, right = R.x1 - 0.03, L = R.z1 - R.z0, hy = Math.min(1.75, ceil - 0.9);
    poster("a", "#2f6fb3", "#1d428a", "READ", left, hy, R.z0 + 0.3 * L, Math.PI / 2);
    poster("b", "#c8552d", "#7a1d1d", "TEAM", left, hy, R.z0 + 0.62 * L, Math.PI / 2);
    wallClock(right, Math.min(2.25, ceil - 0.5), R.z0 + 0.42 * L, -Math.PI / 2);
    cork(right, hy, R.z0 + 0.72 * L, -Math.PI / 2);
    if (kit.plant) { mkM(g, new THREE.CylinderGeometry(0.17, 0.13, 0.3, 14), std("#8a4b2a", { roughness: 0.8 }), R.x1 - 0.4, 0.15, R.z0 + 0.4); const leaf = std("#3e7d3a", { roughness: 0.8 }); for (let i = 0; i < 5; i++) { const lf = mkM(g, new THREE.SphereGeometry(0.17, 10, 8), leaf, R.x1 - 0.4 + Math.cos(i * 1.26) * 0.12, 0.5 + (i % 2) * 0.12, R.z0 + 0.4 + Math.sin(i * 1.26) * 0.12); lf.scale.set(1, 1.3, 1); } }
    if (kit.rug) mkM(g, new THREE.BoxGeometry(2.6, 0.012, 1.7), std(kit.pal.rug ?? "#6b2a2a", { roughness: 0.97 }), cx, 0.008, cz + 0.2);
    mkM(g, new THREE.CylinderGeometry(0.17, 0.14, 0.4, 14), std("#3a4a56", { roughness: 0.5, metalness: 0.4 }), R.x0 + 0.35, 0.2, R.z0 + 0.4);   // a bin
  }
  if (!kit.practical) return undefined;
  // the warm practical: a pendant bulb (emissive, kept under the bloom threshold) and its point light
  mkM(g, new THREE.CylinderGeometry(0.004, 0.004, 0.5, 6), std("#222"), cx, ceil - 0.25, cz - 0.3);
  mkM(g, new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshStandardMaterial({ color: "#ffe2b0", emissive: "#ffb768", emissiveIntensity: 1.1 }), cx, ceil - 0.55, cz - 0.3);
  const p = new THREE.PointLight(0xffb066, 9, 7, 1.7); p.position.set(cx, ceil - 0.6, cz - 0.3); p.castShadow = false; p.userData.cleanPractical = true; g.add(p);
  return p;
};

type CleanState = { practical?: THREE.PointLight; emissive: { m: THREE.MeshStandardMaterial; base: number }[]; kit?: Kit; baked?: boolean };
const states = new WeakMap<THREE.Object3D, CleanState>();

/** once per built set: textures, palette, dressing and the warm practical (sets without a kit get the lighting and materials only) */
export const cleanSet = (setId: string, root: THREE.Object3D) => {
  if (states.has(root)) return;
  if (root.userData.baked) { states.set(root, { emissive: [], baked: true }); return; }   // a Blender-baked set keeps its own lights, textures and dressing
  const kit = CLEAN_KITS[setId], emissive: CleanState["emissive"] = [];
  if (kit) detail(root, kit.pal);
  root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && m.isMeshStandardMaterial && m.emissiveIntensity > 1) emissive.push({ m, base: m.emissiveIntensity }); });
  const practical = kit ? dress(root, kit) : undefined;
  states.set(root, { practical, emissive, kit });
};

const written = new WeakMap<THREE.Light, number>();
/** scales a light that the set rewrote this frame (a set assigns absolute values each frame; if it did not, we do not compound) */
const scaleLight = (l: THREE.Light, k: number) => { if (written.get(l) === l.intensity) return; const v = l.intensity * k; l.intensity = v; written.set(l, v); };

/** every frame, AFTER the set's own light rig: tone the flood down, aim a warm directional window key low across the floor, keep the practical on */
export const cleanFrame = (root: THREE.Object3D, ctx: { env: { sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; fog: THREE.Fog }; focus: THREE.Vector3 }) => {
  const st = states.get(root); if (!st || st.baked) return;
  scaleLight(ctx.env.hemi, 0.4);
  root.traverse((o) => {
    const l = o as THREE.Light;
    if ((l as THREE.PointLight).isPointLight && !l.userData.cleanPractical) scaleLight(l, 0.45);
    else if ((l as THREE.SpotLight).isSpotLight) scaleLight(l, 0.8);
  });
  for (const e of st.emissive) e.m.emissiveIntensity = Math.min(e.m.emissiveIntensity, e.base * 0.35 + 0.1);     // blown-out ceiling panels
  const sun = ctx.env.sun; sun.color.set("#ffe3bf"); sun.intensity = 2.0;
  sun.position.copy(ctx.focus).add(new THREE.Vector3(5.2, 7.4, 3.6)); sun.target.position.copy(ctx.focus);       // ~42 degrees: long, readable shadows
  ctx.env.fog.color.lerp(new THREE.Color("#d9cdb8"), 0.6);
  if (st.practical) st.practical.intensity = 9;
};
