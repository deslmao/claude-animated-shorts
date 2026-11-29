// Engine 4, Episode 4 (The Reverse-Lie World): three more school sets, procedural PBR like the hallway and gym.
//   e4Cafe       the cafeteria: long lunch tables with benches, a serving counter, tall windows with daylight, a peach mural wall. Light "interior".
//   e4Classroom  a classroom: a green chalkboard (x^2 + 4 = 20), a teacher's desk, three rows of student desks, a window wall, a clock. Light "interior".
//   e4Principal  the principal's office: a mahogany desk with a blotter and a nameplate, a leather chair, a trophy shelf with one EMPTY gold spot, diplomas, a blinds window, a door.
//                Light "interior" (warm lamp, cool window rim). The swinging ceiling lamp is a prop (ceilingLamp) so it can be animated.
// Coordinates (three, metres). Cafe x -3.6..3.6, z -6..3.6, ceiling 3.0. Classroom x -3..3, z -4.2..3.4, ceiling 3.0. Principal x -2.6..2.6, z -2.8..2.8, ceiling 3.1.
import * as THREE from "three";
import { mkTex as ctex } from "./tex";
import type { BuiltSet } from "../sets/types";

export const CAFE_ROOM = { x0: -3.4, x1: 3.4, z0: -5.8, z1: 3.4, y0: 0.1, y1: 2.9 };
export const CLASS_ROOM = { x0: -2.8, x1: 2.8, z0: -4.0, z1: 3.2, y0: 0.1, y1: 2.9 };
export const PRINCIPAL_ROOM = { x0: -2.4, x1: 2.4, z0: -2.6, z1: 3.6, y0: 0.1, y1: 3.0 };

const std = (color: string | THREE.Texture, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ ...(typeof color === "string" ? { color } : { map: color }), roughness: 0.85, metalness: 0, ...o });
const mk = (root: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, o: { cast?: boolean; ry?: number } = {}) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.rotation.y = o.ry ?? 0; mesh.castShadow = o.cast ?? true; mesh.receiveShadow = true; root.add(mesh); return mesh; };
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

const checkTex = (name: string, a: string, b: string, rx: number, rz: number) => { const t = ctex(name, 512, 512, (g) => {
  const r = rng(13); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 64, y * 64, 64, 64); g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(x * 64, y * 64, 64, 64); }
  g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i <= 8; i++) { g.fillRect(i * 64 - 1, 0, 2, 512); g.fillRect(0, i * 64 - 1, 512, 2); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); return t; };
const woodTex = (name: string, base: string, planks: number) => ctex(name, 512, 512, (g) => {
  const r = rng(5); g.fillStyle = base; g.fillRect(0, 0, 512, 512); const w = 512 / planks;
  for (let i = 0; i < planks; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,220,170" : "40,20,8"},${0.05 + r() * 0.1})`; g.fillRect(i * w, 0, w - 1, 512); g.fillStyle = "rgba(30,15,5,0.5)"; g.fillRect(i * w + w - 1.5, 0, 1.5, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(40,20,8,${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 20 + r() * 60, 1); }
});
const windowTex = (name: string) => ctex(name, 256, 384, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#bfe3ff"); gr.addColorStop(1, "#fff6dc"); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#ffffff"; for (const [x, y, w] of [[30, 70, 90], [140, 40, 80], [90, 130, 110]]) { g.beginPath(); g.ellipse(x + w / 2, y, w / 2, 16, 0, 0, 6.3); g.fill(); }
  g.strokeStyle = "#e9eef5"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 374); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 384); g.moveTo(0, 192); g.lineTo(256, 192); g.stroke();
});

