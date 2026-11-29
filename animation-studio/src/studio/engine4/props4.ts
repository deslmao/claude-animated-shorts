// Engine 4, Episode 4 (The Reverse-Lie World): the story props.
//   heightBadge   a crisp 2D-canvas floating height tag over an actor ("5'4\"", "7'0\"", "0'6\""); variant "v1>v2>v3": each step shows the next value with an eased number bump (same clock as lvlBadge)
//   popPuff       the comic cloud of a shrink or grow: variant "up" | "down"; step 1 bursts it (easeOutBack out, then fades) over the body
//   ceilingLamp   the principal's hanging lamp: variant = the shot second it is hit; a damped pendulum swings from then on
//   reverseCharm  the glowing purple amulet. Steps: 1 glows in, 2 a bright crack, 3 it shatters into shards and a purple ring. Rides a ball plan (hold / flight / rest) like the coin
//   arrowGlyph    a floating arrow that flips on step 1 (variant "down>up" or "up>down")
//   brokenLocker  a dented locker door hanging open with books spilling out
//   schoolTrophy  the gold school trophy (cup on a plinth)
//   giantPencil   a real-size pencil standing against a mug (so a six-inch boy stands beside something taller than he is)
//   coffeeMug     a white coffee mug with steam
//   detentionSlip a pink DETENTION slip lying on the desk
//   pizzaTray     a school lunch tray with a pizza slice that has one bite out
// Everything is a pure function of the shot time (chunked renders match). All meshes are lit by the room.
import * as THREE from "three";
import { easeSnap } from "./ease";
import { easeOutBack } from "./motion";
import { mkTex } from "./tex";
import type { PropRig } from "../props/registry";
import type { At } from "../props/kit";

const faceCam = (root: THREE.Object3D, cam: THREE.Vector3) => { root.rotation.y = Math.atan2(cam.x - root.position.x, cam.z - root.position.z); };
const std = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; return q; };
const staticRig = (a: At, make: (g: THREE.Group) => void, tick?: (g: THREE.Group, t: number, step: number) => void): PropRig => {
  const root = new THREE.Group(), inner = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.rotation.y = a.yaw ?? 0; root.scale.setScalar(a.s ?? 1); root.add(inner); make(inner);
  return { root, update: (st) => { if (tick) tick(inner, st.track?.t ?? 0, st.step ?? 0); } };
};

// ------------------------------------------------------------------ height badge
/** the tag colour from the height in inches: short = pink, normal = cyan, tall = orange, towering = red */
export const heightTier = (v: string): { main: string; glow: string } => {
  const m = v.match(/(\d+)'(\d+)/), inch = m ? Number(m[1]) * 12 + Number(m[2]) : 60;
  if (inch < 24) return { main: "#ff4fd0", glow: "#ff2fa8" };
  if (inch < 54) return { main: "#ff9ec6", glow: "#ff5f9e" };
  if (inch < 72) return { main: "#6fe3ff", glow: "#2fb4ff" };
  if (inch < 90) return { main: "#ffb04a", glow: "#ff7a00" };
  return { main: "#ff6a4a", glow: "#ff2a1a" };
};
const hbCache = new Map<string, THREE.Texture>();
const hbTex = (v: string): THREE.Texture => {
  const hit = hbCache.get(v); if (hit) return hit;
  const t = mkTex("hb" + v, 512, 256, (g) => {
    const { main, glow } = heightTier(v);
    g.clearRect(0, 0, 512, 256); g.shadowColor = glow; g.shadowBlur = 26; g.fillStyle = "rgba(6,12,30,0.92)"; g.beginPath(); g.roundRect(26, 30, 460, 196, 34); g.fill();
    g.lineWidth = 10; g.strokeStyle = main; g.stroke(); g.shadowBlur = 0; g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; g.beginPath(); g.roundRect(40, 44, 432, 168, 24); g.stroke();
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = main; g.font = "900 40px Arial Black, Arial, sans-serif"; g.fillText("HEIGHT", 256, 76);
    g.shadowColor = glow; g.shadowBlur = 18; g.fillStyle = "#ffffff"; g.font = "900 112px Impact, Arial Black, sans-serif"; g.fillText(v, 256, 158); g.shadowBlur = 0; g.fillStyle = main; g.globalAlpha = 0.9; g.fillText(v, 256, 158); g.globalAlpha = 1;
  });
  hbCache.set(v, t); return t;
};
export const heightBadgeRig = (a: At, variant?: string): PropRig => {
  const vals = (variant ?? "5'0\"").split(">");
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: hbTex(vals[0]), transparent: true, depthWrite: false, toneMapped: false }); mat.color.setScalar(1.35);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), mat); plane.renderOrder = 8; pivot.add(plane);
  let shown = vals[0];
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0, k = easeSnap(Math.min(1, s));
    const idx = Math.max(0, Math.min(vals.length - 1, Math.ceil(s - 0.002) - 1)), v = vals[idx], frac = s - Math.floor(s), bump = s > 1 && frac > 0 && frac < 1 ? Math.sin(Math.PI * frac) * 0.3 : 0;
    if (v !== shown) { shown = v; mat.map = hbTex(v); mat.needsUpdate = true; }
    root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? 0.32), st.target[2]);
    faceCam(root, st.camPos);
    pivot.scale.setScalar(Math.max(0.001, k) * (1 + bump)); pivot.position.y = 0.018 * Math.sin(t * 2.3); pivot.rotation.z = 0.03 * Math.sin(t * 1.7);
  } };
};

// ------------------------------------------------------------------ pop puff
const puffTex = (dir: string) => mkTex("puff" + dir, 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  const blobs: [number, number, number][] = [[256, 300, 110], [160, 330, 80], [352, 330, 84], [210, 220, 78], [310, 224, 82], [256, 150, 70], [120, 250, 56], [392, 250, 58]];
  g.lineJoin = "round"; g.strokeStyle = "#1a1a2e"; g.lineWidth = 14; g.fillStyle = "#ffffff";
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r + 7, 0, 6.3); g.stroke(); }
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = "#dfe6f2"; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x + 14, y + 16, r * 0.62, 0, 6.3); g.fill(); }
  g.fillStyle = dir === "up" ? "#ffd23a" : "#ff6a8a"; g.font = "900 130px Impact, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("POP!", 256, 280);
  g.fillStyle = dir === "up" ? "#ffb400" : "#e0325a"; for (const [x, y] of [[70, 80], [440, 90], [60, 420], [450, 430]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 34, ang = (i * Math.PI) / 5; g.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r); } g.closePath(); g.fill(); }
});
export const popPuffRig = (a: At, variant?: string): PropRig => {
  const dir = variant === "up" ? "up" : "down";
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: puffTex(dir), transparent: true, depthWrite: false, depthTest: false, toneMapped: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), mat); plane.renderOrder = 9; pivot.add(plane);
  return { root, update: (st) => {
    const s = Math.max(0, Math.min(1, st.step ?? 0)); root.visible = s > 0 && s < 1;
    if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? -0.5), st.target[2]);
    // pulled toward the camera and drawn over the card, so the cloud never slices through the character (Episode 4 preview-1 fix)
    { const dx = st.camPos.x - root.position.x, dz = st.camPos.z - root.position.z, dl = Math.hypot(dx, dz) || 1, off = Math.min(0.6, 0.12 + 0.18 * (a.s ?? 1)); root.position.x += (dx / dl) * off; root.position.z += (dz / dl) * off; }
    faceCam(root, st.camPos);
    const e = easeOutBack(Math.min(1, s / 0.55), 2.2); pivot.scale.setScalar(Math.max(0.001, 0.25 + 0.95 * e)); pivot.rotation.z = (dir === "up" ? -0.18 : 0.18) * (1 - s);
    mat.opacity = s < 0.55 ? 1 : 1 - (s - 0.55) / 0.45;
  } };
};

// ------------------------------------------------------------------ the swinging ceiling lamp
export const ceilingLampRig = (a: At, variant?: string): PropRig => {
  const t0 = Number(variant ?? "999") || 999;
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1);
  const pivot = new THREE.Group(); pivot.position.y = 2.75; root.add(pivot);
  const len = 0.85, shade = new THREE.MeshStandardMaterial({ color: "#2f5d3a", roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }), glow = new THREE.MeshStandardMaterial({ color: "#fff2c8", emissive: "#ffe7a0", emissiveIntensity: 3.2 });
  pivot.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, len, 6), std("#222"), 0, -len / 2, 0));
  const shadeM = mesh(new THREE.ConeGeometry(0.26, 0.2, 24, 1, true), shade, 0, -len - 0.04, 0); pivot.add(shadeM); pivot.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), glow, 0, -len - 0.1, 0));
  const pl = new THREE.PointLight(0xffe2a8, 0, 5, 1.6); pl.position.set(0, -len - 0.2, 0); pivot.add(pl);
  return { root, update: (st) => {
    const t = st.track?.t ?? 0, u = t - t0, amp = u < 0 ? 0 : 0.5 * Math.exp(-u * 0.55), sw = amp * Math.sin(u * 4.2);
    pivot.rotation.z = sw; pivot.rotation.x = 0.4 * sw; pl.intensity = 9;
  } };
};