// ---------------------------------------------------------------- cafeteria
const muralTex = () => ctex("e4cafemural", 1024, 256, (g) => {
  g.fillStyle = "#f2c9a0"; g.fillRect(0, 0, 1024, 256);
  const cols = ["#e8554e", "#f2b632", "#58b368", "#4a90d9", "#a36bd1"];
  for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(40 + i * 86, 150 + Math.sin(i * 1.7) * 36, 34 + (i % 3) * 8, 0, 6.3); g.fill(); g.fillStyle = "#3a2a1c"; g.fillRect(34 + i * 86, 190 + Math.sin(i * 1.7) * 36, 12, 60); }
  g.fillStyle = "#7a3a1c"; g.font = "900 70px Arial Black, sans-serif"; g.textAlign = "center"; g.fillText("EAT WELL, LEARN WELL", 512, 90);
});
export const buildE4Cafe = (): BuiltSet => {
  const root = new THREE.Group();
  mk(root, new THREE.PlaneGeometry(7.6, 10.4).rotateX(-Math.PI / 2), std(checkTex("e4cafefloor", "#d6cdb6", "#c3b99f", 3, 4), { roughness: 0.32, metalness: 0.05 }), 0, 0, -1.2, { cast: false });
  const wall = std("#f0d3b0", { roughness: 0.92 });
  mk(root, box(7.8, 3.1, 0.2), wall, 0, 1.55, -6.1, { cast: false }); mk(root, box(7.8, 3.1, 0.2), wall, 0, 1.55, 3.6, { cast: false });
  mk(root, box(0.2, 3.1, 10.2), wall, -3.7, 1.55, -1.2, { cast: false }); mk(root, box(0.2, 3.1, 10.2), wall, 3.7, 1.55, -1.2, { cast: false }); mk(root, box(7.8, 0.1, 10.4), std("#ece8de"), 0, 3.05, -1.2, { cast: false });
  mk(root, new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ map: muralTex(), roughness: 0.9 }), 0, 1.9, -5.98, { cast: false });
  // the window wall (right): three tall panes of daylight
  const win = windowTex("e4cafewin");
  for (let i = 0; i < 3; i++) mk(root, new THREE.PlaneGeometry(1.5, 1.9).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: win, toneMapped: false }), 3.58, 1.65, -3.6 + i * 2.6, { cast: false });
  // the serving counter on the left: a steel counter with a tray rail, a warm heat lamp
  mk(root, box(0.8, 0.95, 5.2), std("#b8bec6", { roughness: 0.35, metalness: 0.7 }), -3.1, 0.475, -3.0); mk(root, box(0.95, 0.06, 5.2), std("#d9dde2", { roughness: 0.25, metalness: 0.8 }), -3.05, 0.97, -3.0);
  mk(root, box(0.04, 0.5, 5.0), std("#cfd5db", { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.35 }), -2.75, 1.25, -3.0, { cast: false });
  // three long tables with benches, two rows deep
  const top = std("#cfa972", { roughness: 0.55 }), steel = std("#8a9098", { roughness: 0.4, metalness: 0.7 }), bench = std("#3a7bc8", { roughness: 0.5 });
  const table = (x: number, z: number) => {
    mk(root, box(2.8, 0.06, 0.85), top, x, 0.75, z); for (const sx of [-1.25, 1.25]) for (const sz of [-0.34, 0.34]) mk(root, box(0.05, 0.72, 0.05), steel, x + sx, 0.36, z + sz);
    for (const sz of [-0.78, 0.78]) { mk(root, box(2.7, 0.05, 0.28), bench, x, 0.45, z + sz); for (const sx of [-1.15, 1.15]) mk(root, box(0.05, 0.43, 0.05), steel, x + sx, 0.21, z + sz); }
  };
  for (const [x, z] of [[0, -1.3], [0, -3.7], [-0.2, 1.4]] as [number, number][]) table(x, z);
  // ceiling light panels (warm-white) and a heat lamp glow over the counter
  const panels: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.MeshStandardMaterial({ color: "#fff6e6", emissive: "#fff0d6", emissiveIntensity: 2.0 }); panels.push(m); mk(root, box(1.3, 0.05, 0.5), m, (i % 2 ? 1.4 : -1.4), 3.0, 2.4 - Math.floor(i / 2) * 3.2, { cast: false }); }
  const lights = [[0, 2.5, 2.0], [0, 2.5, -1.5], [0, 2.5, -4.5]].map(([x, y, z]) => { const p = new THREE.PointLight(0xfff0dc, 0, 8, 1.6); p.position.set(x, y, z); root.add(p); return p; });
  const key = new THREE.SpotLight(0xfff3dd, 0, 0, 0.95, 0.7, 1.5); key.position.set(0.8, 2.85, 2.4); key.target.position.set(0, 0.9, -1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 0.5; key.shadow.bias = -0.0004; root.add(key, key.target);
  const e4: NonNullable<BuiltSet["e4"]> = {
    apply: ({ env, focus, t }) => {
      const s = env.sun; s.color.set("#fff0d6"); s.intensity = 1.1; s.position.copy(focus).add(new THREE.Vector3(-8, 14, 3)); s.target.position.copy(focus);
      const sc = s.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 6; sc.far = 40; sc.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.mapSize.set(2048, 2048);
      env.hemi.color.set("#ffe9cc"); env.hemi.groundColor.set("#8a6a48"); env.hemi.intensity = 1.0; env.fog.color.set("#f2dcc0"); env.fog.near = 10; env.fog.far = 40;
      key.intensity = 44; for (const l of lights) l.intensity = 14; panels.forEach((m, i) => { m.emissiveIntensity = 2.0 + 0.06 * Math.sin(t * 38 + i * 3) * (i === 3 ? 1 : 0.2); });
    },
    tint: () => [1.02, 0.99, 0.95],
  };
  return { root, env: { clouds: false, sky: false }, spots: { table: [0, 0, -0.4], far: [0, 0, -4.6], door: [2.4, 0, 3.0] }, views: [{ name: "cafe", pos: [2.4, 1.6, 3.0], look: [0, 0.9, -2], fov: 52 }], e4 };
};

// ---------------------------------------------------------------- classroom
const boardTex = () => ctex("e4chalkboard", 1024, 384, (g) => {
  g.fillStyle = "#24473a"; g.fillRect(0, 0, 1024, 384); const r = rng(9); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * 1024, r() * 384, 80 + r() * 160, 3); }
  g.fillStyle = "#f4f4ec"; g.font = "700 70px 'Comic Sans MS', Arial, sans-serif"; g.textAlign = "left"; g.fillText("x² + 4 = 20", 60, 120); g.fillText("x = 4", 60, 215); g.font = "700 46px 'Comic Sans MS', Arial, sans-serif"; g.fillText("TEST FRIDAY!", 560, 310);
  g.strokeStyle = "#f4f4ec"; g.lineWidth = 6; g.strokeRect(520, 250, 440, 90);
});
export const buildE4Classroom = (): BuiltSet => {
  const root = new THREE.Group();
  const fl = woodTex("e4classfloor", "#b88a55", 10); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3);
  mk(root, new THREE.PlaneGeometry(6.2, 8).rotateX(-Math.PI / 2), std(fl, { roughness: 0.5 }), 0, 0, -0.4, { cast: false });
  const wall = std("#e9e2cc", { roughness: 0.92 });
  mk(root, box(6.4, 3.1, 0.2), wall, 0, 1.55, -4.4, { cast: false }); mk(root, box(6.4, 3.1, 0.2), wall, 0, 1.55, 3.6, { cast: false });
  mk(root, box(0.2, 3.1, 8.2), wall, -3.1, 1.55, -0.4, { cast: false }); mk(root, box(0.2, 3.1, 8.2), wall, 3.1, 1.55, -0.4, { cast: false }); mk(root, box(6.4, 0.1, 8.2), std("#ece8de"), 0, 3.05, -0.4, { cast: false });
  mk(root, new THREE.PlaneGeometry(4.0, 1.5), new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.8 }), 0, 1.65, -4.28, { cast: false }); mk(root, box(4.2, 0.08, 0.1), std("#7a5230"), 0, 0.88, -4.24, { cast: false }); mk(root, box(4.2, 0.08, 0.1), std("#7a5230"), 0, 2.43, -4.24, { cast: false });
  // the window wall (right): daylight panes
  const win = windowTex("e4classwin"); for (let i = 0; i < 3; i++) mk(root, new THREE.PlaneGeometry(1.4, 1.8).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: win, toneMapped: false }), 2.98, 1.7, -3.0 + i * 2.6, { cast: false });
  // a wall clock over the board
  const clock = ctex("e4classclock", 128, 128, (g) => { g.fillStyle = "#f4f4ec"; g.beginPath(); g.arc(64, 64, 60, 0, 6.3); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 6; g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 74); g.stroke(); });
  mk(root, new THREE.CircleGeometry(0.2, 32), new THREE.MeshStandardMaterial({ map: clock, roughness: 0.6 }), 1.7, 2.7, -4.27, { cast: false });
  // the teacher's desk (left-front of the board) and three rows of student desks
  const wood = std("#8c5a34", { roughness: 0.55 }), metal = std("#6c7480", { roughness: 0.4, metalness: 0.7 });
  mk(root, box(1.5, 0.06, 0.7), wood, -1.6, 0.76, -3.2); mk(root, box(1.4, 0.7, 0.62), wood, -1.6, 0.38, -3.2); mk(root, box(0.28, 0.18, 0.2), std("#c43b2f"), -1.1, 0.88, -3.2);
  for (let r = 0; r < 3; r++) for (const x of [-1.8, 0, 1.8]) { const z = -1.0 + r * 1.5; mk(root, box(0.8, 0.05, 0.55), std("#d6b98a", { roughness: 0.5 }), x, 0.72, z); for (const sx of [-0.34, 0.34]) mk(root, box(0.04, 0.7, 0.04), metal, x + sx, 0.35, z - 0.2); mk(root, box(0.42, 0.04, 0.4), std("#3a7bc8"), x, 0.44, z + 0.6); mk(root, box(0.42, 0.42, 0.04), std("#3a7bc8"), x, 0.68, z + 0.8); }
  const panels: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.MeshStandardMaterial({ color: "#f4f8ff", emissive: "#eef4ff", emissiveIntensity: 2.2 }); panels.push(m); mk(root, box(1.1, 0.05, 0.38), m, i % 2 ? 1.3 : -1.3, 3.0, 2.8 - Math.floor(i / 2) * 2.8, { cast: false }); }
  const lights = [[0, 2.6, 2.4], [0, 2.6, -0.6], [0, 2.6, -3.0]].map(([x, y, z]) => { const p = new THREE.PointLight(0xeaf2ff, 0, 7.5, 1.6); p.position.set(x, y, z); root.add(p); return p; });
  const key = new THREE.SpotLight(0xf6f1e6, 0, 0, 0.95, 0.7, 1.5); key.position.set(0.4, 2.85, 2.8); key.target.position.set(0, 1.0, -1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 0.5; key.shadow.bias = -0.0004; root.add(key, key.target);
  const e4: NonNullable<BuiltSet["e4"]> = {
    apply: ({ env, focus, t }) => {
      const s = env.sun; s.color.set("#fff4de"); s.intensity = 1.3; s.position.copy(focus).add(new THREE.Vector3(-9, 12, 2)); s.target.position.copy(focus);
      const sc = s.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 6; sc.far = 40; sc.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.mapSize.set(2048, 2048);
      env.hemi.color.set("#e8eefc"); env.hemi.groundColor.set("#8a6a48"); env.hemi.intensity = 1.0; env.fog.color.set("#e6e0cf"); env.fog.near = 9; env.fog.far = 36;
      key.intensity = 46; for (const l of lights) l.intensity = 14; panels.forEach((m, i) => { m.emissiveIntensity = 2.1 + 0.06 * Math.sin(t * 40 + i * 2) * (i === 2 ? 1 : 0.2); });
    },
    tint: () => [1.0, 1.0, 1.0],
  };
  return { root, env: { clouds: false, sky: false }, spots: { front: [0, 0, -2.4], mid: [0, 0, 0.4], door: [2.4, 0, 3.0] }, views: [{ name: "class", pos: [2.0, 1.6, 3.0], look: [0, 1.1, -2.4], fov: 52 }], e4 };
};