// ------------------------------------------------------------------ the Reverse Charm
const shardGeom = new THREE.TetrahedronGeometry(0.03);
export const reverseCharmRig = (a: At): PropRig => {
  const root = new THREE.Group(), sc = a.s ?? 1; root.scale.setScalar(sc);
  const hold = new THREE.Group(); root.add(hold);
  const purple = new THREE.MeshStandardMaterial({ color: "#8a3dff", emissive: "#b46bff", emissiveIntensity: 2.6, roughness: 0.25, metalness: 0.3 });
  const gem = mesh(new THREE.OctahedronGeometry(0.07), purple); gem.scale.set(1, 1.4, 0.7); hold.add(gem);
  const ring = mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 28), new THREE.MeshStandardMaterial({ color: "#d8b04a", metalness: 0.9, roughness: 0.25 })); hold.add(ring);
  const chain = mesh(new THREE.TorusGeometry(0.14, 0.004, 6, 24, Math.PI), new THREE.MeshStandardMaterial({ color: "#c9a24a", metalness: 0.9, roughness: 0.3 }), 0, 0.12, 0); hold.add(chain);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: mkTex("charmhalo", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(190,120,255,0.95)"); gr.addColorStop(0.4, "rgba(150,70,255,0.45)"); gr.addColorStop(1, "rgba(120,40,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); halo.renderOrder = 7; hold.add(halo);
  const crackMat = new THREE.MeshBasicMaterial({ map: mkTex("charmcrack", 128, 256, (g) => { g.clearRect(0, 0, 128, 256); g.strokeStyle = "#fff6ff"; g.lineWidth = 7; g.shadowColor = "#ffffff"; g.shadowBlur = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(66, 10); g.lineTo(52, 70); g.lineTo(80, 118); g.lineTo(48, 176); g.lineTo(70, 246); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(80, 118); g.lineTo(112, 140); g.moveTo(52, 70); g.lineTo(20, 86); g.stroke(); }), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.24), crackMat); crack.position.z = 0.06; crack.renderOrder = 9; hold.add(crack);
  const pl = new THREE.PointLight(0xb46bff, 0, 3, 1.5); hold.add(pl);
  const shards = Array.from({ length: 16 }, (_, i) => { const m = mesh(shardGeom, purple); m.visible = false; root.add(m); const ang = (i / 16) * Math.PI * 2, el = 0.3 + ((i * 37) % 10) / 14; return { m, v: new THREE.Vector3(Math.cos(ang) * (0.7 + (i % 3) * 0.3), el * 1.6, Math.sin(ang) * (0.7 + (i % 4) * 0.2)), spin: 3 + (i % 5) }; });
  const ringFx = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#b46bff", transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); ringFx.visible = false; root.add(ringFx);
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0, tp = st.track?.pos;
    if (tp) { hold.position.set(tp[0], tp[1], tp[2]); } else hold.position.set(0, 0, 0);
    const shattered = s >= 2.0, k = easeSnap(Math.min(1, s));
    hold.visible = s > 0 && !shattered; hold.scale.setScalar(Math.max(0.001, k) * (1 + 0.04 * Math.sin(t * 6)));
    gem.rotation.y = t * 1.4; halo.scale.setScalar(1 + 0.12 * Math.sin(t * 5)); faceCam(halo, st.camPos);
    purple.emissiveIntensity = 2.4 + 0.5 * Math.sin(t * 7); pl.intensity = 5;
    const c = Math.max(0, Math.min(1, s - 1)); crack.visible = s > 1 && !shattered; crackMat.opacity = c < 1 ? c : 1; faceCam(crack, st.camPos); crack.position.set(0, 0, 0); crack.translateZ(0.06);
    const u = Math.max(0, Math.min(1, s - 2));
    for (const sh of shards) { sh.m.visible = shattered; if (!shattered) continue; const e = 1 - (1 - u) * (1 - u); sh.m.position.set(hold.position.x + sh.v.x * e * 0.9, hold.position.y + sh.v.y * e * 0.9 - 1.2 * u * u, hold.position.z + sh.v.z * e * 0.9); sh.m.rotation.set(u * sh.spin, u * sh.spin * 0.7, 0); sh.m.scale.setScalar(1 + 1.5 * (1 - u)); }
    ringFx.visible = shattered && u < 1; ringFx.position.set(hold.position.x, Math.max(0.03, hold.position.y), hold.position.z); const rr = 0.2 + 7 * (1 - (1 - u) * (1 - u)); ringFx.scale.set(rr, 1, rr); (ringFx.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - u) * (1 - u);
  } };
};