// ---------------------------------------------------------------- the principal's office
const carpetTex = () => { const t = ctex("e4principalcarpet", 256, 256, (g) => { const r = rng(21); g.fillStyle = "#4a2230"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,200,200" : "20,0,10"},${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; };
const diplomaTex = (name: string) => ctex(name, 128, 96, (g) => { g.fillStyle = "#f4ecd2"; g.fillRect(0, 0, 128, 96); g.strokeStyle = "#8a5a1c"; g.lineWidth = 6; g.strokeRect(4, 4, 120, 88); g.fillStyle = "#3a2a1c"; g.fillRect(24, 28, 80, 5); g.fillRect(34, 44, 60, 4); g.fillRect(34, 56, 60, 4); g.fillStyle = "#c8252d"; g.beginPath(); g.arc(96, 74, 8, 0, 6.3); g.fill(); });
export const buildE4Principal = (): BuiltSet => {
  const root = new THREE.Group();
  mk(root, new THREE.PlaneGeometry(5.0, 7.0).rotateX(-Math.PI / 2), std(carpetTex(), { roughness: 0.95 }), 0, 0, 0.5, { cast: false });
  const wall = std("#d8cdb4", { roughness: 0.9 }), panel = std(woodTex("e4principalpanel", "#6a3e22", 8), { roughness: 0.5 });
  mk(root, box(5.2, 3.2, 0.2), wall, 0, 1.6, -2.9, { cast: false }); mk(root, box(5.2, 3.2, 0.2), wall, 0, 1.6, 4.0, { cast: false });
  mk(root, box(0.2, 3.2, 7.0), wall, -2.5, 1.6, 0.5, { cast: false }); mk(root, box(0.2, 3.2, 7.0), wall, 2.5, 1.6, 0.5, { cast: false }); mk(root, box(5.2, 0.1, 7.0), std("#ece8de"), 0, 3.15, 0.5, { cast: false });
  mk(root, box(5.0, 1.0, 0.06), panel, 0, 0.5, -2.78, { cast: false }); mk(root, box(0.06, 1.0, 6.8), panel, -2.38, 0.5, 0.5, { cast: false }); mk(root, box(0.06, 1.0, 6.8), panel, 2.38, 0.5, 0.5, { cast: false });
  // the big desk, a blotter, the chair behind it
  const mah = std("#5a2e1a", { roughness: 0.4, metalness: 0.05 });
  mk(root, box(1.9, 0.07, 0.9), mah, 0, 0.78, -1.3); mk(root, box(1.8, 0.72, 0.8), mah, 0, 0.36, -1.3); mk(root, box(1.0, 0.012, 0.55), std("#1f3a2a", { roughness: 0.8 }), 0, 0.82, -1.25, { cast: false });
  mk(root, box(0.55, 0.9, 0.55), std("#2a1a14", { roughness: 0.6 }), 0, 0.5, -2.15); mk(root, box(0.6, 0.12, 0.55), std("#2a1a14", { roughness: 0.6 }), 0, 0.5, -2.15); mk(root, box(0.55, 0.6, 0.1), std("#2a1a14", { roughness: 0.6 }), 0, 1.0, -2.45);
  // the trophy shelf on the back wall: three trophies and one EMPTY gold spot with a dust outline
  mk(root, box(2.4, 0.06, 0.28), mah, 0, 1.9, -2.7); mk(root, box(0.06, 0.6, 0.2), mah, -1.15, 2.17, -2.72, { cast: false }); mk(root, box(0.06, 0.6, 0.2), mah, 1.15, 2.17, -2.72, { cast: false });
  const gold = std("#e0b030", { roughness: 0.25, metalness: 0.9 });
  for (const x of [-0.95, -0.55, 0.85]) { mk(root, new THREE.CylinderGeometry(0.06, 0.08, 0.04, 14), std("#3a2a1c"), x, 1.95, -2.7); mk(root, new THREE.CylinderGeometry(0.05, 0.02, 0.2, 14), gold, x, 2.07, -2.7); mk(root, new THREE.SphereGeometry(0.08, 14, 10), gold, x, 2.24, -2.7); }
  const dust = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshBasicMaterial({ map: ctex("e4dustspot", 64, 96, (g) => { g.fillStyle = "rgba(60,45,30,0.0)"; g.fillRect(0, 0, 64, 96); g.fillStyle = "rgba(70,55,38,0.5)"; g.beginPath(); g.ellipse(32, 84, 28, 8, 0, 0, 6.3); g.fill(); g.fillRect(28, 30, 8, 54); g.beginPath(); g.arc(32, 28, 18, 0, 6.3); g.fill(); }), transparent: true, depthWrite: false })); dust.position.set(0.15, 2.18, -2.66); root.add(dust);
  // diplomas and the school flag
  for (const [x, y] of [[-1.6, 1.9], [-1.1, 1.95], [1.7, 1.9]] as [number, number][]) mk(root, new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({ map: diplomaTex("e4diploma" + x), roughness: 0.8 }), x, y + 0.2, -2.78, { cast: false });
  // the window (right wall) with cool light through blinds, and the door (left wall)
  const win = windowTex("e4principalwin"); mk(root, new THREE.PlaneGeometry(1.5, 1.7).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: win, toneMapped: false }), 2.38, 1.7, -0.6, { cast: false });
  for (let i = 0; i < 9; i++) mk(root, box(0.02, 0.05, 1.5), std("#f0ece0", { roughness: 0.7 }), 2.33, 0.95 + i * 0.19, -0.6, { cast: false });
  mk(root, box(0.08, 2.2, 1.0), std("#6b3b24", { roughness: 0.5 }), -2.42, 1.1, 1.4); mk(root, box(0.12, 0.2, 0.06), std("#cfd6e0", { roughness: 0.2, metalness: 0.9 }), -2.36, 1.05, 1.0);
  mk(root, new THREE.PlaneGeometry(0.5, 0.18).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: ctex("e4principalsign", 256, 96, (g) => { g.fillStyle = "#f4ecd2"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#3a2a1c"; g.font = "900 36px Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PRINCIPAL", 128, 48); }), toneMapped: false }), -2.36, 2.0, 1.4, { cast: false });
  // warm lamp on the credenza and a cool rim from the window
  mk(root, box(0.9, 0.7, 0.4), mah, 1.6, 0.35, -2.55); const lampM = new THREE.MeshStandardMaterial({ color: "#ffe3b0", emissive: "#ffcf80", emissiveIntensity: 2.6 }); mk(root, new THREE.SphereGeometry(0.1, 16, 12), lampM, 1.6, 0.9, -2.55, { cast: false });
  const warm = new THREE.PointLight(0xffc886, 0, 6, 1.6); warm.position.set(1.4, 1.0, -2.1); root.add(warm);
  const cool = new THREE.SpotLight(0xbcd6ff, 0, 0, 0.9, 0.8, 1.4); cool.position.set(2.2, 2.2, -0.2); cool.target.position.set(0, 1.0, -1.0); root.add(cool, cool.target);
  const key = new THREE.SpotLight(0xfff0d8, 0, 0, 0.95, 0.7, 1.5); key.position.set(-0.6, 2.9, 2.2); key.target.position.set(0, 1.0, -0.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 0.5; key.shadow.bias = -0.0004; root.add(key, key.target);
  const e4: NonNullable<BuiltSet["e4"]> = {
    apply: ({ env, focus, t }) => {
      const s = env.sun; s.color.set("#cfe0ff"); s.intensity = 0.8; s.position.copy(focus).add(new THREE.Vector3(9, 9, 1)); s.target.position.copy(focus);
      const sc = s.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 4; sc.far = 40; sc.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.mapSize.set(2048, 2048);
      env.hemi.color.set("#d9c9b0"); env.hemi.groundColor.set("#4a2230"); env.hemi.intensity = 0.95; env.fog.color.set("#3a2c26"); env.fog.near = 7; env.fog.far = 26;
      key.intensity = 40; warm.intensity = 14 + 0.6 * Math.sin(t * 6); cool.intensity = 70; lampM.emissiveIntensity = 2.4 + 0.1 * Math.sin(t * 5);
    },
    tint: () => [1.04, 0.98, 0.92],
  };
  return { root, env: { clouds: false, sky: false }, spots: { desk: [0, 0, -0.3], door: [-2.0, 0, 1.4], front: [0, 0, 1.2] }, views: [{ name: "office", pos: [1.6, 1.6, 2.4], look: [0, 1.1, -1.4], fov: 52 }], e4 };
};

// ---------------------------------------------------------------- the library (Episode 5)
//   e4Library  tall bookshelves down both side walls (a canvas of coloured spines), two reading tables with chairs, a notice shelf on the back wall for the warning poster,
//              warm green-shaded lamps, a window with dusty light. Light "interior". x -3..3, z -4.2..3.4, ceiling 3.0
export const LIBRARY_ROOM = { x0: -2.8, x1: 2.8, z0: -4.0, z1: 3.2, y0: 0.1, y1: 2.9 };
const spineTex = () => { const t = ctex("e4spines", 512, 512, (g) => {
  const r = rng(31), cols = ["#8a2a2a", "#2a5a8a", "#2a7a4a", "#8a6a2a", "#5a2a7a", "#c8a050", "#3a3a4a", "#a04a2a"];
  g.fillStyle = "#3a2410"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 5; row++) { let x = 6; while (x < 500) { const w = 14 + r() * 22, h = 70 + r() * 20; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, row * 100 + 100 - h, w, h); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 2, row * 100 + 100 - h + 6, 3, h - 12); x += w + 1; } g.fillStyle = "#24160a"; g.fillRect(0, row * 100 + 98, 512, 6); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; };
export const buildE4Library = (): BuiltSet => {
  const root = new THREE.Group();
  mk(root, new THREE.PlaneGeometry(6.2, 8).rotateX(-Math.PI / 2), std(woodTex("e4libfloor", "#6a4a2a", 9), { roughness: 0.45 }), 0, 0, -0.4, { cast: false });
  const wall = std("#e4d8bc", { roughness: 0.9 });
  mk(root, box(6.4, 3.1, 0.2), wall, 0, 1.55, -4.4, { cast: false }); mk(root, box(6.4, 3.1, 0.2), wall, 0, 1.55, 3.6, { cast: false }); mk(root, box(0.2, 3.1, 8.2), wall, -3.1, 1.55, -0.4, { cast: false }); mk(root, box(0.2, 3.1, 8.2), wall, 3.1, 1.55, -0.4, { cast: false }); mk(root, box(6.4, 0.1, 8.2), std("#ece8de"), 0, 3.05, -0.4, { cast: false });
  const spines = new THREE.MeshStandardMaterial({ map: spineTex(), roughness: 0.8 });
  for (const sx of [-1, 1]) { mk(root, box(0.4, 2.6, 7.4), std("#4a2c12", { roughness: 0.6 }), sx * 2.85, 1.3, -0.4); mk(root, new THREE.PlaneGeometry(7.2, 2.5).rotateY(-sx * Math.PI / 2), spines, sx * 2.64, 1.3, -0.4, { cast: false }); }
  // the back wall: a notice shelf for the warning poster, and a window with dust
  mk(root, box(1.8, 0.06, 0.3), std("#4a2c12", { roughness: 0.6 }), 0, 1.0, -4.2); mk(root, box(1.8, 1.6, 0.08), std("#9a7a50", { roughness: 0.9 }), 0, 1.9, -4.28, { cast: false });
  const win = windowTex("e4libwin"); mk(root, new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshBasicMaterial({ map: win, toneMapped: false }), -1.9, 2.0, -4.28, { cast: false });
  // two reading tables with four chairs each (seat tops at 0.45)
  const top = std("#a0703a", { roughness: 0.5 }), chair = std("#3a7bc8");
  for (const x of [-1.1, 1.1]) { mk(root, box(1.5, 0.06, 0.8), top, x, 0.76, -0.8); for (const sx of [-0.65, 0.65]) for (const sz of [-0.3, 0.3]) mk(root, box(0.05, 0.74, 0.05), std("#5a3a1a"), x + sx, 0.37, -0.8 + sz);
    for (const sx of [-0.4, 0.4]) for (const sz of [-0.75, 0.75]) { mk(root, box(0.42, 0.04, 0.42), chair, x + sx, 0.43, -0.8 + sz); mk(root, box(0.42, 0.42, 0.04), chair, x + sx, 0.66, -0.8 + sz + (sz > 0 ? 0.2 : -0.2)); } }
  const lampM = new THREE.MeshStandardMaterial({ color: "#ffe9b0", emissive: "#ffd070", emissiveIntensity: 2.4 });
  for (const x of [-1.1, 1.1]) { mk(root, new THREE.ConeGeometry(0.14, 0.12, 16, 1, true), std("#2f5d3a", { side: THREE.DoubleSide }), x, 1.0, -0.8, { cast: false }); mk(root, new THREE.SphereGeometry(0.05, 12, 8), lampM, x, 0.94, -0.8, { cast: false }); }
  const warm = [-1.1, 1.1].map((x) => { const l = new THREE.PointLight(0xffd890, 0, 5, 1.6); l.position.set(x, 1.3, -0.8); root.add(l); return l; });
  const key = new THREE.SpotLight(0xfff0d8, 0, 0, 0.95, 0.7, 1.5); key.position.set(0.4, 2.85, 2.4); key.target.position.set(0, 1.0, -1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 0.5; key.shadow.bias = -0.0004; root.add(key, key.target);
  const e4: NonNullable<BuiltSet["e4"]> = {
    apply: ({ env, focus, t }) => {
      const s = env.sun; s.color.set("#ffe9c8"); s.intensity = 1.0; s.position.copy(focus).add(new THREE.Vector3(-8, 10, 4)); s.target.position.copy(focus);
      const sc = s.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 4; sc.far = 40; sc.updateProjectionMatrix(); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; s.shadow.mapSize.set(2048, 2048);
      env.hemi.color.set("#e6d8b8"); env.hemi.groundColor.set("#5a3a1a"); env.hemi.intensity = 0.9; env.fog.color.set("#d8c8a8"); env.fog.near = 8; env.fog.far = 30;
      key.intensity = 36; warm.forEach((l, i) => { l.intensity = 12 + 0.5 * Math.sin(t * 3 + i); });
    },
    tint: () => [1.03, 0.99, 0.94],
  };
  return { root, env: { clouds: false, sky: false }, spots: { table: [0, 0, 0.6], shelf: [0, 0, -3.4], door: [2.4, 0, 3.0] }, views: [{ name: "library", pos: [2.0, 1.6, 3.0], look: [0, 1.1, -2.4], fov: 52 }], e4 };
};