// ------------------------------------------------------------------ the arrow glyph
export const arrowGlyphRig = (a: At, variant?: string): PropRig => {
  const [from, to] = (variant ?? "down>up").split(">");
  const tex = (d: string) => mkTex("arrow" + d, 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.shadowColor = d === "up" ? "#3dffa0" : "#ff4a5a"; g.shadowBlur = 24; g.fillStyle = d === "up" ? "#3dffa0" : "#ff4a5a"; g.beginPath(); if (d === "up") { g.moveTo(128, 30); g.lineTo(220, 140); g.lineTo(158, 140); g.lineTo(158, 226); g.lineTo(98, 226); g.lineTo(98, 140); g.lineTo(36, 140); } else { g.moveTo(128, 226); g.lineTo(220, 116); g.lineTo(158, 116); g.lineTo(158, 30); g.lineTo(98, 30); g.lineTo(98, 116); g.lineTo(36, 116); } g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = "#ffffff"; g.stroke(); });
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: tex(from), transparent: true, depthWrite: false, toneMapped: false }); mat.color.setScalar(1.3);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), mat); plane.renderOrder = 8; pivot.add(plane); let cur = from;
  return { root, update: (st) => { const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = true; const flip = s >= 1; const d = flip ? to : from; if (d !== cur) { cur = d; mat.map = tex(d); mat.needsUpdate = true; } faceCam(root, st.camPos); const pop = s > 0 && s < 1 ? Math.sin(Math.PI * s) * 0.35 : 0; pivot.scale.setScalar(1 + pop); pivot.rotation.y = s > 0 && s < 1 ? Math.PI * s : 0; pivot.position.y = 0.02 * Math.sin(t * 2.4); } };
};

// ------------------------------------------------------------------ static story props
export const brokenLockerRig = (a: At): PropRig => staticRig(a, (g) => {
  const blue = std("#2f6fb3", { roughness: 0.5, metalness: 0.2 }), dark = std("#0e1a2e");
  g.add(mesh(new THREE.BoxGeometry(0.46, 1.9, 0.4), dark, 0, 0.95, -0.02));
  const door = new THREE.Group(); door.position.set(-0.23, 0.95, 0.2); door.rotation.y = -1.15; door.rotation.z = 0.06; door.add(mesh(new THREE.BoxGeometry(0.46, 1.85, 0.03), blue, 0.23, 0, 0)); door.add(mesh(new THREE.BoxGeometry(0.2, 0.3, 0.035), std("#1d4f86", { roughness: 0.4 }), 0.23, 0.2, 0.0)); g.add(door);
  const dent = mesh(new THREE.SphereGeometry(0.12, 12, 8), std("#245b99", { roughness: 0.4 }), 0.18, -0.2, 0.02); dent.scale.set(1, 1.2, 0.3); door.add(dent);
  const bookC = ["#c8252d", "#2a5fb8", "#e0a526", "#2a9d8f"]; for (let i = 0; i < 6; i++) { const bk = mesh(new THREE.BoxGeometry(0.22, 0.04, 0.3), std(bookC[i % 4]), 0.25 + (i % 3) * 0.12, 0.03 + Math.floor(i / 3) * 0.045, 0.45 + (i % 2) * 0.2); bk.rotation.y = i * 0.9; g.add(bk); }
  g.add(mesh(new THREE.BoxGeometry(0.2, 0.27, 0.01), std("#ffffff", { roughness: 0.9 }), 0.0, 1.0, 0.2));
});
export const schoolTrophyRig = (a: At): PropRig => staticRig(a, (g) => {
  const gold = std("#e0b030", { roughness: 0.22, metalness: 0.95 }); g.add(mesh(new THREE.BoxGeometry(0.2, 0.06, 0.2), std("#3a2a1c", { roughness: 0.4 }), 0, 0.03, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.04, 20), gold, 0, 0.08, 0)); g.add(mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.16, 12), gold, 0, 0.18, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.045, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#e0b030", roughness: 0.22, metalness: 0.95, side: THREE.DoubleSide }), 0, 0.34, 0));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 16), gold, sx * 0.115, 0.34, 0));
});
export const giantPencilRig = (a: At): PropRig => staticRig(a, (g) => {
  const body = std("#f2c230", { roughness: 0.5 }), len = 0.3;
  const p = new THREE.Group(); p.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, len, 6), body, 0, len / 2, 0)); p.add(mesh(new THREE.ConeGeometry(0.011, 0.035, 6), std("#e8c9a0"), 0, len + 0.0175, 0)); p.add(mesh(new THREE.ConeGeometry(0.0055, 0.018, 6), std("#222"), 0, len + 0.044, 0)); p.add(mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.03, 12), std("#c0c6cf", { metalness: 0.8, roughness: 0.3 }), 0, 0.015, 0)); p.add(mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.024, 12), std("#e84a8f"), 0, -0.005, 0));
  p.rotation.z = -0.28; p.position.set(0, 0.02, 0); g.add(p);
});
export const coffeeMugRig = (a: At): PropRig => staticRig(a, (g) => {
  const w = std("#f4f2ee", { roughness: 0.25 }); g.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#f4f2ee", roughness: 0.25, side: THREE.DoubleSide }), 0, 0.05, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.008, 24), w, 0, 0.004, 0)); g.add(mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.006, 24), std("#3a1c0c", { roughness: 0.2 }), 0, 0.088, 0)); { const hd = mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 16, Math.PI), w, 0.05, 0.05, 0); hd.rotation.z = -Math.PI / 2; g.add(hd); }
  const steam = std("#ffffff", { transparent: true, opacity: 0.35, roughness: 1 }); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.014, 8, 6), steam, (i - 1) * 0.015, 0.14 + i * 0.03, 0));
}, (g, t) => { g.children.slice(-3).forEach((c, i) => { c.position.y = 0.12 + ((t * 0.05 + i * 0.03) % 0.09); (c as THREE.Mesh).scale.setScalar(1 + ((t * 0.6 + i * 0.3) % 1)); }); });
export const detentionSlipRig = (a: At): PropRig => staticRig(a, (g) => {
  const tex = mkTex("detslip", 256, 160, (c) => { c.fillStyle = "#ffb3c8"; c.fillRect(0, 0, 256, 160); c.strokeStyle = "#b02a50"; c.lineWidth = 6; c.strokeRect(4, 4, 248, 152); c.fillStyle = "#b02a50"; c.font = "900 38px Arial Black, sans-serif"; c.textAlign = "center"; c.fillText("DETENTION", 128, 62); c.fillStyle = "#6a1a30"; c.fillRect(30, 84, 196, 5); c.font = "700 24px Arial, sans-serif"; c.fillText("1 MONTH", 128, 128); });
  const m = mesh(new THREE.PlaneGeometry(0.16, 0.1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0.004, 0); g.add(m);
});
export const pizzaTrayRig = (a: At): PropRig => staticRig(a, (g) => {
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.02, 0.3), std("#c43b2f", { roughness: 0.6 }), 0, 0.01, 0));
  const slice = new THREE.Group(); slice.position.set(-0.03, 0.026, 0); const cr = std("#e0a050", { roughness: 0.8 }), ch = std("#f2b632", { roughness: 0.4 });
  slice.add(mesh(new THREE.ConeGeometry(0.1, 0.012, 3).rotateX(0), cr)); const top = mesh(new THREE.ConeGeometry(0.092, 0.006, 3), ch, 0, 0.008, 0); slice.add(top);
  for (const [x, z] of [[0.0, 0.01], [-0.03, -0.02], [0.03, -0.01]]) slice.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 10), std("#b02a2a"), x, 0.013, z));
  slice.rotation.y = Math.PI / 2; g.add(slice); g.add(mesh(new THREE.SphereGeometry(0.034, 10, 8), std("#f4f1ea"), 0.14, 0.03, -0.06).translateY(-0.0)); g.add(mesh(new THREE.BoxGeometry(0.07, 0.04, 0.07), std("#fff3c2"), 0.14, 0.04, 0.07));
});

// ------------------------------------------------------------------ Engine 4.5 comic overlays (Lane 4)
//   angerVein   a red 4-arc anger cross that pulses beside the head      sweatDrop   a blue drop (and a smaller one) sliding down the temple
//   shockLines  radial burst lines round the head (white with a dark edge)  smugSparkle  a gold 4-point glint that twinkles on the cheek
// Hover them on an actor (`hover: { who, side, lift }`): step 1 pops it in with an easeOutBack, then it idles until the shot ends. 0.45 m across x scale.
export type ComicKind = "angerVein" | "sweatDrop" | "shockLines" | "smugSparkle";
const comicTex = (kind: ComicKind) => mkTex("comic" + kind, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.lineCap = "round"; g.lineJoin = "round";
  if (kind === "angerVein") {
    g.strokeStyle = "#1a1a2e"; g.fillStyle = "#e8252d";
    for (const [cx, cy, sx, sy] of [[88, 88, 1, 1], [168, 88, -1, 1], [88, 168, 1, -1], [168, 168, -1, -1]] as [number, number, number, number][]) {
      g.beginPath(); g.moveTo(128 + sx * 6, 128 + sy * 6); g.quadraticCurveTo(cx + sx * -2, 128 + sy * 6, cx + sx * -4, cy + sy * -4); g.quadraticCurveTo(128 + sx * 6, cy + sy * -4, 128 + sx * 6, 128 + sy * 6); g.closePath(); g.lineWidth = 10; g.stroke(); g.fill();
    }
  } else if (kind === "sweatDrop") {
    for (const [x, y, r, a] of [[110, 120, 44, 1], [180, 70, 22, 0.9]] as [number, number, number, number][]) {
      g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - r * 1.5); g.bezierCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r, x, y + r); g.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * 0.2, x, y - r * 1.5); g.closePath();
      g.fillStyle = "#7fd4ff"; g.strokeStyle = "#1a1a2e"; g.lineWidth = 8; g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(x - r * 0.35, y + r * 0.15, r * 0.18, r * 0.34, 0.3, 0, 6.3); g.fill();
    }
    g.globalAlpha = 1;
  } else if (kind === "shockLines") {
    for (let i = 0; i < 14; i++) { const ang = (i / 14) * Math.PI * 2 + 0.2, r0 = 78 + (i % 2) * 12, r1 = 122 + (i % 3) * 4; g.strokeStyle = "#1a1a2e"; g.lineWidth = 15; g.beginPath(); g.moveTo(128 + Math.cos(ang) * r0, 128 + Math.sin(ang) * r0); g.lineTo(128 + Math.cos(ang) * r1, 128 + Math.sin(ang) * r1); g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.stroke(); }
  } else {
    g.shadowColor = "#ffb400"; g.shadowBlur = 18; g.fillStyle = "#ffd23a"; g.strokeStyle = "#1a1a2e"; g.lineWidth = 7;
    g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 22 : 100, ang = (i * Math.PI) / 4 - Math.PI / 2; g.lineTo(128 + Math.cos(ang) * r, 128 + Math.sin(ang) * r); } g.closePath(); g.stroke(); g.fill();
    g.shadowBlur = 0; g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(128, 128, 14, 0, 6.3); g.fill();
  }
});
export const comicOverlayRig = (kind: ComicKind) => (a: At): PropRig => {
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: comicTex(kind), transparent: true, depthWrite: false, toneMapped: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), mat); plane.renderOrder = 10; pivot.add(plane);
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? 0.05), st.target[2]);
    faceCam(root, st.camPos);
    // beside the head on the hover side (the camera's right)
    { const yaw = root.rotation.y, side = (st.hover?.side ?? 1) * 0.3; root.position.x += Math.cos(yaw) * side; root.position.z += -Math.sin(yaw) * side; }
    const pop = easeOutBack(Math.min(1, s / 0.5), 2.2);
    let sc = Math.max(0.001, pop), rot = 0, dy = 0;
    if (kind === "angerVein") sc *= 1 + 0.12 * Math.max(0, Math.sin(t * 9));
    else if (kind === "sweatDrop") dy = -0.04 * ((t * 1.4) % 1);
    else if (kind === "shockLines") sc *= 1 + 0.06 * Math.sin(t * 14);
    else { rot = Math.sin(t * 4) * 0.25; sc *= 0.9 + 0.2 * Math.abs(Math.sin(t * 5)); }
    pivot.scale.setScalar(sc); pivot.rotation.z = rot; pivot.position.y = dy;
  } };
};
