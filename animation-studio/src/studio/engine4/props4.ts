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
const comicTex = (kind: ComicKind) => mkTex("comic2" + kind, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.lineCap = "round"; g.lineJoin = "round";
  if (kind === "angerVein") {
    // a subtle anime anger mark: four slim curved wedges (curved inward toward a clear centre), muted red, thin dark outline
    g.strokeStyle = "#2a1015"; g.fillStyle = "#c93a40"; g.lineWidth = 5;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as [number, number][]) {
      const cx = 128, cy = 128; g.beginPath(); g.moveTo(cx + sx * 20, cy + sy * 108); g.quadraticCurveTo(cx + sx * 100, cy + sy * 100, cx + sx * 108, cy + sy * 20); g.quadraticCurveTo(cx + sx * 40, cy + sy * 40, cx + sx * 20, cy + sy * 108); g.closePath(); g.fill(); g.stroke();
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
    // two small clean 4-point sparkles and one tiny one (not a swarm), thin outline, a soft glow
    const star = (cx: number, cy: number, R: number) => { g.shadowColor = "#ffcf40"; g.shadowBlur = 8; g.fillStyle = "#fff0a0"; g.strokeStyle = "#7a5a10"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? R * 0.2 : R, ang = (i * Math.PI) / 4 - Math.PI / 2; g.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); } g.closePath(); g.fill(); g.stroke(); g.shadowBlur = 0; };
    star(96, 150, 62); star(178, 88, 36); star(206, 174, 22);
  }
});
export const comicOverlayRig = (kind: ComicKind) => (a: At): PropRig => {
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: comicTex(kind), transparent: true, depthWrite: false, toneMapped: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), mat); plane.renderOrder = 10; pivot.add(plane);
  const k = kind === "smugSparkle" ? 0.5 : kind === "angerVein" ? 0.5 : 1;   // sparkles and the anger mark are small
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    faceCam(root, st.camPos);
    // anchored to the head: beside it (the camera's right) at the head's own edge, a little up for the anger mark and the sparkle, level for sweat, centred for shock lines
    if (st.hover?.part === "head" && st.hover.r !== undefined) {
      const yaw = root.rotation.y, side = st.hover.side, r = st.hover.r, rx = Math.cos(yaw), rz = -Math.sin(yaw), e = kind === "shockLines" ? 0 : kind === "angerVein" || kind === "smugSparkle" ? r * 0.8 : r + 0.1 * (a.s ?? 1) * k + 0.04;
      root.position.x += rx * side * e; root.position.z += rz * side * e; root.position.y += (kind === "angerVein" ? 0.5 : kind === "smugSparkle" ? -0.15 : kind === "sweatDrop" ? 0.25 : 0) * r + (st.hover.lift ?? 0);
    } else { if (st.target) root.position.y += st.hover?.lift ?? 0.05; const yaw = root.rotation.y, sd = (st.hover?.side ?? 1) * 0.3; root.position.x += Math.cos(yaw) * sd; root.position.z += -Math.sin(yaw) * sd; }
    const pop = easeOutBack(Math.min(1, s / 0.5), 2.2);
    let sc = Math.max(0.001, pop) * k, rot = 0, dy = 0;
    if (kind === "angerVein") sc *= 1 + 0.08 * Math.max(0, Math.sin(t * 7));
    else if (kind === "sweatDrop") dy = -0.04 * ((t * 1.4) % 1);
    else if (kind === "shockLines") sc *= 1 + 0.06 * Math.sin(t * 14);
    else { rot = Math.sin(t * 2) * 0.08; sc *= 0.95 + 0.1 * Math.abs(Math.sin(t * 3)); mat.opacity = 0.5 + 0.5 * Math.abs(Math.sin(t * 3)); }
    pivot.scale.setScalar(sc); pivot.rotation.z = rot; pivot.position.y = dy;
  } };
};

// ------------------------------------------------------------------ Episode 5 (The Time-Freeze Paradox): freeze UI and props
//   freezeTimer    a floating timer badge. Variant "v1>v2>...": a value starting F is a freeze timer ("F0:10", cyan), one starting L is a lock timer ("L03:00:00", red, "LOCKED: " prefix);
//                  each step shows the next value with a bump (the lock value jitters for a moment, a glitch)
//   freezeCrack    white-blue ice cracks over a body        iceShell   a translucent ice glaze over a frozen body       iceLock  ice crystals growing over a body (step 1 grows them)
//   wristPulse     a purple glow band at a wrist with rings erupting from it on step 1 (the willpower freeze: nobody moves a muscle)
//   noTouchTag a small red DO NOT TOUCH tag               freezeTint  a full-frame colour plane over the scene (variant "blue>purple": step n shows colour n; 0 clears)
//   frostRing      a shock ring on the floor, variant blue | purple    warningPoster  the library notice (WARNING ... 3 HOURS)
//   wallClock      a wall clock, variant "2:59>3:00"                    knottedLaces  two sneakers with their laces tied together
//   sweatyShoe     a gym shoe with stink lines                          burgerPlate   a plate with one burger         answerSheet  a test sheet with `7. B` circled
//   waterPour      ice-crystal water droplets hanging in the air (step 1) that fall on step 2     rollingBoard  a chalkboard on wheels (variant = the chalk line)   alarmStrobe  a flashing fire-alarm light
const timerTex = (txt: string, red: boolean | "amber") => mkTex("tmr2" + txt + red, 960, 200, (g) => {
  const main = red === "amber" ? "#ffb347" : red ? "#ff3a3a" : "#6fe3ff", glow = red === "amber" ? "#ff8a00" : red ? "#ff1a1a" : "#2fb4ff";
  g.clearRect(0, 0, 960, 200); g.shadowColor = glow; g.shadowBlur = 26; g.fillStyle = "rgba(6,10,26,0.93)"; g.beginPath(); g.roundRect(18, 24, 924, 152, 30); g.fill(); g.lineWidth = 9; g.strokeStyle = main; g.stroke();
  g.shadowBlur = 16; g.textAlign = "center"; g.textBaseline = "middle"; let fs = 96; g.font = `900 ${fs}px Impact, Arial Black, sans-serif`; while (g.measureText(txt).width > 800 && fs > 40) { fs -= 4; g.font = `900 ${fs}px Impact, Arial Black, sans-serif`; }
  g.fillStyle = "#ffffff"; g.fillText(txt, 480, 102); g.shadowBlur = 0; g.globalAlpha = 0.9; g.fillStyle = main; g.fillText(txt, 480, 102);
});
export const freezeTimerRig = (a: At, variant?: string): PropRig => {
  const vals = (variant ?? "F0:10").split(">");
  const label = (v: string) => (v[0] === "W" ? v.slice(1) + " LBS" : v[0] === "L" ? "LOCKED: " + v.slice(1) : "FREEZE " + v.replace(/^F/, ""));   // W = a weight badge (Episode 6): "W280" -> "280 LBS", amber
  const kind = (v: string): boolean | "amber" => (v[0] === "W" ? "amber" : v[0] === "L");
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: timerTex(label(vals[0]), kind(vals[0])), transparent: true, depthWrite: false, toneMapped: false }); mat.color.setScalar(1.3);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.1875), mat); plane.renderOrder = 8; pivot.add(plane); let shown = vals[0];
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0, k = easeSnap(Math.min(1, s)), idx = Math.max(0, Math.min(vals.length - 1, Math.ceil(s - 0.002) - 1)), v = vals[idx], frac = s - Math.floor(s);
    if (v !== shown) { shown = v; mat.map = timerTex(label(v), kind(v)); mat.needsUpdate = true; }
    root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? 0.3), st.target[2]);
    root.lookAt(st.camPos);   // a full billboard, so it reads from a steep high angle too
    const bump = s > 1 && frac > 0 && frac < 1 ? Math.sin(Math.PI * frac) * 0.3 : 0, jitter = v[0] === "L" && s > 1 && frac < 0.6 ? 0.03 * Math.sin(t * 90) : 0;
    pivot.scale.setScalar(Math.max(0.001, k) * (1 + bump)); pivot.position.set(jitter, 0.018 * Math.sin(t * 2.3) + (st.hover && Math.abs(st.hover.side) > 1.001 ? st.hover.side * 0.4 : 0), 0); pivot.rotation.z = 0.02 * Math.sin(t * 1.7) + jitter;
  } };
};
const frostTex = (kind: string) => mkTex("frost" + kind, 256, 512, (g) => {
  g.clearRect(0, 0, 256, 512);
  if (kind === "shell") {
    const gr = g.createLinearGradient(0, 0, 256, 512); gr.addColorStop(0, "rgba(190,235,255,0.28)"); gr.addColorStop(1, "rgba(120,190,255,0.18)"); g.fillStyle = gr; g.strokeStyle = "rgba(230,248,255,0.95)"; g.lineWidth = 8;
    g.beginPath(); g.moveTo(128, 18); g.bezierCurveTo(230, 30, 240, 200, 214, 330); g.bezierCurveTo(206, 450, 190, 500, 128, 500); g.bezierCurveTo(66, 500, 50, 450, 42, 330); g.bezierCurveTo(16, 200, 26, 30, 128, 18); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 6; g.beginPath(); g.moveTo(70, 90); g.lineTo(60, 200); g.moveTo(190, 120); g.lineTo(196, 230); g.stroke();
  } else if (kind === "crack") {
    g.strokeStyle = "#f4fbff"; g.shadowColor = "#7fd4ff"; g.shadowBlur = 16; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
    for (const pts of [[[128, 20], [100, 120], [150, 210], [96, 330], [140, 490]], [[150, 210], [214, 250]], [[100, 120], [40, 150]], [[96, 330], [30, 380]]] as number[][][]) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  } else {
    for (let i = 0; i < 16; i++) { const x = 20 + (i * 13) % 220, base = 500 - (i % 4) * 8, hgt = 90 + ((i * 53) % 180), w = 20 + (i % 3) * 10; g.fillStyle = i % 2 ? "rgba(170,120,255,0.8)" : "rgba(130,190,255,0.8)"; g.strokeStyle = "rgba(240,235,255,0.95)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, base); g.lineTo(x + w / 2, base - hgt); g.lineTo(x + w, base); g.closePath(); g.fill(); g.stroke(); }
  }
});
export const bodyOverlayRig = (kind: "shell" | "crack" | "lock", w: number, h: number) => (a: At): PropRig => {
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ map: frostTex(kind), transparent: true, depthWrite: false, toneMapped: false }), plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); plane.renderOrder = 7; pivot.add(plane);
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? -0.7), st.target[2]);
    faceCam(root, st.camPos);
    const k = kind === "lock" ? Math.min(1, s) : easeOutBack(Math.min(1, s / 0.4), 1.7);
    pivot.scale.set(Math.max(0.001, kind === "lock" ? 1 : k), Math.max(0.001, k), 1); pivot.position.y = kind === "lock" ? -0.5 * w * 0 + (k - 1) * 0.0 : 0;
    mat.opacity = kind === "shell" ? 0.92 + 0.08 * Math.sin(t * 3) : kind === "lock" ? 0.45 : 1;
  } };
};
export const wristPulseRig = (a: At): PropRig => {
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const tex = mkTex("wristpulse", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 6, 128, 128, 126); gr.addColorStop(0, "rgba(220,170,255,0.95)"); gr.addColorStop(0.45, "rgba(150,70,255,0.5)"); gr.addColorStop(1, "rgba(120,40,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#e8d2ff"; g.lineWidth = 9; g.shadowColor = "#b46bff"; g.shadowBlur = 20; g.beginPath(); g.ellipse(128, 128, 46, 16, 0, 0, 6.3); g.stroke(); g.fillStyle = "#6a2cff"; g.beginPath(); g.ellipse(128, 128, 38, 11, 0, 0, 6.3); g.fill();
  });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }), plane = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat); plane.renderOrder = 9; pivot.add(plane);
  const ringM = new THREE.MeshBasicMaterial({ color: "#b46bff", transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), ringM); ring.renderOrder = 9; pivot.add(ring);
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? -0.75), st.target[2]);
    faceCam(root, st.camPos); { const yaw = root.rotation.y, side = (st.hover?.side ?? 1) * 0.12; root.position.x += Math.cos(yaw) * side; root.position.z += -Math.sin(yaw) * side; }
    pivot.scale.setScalar(Math.max(0.001, easeSnap(Math.min(1, s))) * (1 + 0.1 * Math.sin(t * 9)));
    const r = Math.min(1, Math.max(0, s - 1) / 0.8) , e = 1 - (1 - r) * (1 - r); ring.visible = s > 1 && r < 1; ring.scale.setScalar(0.2 + 2.6 * e); ringM.opacity = 0.9 * (1 - r);
  } };
};
export const tagSignRig = (a: At): PropRig => {
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.visible = false;
  const tex = mkTex("dntsign", 256, 160, (g) => { g.fillStyle = "#fff3c2"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#c8252d"; g.lineWidth = 12; g.strokeRect(6, 6, 244, 148); g.fillStyle = "#c8252d"; g.font = "900 44px Arial Black, sans-serif"; g.textAlign = "center"; g.fillText("DO NOT", 128, 70); g.fillText("TOUCH", 128, 124); });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); plane.renderOrder = 8; root.add(plane);
  return { root, update: (st) => { const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = s > 0; if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? -1.4), st.target[2]); faceCam(root, st.camPos); { const yaw = root.rotation.y, side = (st.hover?.side ?? 1) * 0.25; root.position.x += Math.cos(yaw) * side; root.position.z += -Math.sin(yaw) * side; } plane.rotation.z = 0.25 * Math.sin(t * 2.2); plane.scale.setScalar(Math.max(0.001, easeSnap(Math.min(1, s)))); } };
};
export const freezeTintRig = (a: At, variant?: string): PropRig => {
  if (variant === "memory") {   // Episode 6 flashback grade: a warm sepia wash with a soft dark vignette, full frame, in front of the lens
    const root = new THREE.Group(); root.visible = false;
    const tex = mkTex("memveil1", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 182); gr.addColorStop(0, "rgba(214,160,92,0.10)"); gr.addColorStop(0.55, "rgba(120,78,40,0.26)"); gr.addColorStop(1, "rgba(24,14,8,0.78)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }), plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); plane.renderOrder = 5; root.add(plane);
    return { root, update: (st) => { const s = st.step ?? 0; root.visible = s > 0; mat.opacity = Math.min(1, s / 0.25); } };
  }
  const cols = (variant ?? "blue").split(">").map((c) => (c === "purple" ? "#7a3dff" : c === "white" ? "#ffffff" : "#3a86ff")), alpha = (c: string) => (c === "#ffffff" ? 0.0 : 0.3);
  void a; const root = new THREE.Group(); root.visible = false;
  const mat = new THREE.MeshBasicMaterial({ color: cols[0], transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }), plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); plane.renderOrder = 5; root.add(plane);
  return { root, update: (st) => { const s = st.step ?? 0, idx = Math.max(0, Math.min(cols.length - 1, Math.ceil(s - 0.002) - 1)); root.visible = s > 0; mat.color.set(cols[idx]); mat.opacity = alpha(cols[idx]) * Math.min(1, s / 0.3); } };
};
export const frostRingRig = (a: At, variant?: string): PropRig => {
  const col = variant === "purple" ? "#d9c4ff" : "#d6f2ff";
  const root = new THREE.Group(); root.position.set(a.x, (a.y ?? 0) + 0.03, a.z); root.visible = false;
  const mk = (r0: number, r1: number, o: number) => { const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }); const rg = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96).rotateX(-Math.PI / 2), m); root.add(rg); return { rg, m, o }; };
  const rings = [mk(0.965, 1.0, 0.95), mk(0.9, 0.925, 0.5)];
  return { root, update: (st) => { const s = Math.max(0, Math.min(1, st.step ?? 0)); root.visible = s > 0 && s < 1; const e = 1 - (1 - s) * (1 - s) * (1 - s), r = (0.3 + 8 * e) * (a.s ?? 1); rings.forEach((q, i) => { const rr = r * (1 - 0.06 * i); q.rg.scale.set(rr, 1, rr); q.m.opacity = q.o * (1 - s) * (1 - s); }); } };
};
export const warningPosterRig = (a: At): PropRig => staticRig(a, (g) => {
  const tex = mkTex("warnposter2", 400, 560, (c) => { c.fillStyle = "#fff6d8"; c.fillRect(0, 0, 400, 560); c.strokeStyle = "#c8252d"; c.lineWidth = 16; c.strokeRect(10, 10, 380, 540); c.textAlign = "center"; c.fillStyle = "#c8252d"; c.font = "900 58px Arial Black, sans-serif"; c.fillText("WARNING", 200, 96);
    c.fillStyle = "#1a1a2e"; c.font = "900 40px Arial Black, sans-serif"; for (const [t, y] of [["NEVER FREEZE", 170], ["A FROZEN", 218], ["PERSON", 266]] as [string, number][]) c.fillText(t, 200, y);
    c.fillStyle = "#c8252d"; c.fillRect(46, 296, 308, 5); c.fillStyle = "#1a1a2e"; c.font = "800 27px Arial, sans-serif"; c.fillText("A DOUBLE FREEZE", 200, 350); c.fillText("LOCKS THEM IN PLACE", 200, 390); c.fillText("FOR", 200, 430); c.fillStyle = "#c8252d"; c.font = "900 52px Arial Black, sans-serif"; c.fillText("3 HOURS", 200, 498); });
  g.add(mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), 0, 0, 0));
});
export const wallClockRig = (a: At, variant?: string): PropRig => {
  const vals = (variant ?? "2:59").split(">"), root = new THREE.Group(), hands = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.rotation.y = a.yaw ?? 0;
  const face = mkTex("wallclock", 256, 256, (g) => { g.fillStyle = "#f4f4ec"; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 12; g.stroke(); g.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.283; g.fillRect(128 + Math.sin(an) * 96 - 4, 128 - Math.cos(an) * 96 - 4, 8, 8); } });
  root.add(mesh(new THREE.CircleGeometry(0.22, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), 0, 0, 0)); root.add(hands);
  const hh = mesh(new THREE.BoxGeometry(0.014, 0.12, 0.004), std("#111"), 0, 0.06, 0.004), mh = mesh(new THREE.BoxGeometry(0.01, 0.18, 0.004), std("#111"), 0, 0.09, 0.006); const H = new THREE.Group(), M = new THREE.Group(); H.add(hh); M.add(mh); hands.add(H, M);
  return { root, update: (st) => { const s = st.step ?? 0, idx = Math.max(0, Math.min(vals.length - 1, Math.ceil(s - 0.002) - 1)), [h, m] = vals[idx].split(":").map(Number); H.rotation.z = -((h % 12) + m / 60) * (Math.PI / 6); M.rotation.z = -m * (Math.PI / 30); } };
};
export const knottedLacesRig = (a: At): PropRig => staticRig(a, (g) => {
  const shoe = std("#f4f1ea", { roughness: 0.6 }), sole = std("#2a2a2a"), lace = std("#d8302a");
  for (const sx of [-0.09, 0.09]) { g.add(mesh(new THREE.BoxGeometry(0.1, 0.07, 0.26), shoe, sx, 0.045, 0)); g.add(mesh(new THREE.BoxGeometry(0.105, 0.02, 0.27), sole, sx, 0.01, 0)); }
  g.add(mesh(new THREE.TorusGeometry(0.05, 0.007, 8, 20), lace, 0, 0.1, 0.0)); const k = mesh(new THREE.TorusGeometry(0.035, 0.007, 8, 20), lace, 0, 0.1, 0.0); k.rotation.y = Math.PI / 2; g.add(k); g.add(mesh(new THREE.SphereGeometry(0.018, 10, 8), lace, 0, 0.1, 0));
});
export const sweatyShoeRig = (a: At): PropRig => staticRig(a, (g) => {
  // a real-looking gym shoe: a rounded upper, a toe cap, a collar, a tongue, white laces, a thick two-tone sole, and stink lines
  const up = std("#7f9a3a", { roughness: 0.85 }), cap = std("#6a8230", { roughness: 0.85 }), sole = std("#f0f0e8", { roughness: 0.6 }), sole2 = std("#2a2a2a");
  g.add(mesh(new THREE.BoxGeometry(0.11, 0.035, 0.3), sole, 0, 0.02, 0)); g.add(mesh(new THREE.BoxGeometry(0.112, 0.012, 0.302), sole2, 0, 0.045, 0));
  const body = mesh(new THREE.SphereGeometry(0.075, 20, 14), up, 0, 0.1, 0.03); body.scale.set(0.74, 0.8, 1.9); g.add(body);
  const toe = mesh(new THREE.SphereGeometry(0.06, 16, 12), cap, 0, 0.082, 0.11); toe.scale.set(0.86, 0.62, 1.0); g.add(toe);
  const col = mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 20), cap, 0, 0.17, -0.07); col.rotation.x = Math.PI / 2; col.scale.set(1, 1.2, 1); g.add(col);
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.1, 0.012), sole, 0, 0.165, -0.015));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.075, 0.006, 0.01), sole, 0, 0.14 + i * 0.001, 0.03 + i * 0.03));
  const st = std("#9acd32", { transparent: true, opacity: 0.6 }); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), st, (i - 1.5) * 0.04, 0.3 + (i % 2) * 0.03, 0));
}, (g, t) => { g.children.slice(-4).forEach((c, i) => { c.position.y = 0.28 + ((t * 0.12 + i * 0.05) % 0.16); }); });
/** a brown paper lunch bag: variant "sandwich>shoe": step 1 shows a sandwich sticking out, step 2 shows the gym shoe in its place (the swap) */
export const lunchBagRig = (a: At, variant?: string): PropRig => {
  const vals = (variant ?? "sandwich").split(">"), root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.rotation.y = a.yaw ?? 0;
  const paper = std("#b88a52", { roughness: 0.95 }); root.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.12), paper, 0, 0.13, 0)); root.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.12), std("#a67a44"), 0, 0.28, 0));
  const sand = new THREE.Group(); sand.add(mesh(new THREE.BoxGeometry(0.15, 0.025, 0.1), std("#e8c98a"), 0, 0.0, 0)); sand.add(mesh(new THREE.BoxGeometry(0.14, 0.02, 0.09), std("#5fae4a"), 0, 0.022, 0)); sand.add(mesh(new THREE.BoxGeometry(0.15, 0.025, 0.1), std("#e8c98a"), 0, 0.045, 0)); sand.position.set(0, 0.33, 0); sand.rotation.z = 0.2; root.add(sand);
  const shoe = new THREE.Group(); const b2 = mesh(new THREE.SphereGeometry(0.06, 14, 10), std("#7f9a3a"), 0, 0, 0.0); b2.scale.set(0.8, 1.0, 1.5); shoe.add(b2); shoe.add(mesh(new THREE.BoxGeometry(0.1, 0.025, 0.2), std("#f0f0e8"), 0, -0.05, 0.02)); shoe.position.set(0, 0.36, 0); shoe.rotation.x = -0.5; root.add(shoe);
  const lines = Array.from({ length: 3 }, (_, i) => { const m = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 6), std("#9acd32", { transparent: true, opacity: 0.6 }), (i - 1) * 0.04, 0.5, 0); root.add(m); return m; });
  return { root, update: (st) => { const s = st.step ?? 0, idx = Math.max(0, Math.min(vals.length - 1, Math.ceil(s - 0.002) - 1)), v = vals[idx]; sand.visible = v === "sandwich"; shoe.visible = v === "shoe"; lines.forEach((m, i) => { m.visible = v === "shoe"; m.position.y = 0.5 + ((((st.track?.t ?? 0) * 0.12 + i * 0.05) % 0.14)); }); } };
};
/** a clear water bottle tipped upside down (cap down) with a blue stream: step 1 shows the bottle, step 2 the stream starts */
export const waterBottleRig = (a: At): PropRig => {
  const root = new THREE.Group(), tilt = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(tilt); tilt.rotation.z = Math.PI * 0.9;
  tilt.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 20), new THREE.MeshStandardMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.15, 0)); tilt.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 20), std("#4aa8ff", { transparent: true, opacity: 0.7 }), 0, 0.12, 0)); tilt.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.05, 16), std("#2a6fb8"), 0, 0.325, 0));
  const stream = mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.9, 10), new THREE.MeshStandardMaterial({ color: "#8fd0ff", transparent: true, opacity: 0.8, emissive: "#4aa8ff", emissiveIntensity: 0.4 }), 0.0, -0.5, 0); root.add(stream);
  return { root, update: (st) => { const s = st.step ?? 0; root.visible = s > 0; stream.visible = s > 1; stream.scale.y = Math.min(1, Math.max(0, s - 1) * 3); } };
};
/** the drenched look: blue water drops that keep running down from the head (hover on the head) */
export const drippingRig = (a: At): PropRig => {
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.visible = false;
  const m = new THREE.MeshStandardMaterial({ color: "#a8dcff", transparent: true, opacity: 0.9, roughness: 0.1, emissive: "#5fb8ff", emissiveIntensity: 0.5 });
  const drops = Array.from({ length: 9 }, (_, i) => { const d = mesh(new THREE.SphereGeometry(0.02 + (i % 3) * 0.006, 8, 6), m, 0, 0, 0); d.scale.y = 1.5; root.add(d); return d; });
  return { root, update: (st) => {
    const s = st.step ?? 0, t = st.track?.t ?? 0; root.visible = s > 0;
    if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    const yaw = Math.atan2(st.camPos.x - root.position.x, st.camPos.z - root.position.z), rx = Math.cos(yaw), rz = -Math.sin(yaw), R = st.hover?.r ?? 0.2;
    drops.forEach((d, i) => { const u = (t * 0.9 + i * 0.37) % 1, off = (((i * 5) % 9) / 8 - 0.5) * 2.1 * R; d.position.set(rx * off, 0.5 * R - u * (0.85 + (i % 3) * 0.15), rz * off); d.visible = true; });
  } };
};
/** Episode 6: a call-centre headset worn on the head (hover on the head with part "head"): a charcoal headband over the crown, an ear cup on each side and a thin mic boom to the cheek; step 1 puts it on */
export const headsetWornRig = (a: At): PropRig => {
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const tex = mkTex("headsetworn1", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256); g.lineCap = "round"; g.lineJoin = "round";
    const band = (w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(128, 132, 92, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); };
    band(22, "#15151c"); band(12, "#3a3d4c");
    for (const sx of [-1, 1]) { g.fillStyle = "#15151c"; g.beginPath(); g.roundRect(128 + sx * 96 - 15, 112, 30, 52, 11); g.fill(); g.fillStyle = "#4a4e60"; g.beginPath(); g.roundRect(128 + sx * 96 - 9, 120, 18, 36, 7); g.fill(); }
    g.strokeStyle = "#15151c"; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + 96, 160); g.quadraticCurveTo(128 + 98, 206, 128 + 52, 214); g.stroke(); g.fillStyle = "#15151c"; g.beginPath(); g.ellipse(128 + 48, 214, 11, 8, 0, 0, 6.3); g.fill(); g.fillStyle = "#d8302a"; g.beginPath(); g.arc(128 + 48, 214, 3.4, 0, 6.3); g.fill();
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); plane.renderOrder = 6; pivot.add(plane);
  return { root, update: (st) => {
    const s = st.step ?? 0; root.visible = s > 0; if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    faceCam(root, st.camPos); const R = st.hover?.r ?? 0.2, k = (R / 0.2) * 0.9 * easeSnap(Math.min(1, s)), fx = st.camPos.x - root.position.x, fz = st.camPos.z - root.position.z, fl = Math.hypot(fx, fz) || 1;
    root.position.x += (fx / fl) * 0.07; root.position.z += (fz / fl) * 0.07; pivot.scale.setScalar(Math.max(0.001, k));
  } };
};
/** Episode 6: jagged red sound-wave pulses bursting out of a headset earcup (hover on the head with part "head"; each step is one shout: the burst scales out and fades) */
export const soundWavesRig = (a: At): PropRig => {
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const tex = mkTex("soundwaves1", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256); g.lineCap = "round"; g.lineJoin = "round";
    for (const [r, w] of [[52, 14], [88, 12], [122, 10]] as [number, number][]) {
      for (const [col, lw] of [["#1a0508", w + 8], ["#e0262c", w]] as [string, number][]) {
        g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
        for (let i = 0; i <= 14; i++) { const ang = -0.9 + (1.8 * i) / 14, rr = r + (i % 2 ? 9 : -9); const x = 30 + Math.cos(ang) * rr, y = 128 + Math.sin(ang) * rr; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
    }
  });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), plane = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat); plane.renderOrder = 10; pivot.add(plane);
  return { root, update: (st) => {
    const s = st.step ?? 0, frac = s - Math.floor(s + 1e-6); root.visible = s > 0.02 && frac > 1e-3;   // a burst only while a shout step is gliding in
    if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    faceCam(root, st.camPos);
    const r = st.hover?.r ?? 0.2, yaw = root.rotation.y, side = st.hover?.side ?? 1, e = r * 0.95, rx = Math.cos(yaw), rz = -Math.sin(yaw);
    root.position.x += rx * side * e; root.position.z += rz * side * e; root.position.y -= 0.02;
    pivot.scale.set(Math.max(0.001, 0.55 + 0.7 * frac) * (side < 0 ? -1 : 1), Math.max(0.001, 0.55 + 0.7 * frac), 1); mat.opacity = Math.max(0, 1 - 0.7 * frac);
  } };
};
/** Episode 7: the roof lanterns' glowing bulbs (the baked sets hold only the glass housing). Variant = the states joined with ">": cyan | red | flash (the plain white flashlight under the scraped paint) | paint (opaque cyan paint on the glass) | off;
 *  every step switches to the next state with a pop. `a` = the centre of the glass globe. The cyan and the red are unmistakable (a big additive halo) so a 0.5 s cut reads. */
const LANT: Record<string, string> = { cyan: "#00e5ff", red: "#ff2a2a", flash: "#ffffff", paint: "#00b3cc", scrape: "#ffffff", off: "#2a2d34" };
export const roofLanternRig = (a: At, variant?: string): PropRig => {
  const states = (variant ?? "cyan").split(">"), root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: LANT.cyan, toneMapped: false })), paintShell = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.34, 20), new THREE.MeshStandardMaterial({ color: LANT.paint, roughness: 0.5 }));
  const flash = new THREE.Group(), halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mkTex("lanthalo", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.3, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  halo.renderOrder = 7;
  // a cheap flashlight (readable at a glance): dark steel body, a wider head, a lit lens, a red switch
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.22, 16), new THREE.MeshStandardMaterial({ color: "#3a3d45", roughness: 0.45, metalness: 0.3 })), head = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.036, 0.06, 18), new THREE.MeshStandardMaterial({ color: "#6a6e78", roughness: 0.4, metalness: 0.3 })), lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 18), new THREE.MeshBasicMaterial({ color: "#fff1b8", toneMapped: false })), sw = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: "#d8302a", roughness: 0.5 }));
    head.position.y = 0.13; lens.position.y = 0.161; lens.rotation.x = -Math.PI / 2; sw.position.set(0, 0.0, 0.034); flash.add(body, head, lens, sw); flash.visible = false; }
  pivot.add(core, paintShell, flash, halo);
  // the scrape: a paint shell that peels away around the globe while cyan flakes fall (a short glide on the step into the "scrape" state)
  const peel = new THREE.Mesh(new THREE.CylinderGeometry(0.109, 0.109, 0.34, 20, 1, true, 0, Math.PI * 2), new THREE.MeshStandardMaterial({ color: LANT.paint, roughness: 0.5, side: THREE.DoubleSide })); peel.visible = false; pivot.add(peel);
  const flakes = Array.from({ length: 14 }, (_, k) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.004), new THREE.MeshBasicMaterial({ color: LANT.cyan, toneMapped: false })); f.visible = false; pivot.add(f); return { f, a: k * 0.9 + 0.3, r: 0.1 + (k % 4) * 0.012, d: 0.35 + (k % 5) * 0.12 }; });
  return { root, update: (st) => {
    const s = st.step ?? 0, idx = Math.max(0, Math.min(states.length - 1, Math.ceil(s - 0.002) - 1)), v = states[idx], frac = s - Math.floor(s + 1e-6), bump = idx > 0 && frac > 1e-3 ? Math.sin(Math.PI * frac) * 0.35 : 0;
    root.visible = s > 0; if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    const col = new THREE.Color(LANT[v] ?? LANT.cyan); (core.material as THREE.MeshBasicMaterial).color.copy(col); (halo.material as THREE.MeshBasicMaterial).color.copy(col);
    core.visible = v !== "paint" && v !== "flash" && v !== "off" && v !== "scrape"; paintShell.visible = v === "paint"; flash.visible = v === "flash" || v === "scrape";
    // scrape: while the step glides (frac 0..1) the paint peels around the globe (a growing gap) and flakes fall; settled (frac 0) = fully scraped
    const sc = v === "scrape" ? (frac > 1e-3 ? frac : 1) : 0; peel.visible = v === "scrape" && sc < 1; if (peel.visible) { const g = peel.geometry as THREE.CylinderGeometry; void g; peel.rotation.y = sc * 6; peel.scale.set(1, 1, 1); peel.material.opacity = 1; (peel.material as THREE.MeshStandardMaterial).transparent = true; (peel.material as THREE.MeshStandardMaterial).opacity = 1 - sc; }
    flakes.forEach(({ f, a, r, d }) => { f.visible = v === "scrape" && sc > 0 && sc < 1; if (f.visible) { const u = Math.min(1, sc / d); f.position.set(Math.cos(a) * r, 0.15 - u * 0.5, Math.sin(a) * r); f.rotation.set(u * 6, u * 4 + a, 0); } });
    const big = v === "off" ? 0 : v === "paint" ? 0.55 : v === "flash" || v === "scrape" ? 0.22 : 1.0, hs = (0.8 * big + 0.01) * (1 + bump); halo.scale.set(hs, hs, 1); faceCam(root, st.camPos);
    pivot.scale.setScalar(1 + bump * 0.4);
  } };
};
/** Episode 7 street props: variant brick (a chipped red brick lying on the pavement), cone (a dropped ice-cream cone with its pink splat) */
export const streetPropRig = (a: At, variant?: string): PropRig => staticRig(a, (g) => {
  if (variant === "cone") { g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 20), std("#f2a0c0", { roughness: 0.6 }), 0, 0.006, 0)); const c = mesh(new THREE.ConeGeometry(0.04, 0.14, 14), std("#d8a050"), 0.06, 0.04, 0.02); c.rotation.z = Math.PI / 2 + 0.3; g.add(c); g.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), std("#f2a0c0"), -0.02, 0.05, 0.02)); return; }
  if (variant === "eggs") { for (let k = 0; k < 9; k++) { const h = mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#f6f0e4", { roughness: 0.6 }), -0.6 + k * 0.15, 0.0, ((k * 7) % 5) * 0.06 - 0.12); h.rotation.set(Math.PI * (k % 2) * 0.9, k, 0.2 * k); g.add(h); } return; }   // cracked eggshells scattered along the pavement
  if (variant === "smash") { const bits: [number, number, string][] = [[-0.5, 0.2, "#4f6a64"], [0.0, 0.4, "#d1a94a"], [0.45, 0.1, "#4f6a64"], [-0.2, -0.3, "#2a2d34"], [0.3, -0.4, "#d1a94a"], [0.7, 0.35, "#d8302a"], [-0.8, -0.1, "#d1a94a"]];   // a smashed switchboard: steel and brass fragments, a bent lever, a red knob
    bits.forEach(([x, z, c], k) => { const m = mesh(new THREE.BoxGeometry(0.12 + (k % 3) * 0.06, 0.03, 0.1 + (k % 2) * 0.05), std(c, { roughness: 0.5, metalness: 0.2 }), x, 0.015, z); m.rotation.y = k * 0.9; g.add(m); }); const lv = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), std("#2a2d34"), 0.1, 0.03, 0.0); lv.rotation.z = Math.PI / 2; lv.rotation.y = 0.5; g.add(lv); return; }
  g.add(mesh(new THREE.BoxGeometry(0.22, 0.07, 0.1), std("#a8452e", { roughness: 0.95 }), 0, 0.035, 0)); g.add(mesh(new THREE.BoxGeometry(0.06, 0.03, 0.1), std("#d9c9b0", { roughness: 0.9 }), 0.1, 0.07, 0));
});
/** Episode 7: a burst of orange sparks (an impact): variant "n" = how many; each step fires one burst that flies out and falls over 0.9 s; `at` = the impact point */
export const sparkBurstRig = (a: At): PropRig => {
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.visible = false;
  const bits = Array.from({ length: 28 }, (_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: k % 3 === 0 ? "#fff3b0" : "#ff9a30", toneMapped: false })); root.add(m); const th = (k * 2.399) % (Math.PI * 2), ph = 0.3 + ((k * 0.37) % 1) * 1.1; return { m, vx: Math.cos(th) * Math.cos(ph) * 1.5, vy: Math.sin(ph) * 1.7, vz: Math.sin(th) * Math.cos(ph) * 1.2 }; });
  return { root, update: (st) => {
    const s0 = st.step ?? 0, n = Math.floor(s0 + 1e-6), frac = s0 - n, u = n >= 1 && frac < 1e-3 ? 1 : frac, tt = u * 0.9; root.visible = s0 > 0.01 && u < 1;
    if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    bits.forEach(({ m, vx, vy, vz }) => { m.position.set(vx * tt, vy * tt - 4.0 * tt * tt, vz * tt); m.scale.setScalar(Math.max(0.01, 1 - u)); });
  } };
};
/** Episode 7: the switchboard being smashed. `at` = the impact point on the panel (the panel faces +z). Each step adds damage: step 1 a crack and a dent, 2 bent and snapped toggles, 3 a hanging wire, a hole and flying bits at rest. */
export const panelSmashRig = (a: At): PropRig => {
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.visible = false;
  const dark = std("#14161c", { roughness: 0.6 }), steel = std("#4f6a64", { roughness: 0.45, metalness: 0.3 }), brass = std("#d1a94a", { roughness: 0.35, metalness: 0.5 });
  const groups: THREE.Group[] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; groups.forEach((g) => { g.visible = false; root.add(g); });
  // step 1: a dent (a dark disc) and cracks radiating from the impact
  groups[0].add(mesh(new THREE.CircleGeometry(0.14, 20), dark, 0, 0, 0.0)); for (let k = 0; k < 7; k++) { const L = 0.3 + (k % 3) * 0.12, c = mesh(new THREE.BoxGeometry(L, 0.012, 0.004), dark, Math.cos(k * 0.9) * L * 0.5, Math.sin(k * 0.9) * L * 0.5, 0.004); c.rotation.z = k * 0.9; groups[0].add(c); }
  // step 2: toggles knocked crooked, one snapped clean off (hanging by the plate), brass plates cracked
  const bend: [number, number, number][] = [[-0.32, 0.12, 0.9], [0.3, 0.18, -0.7], [-0.18, -0.2, 1.3], [0.2, -0.22, -1.1], [0.0, 0.34, 0.5], [-0.36, -0.06, -0.8]];
  bend.forEach(([x, y, r], k) => { const lv = mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.22, 8), std("#2a2d34", { roughness: 0.4, metalness: 0.5 }), x, y, 0.1); lv.rotation.z = r; groups[1].add(lv); const kb = mesh(new THREE.SphereGeometry(0.03, 8, 6), brass, x + Math.sin(r) * -0.11, y + Math.cos(r) * 0.11, 0.1); groups[1].add(kb); if (k % 2) groups[1].add(mesh(new THREE.BoxGeometry(0.16, 0.1, 0.02), std("#9a7d32", { roughness: 0.5, metalness: 0.4 }), x, y - 0.03, 0.03)); });
  // step 3: a gaping hole with sparking wires hanging out, and a steel panel hanging by one corner
  groups[2].add(mesh(new THREE.CircleGeometry(0.2, 22), std("#050608", { roughness: 1 }), 0, 0, 0.008)); const flap = mesh(new THREE.BoxGeometry(0.36, 0.26, 0.015), steel, 0.12, 0.2, 0.06); flap.rotation.z = -0.5; groups[2].add(flap);
  for (let k = 0; k < 4; k++) { const w = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 6), std(k % 2 ? "#d8302a" : "#e8e0c0", { roughness: 0.6 }), (k - 1.5) * 0.07, -0.22, 0.05); w.rotation.z = (k - 1.5) * 0.12; groups[2].add(w); }
  return { root, update: (st) => {
    const s0 = st.step ?? 0, n = Math.floor(s0 + 1e-6), frac = s0 - n; root.visible = s0 > 0.01; if (st.target) root.position.set(st.target[0], st.target[1], st.target[2]);
    groups.forEach((g, i) => { g.visible = s0 > i + 0.02; }); const pop = frac > 1e-3 ? 1 + Math.sin(Math.PI * frac) * 0.12 : 1; root.scale.setScalar((a.s ?? 1) * pop);
  } };
};
/** Episode 7: a boxy green garbage truck facing +z (the camera side), with a trumpet horn on the cab roof; `at` = the middle of its footprint on the road */
export const garbageTruckRig = (a: At): PropRig => staticRig(a, (g) => {
  g.add(mesh(new THREE.BoxGeometry(1.5, 1.5, 1.7), std("#4fae6e", { roughness: 0.6, emissive: "#3f9a5c", emissiveIntensity: 0.45 }), 0, 1.0, -0.4)); g.add(mesh(new THREE.BoxGeometry(1.5, 1.1, 0.9), std("#3f9a5c", { roughness: 0.6, emissive: "#2f8a4c", emissiveIntensity: 0.45 }), 0, 0.85, 0.95));   // the bin box and the cab
  g.add(mesh(new THREE.BoxGeometry(1.3, 0.5, 0.05), std("#9fd8e8", { roughness: 0.2 }), 0, 1.15, 1.42));   // the windscreen
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.14, 0.14), std("#2a2d34", { roughness: 0.5, metalness: 0.4 }), 0, 0.42, 1.48));   // the bumper
  for (const [x, z] of [[-0.8, 1.0], [0.8, 1.0], [-0.8, -0.9], [0.8, -0.9]] as [number, number][]) { const w = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 18), std("#16171c", { roughness: 0.8 }), x, 0.3, z); w.rotation.z = Math.PI / 2; g.add(w); }
  for (const x of [-0.5, 0.5]) g.add(mesh(new THREE.SphereGeometry(0.09, 12, 8), std("#ffe9a0", { emissive: "#ffd870", emissiveIntensity: 0.8 }), x, 0.62, 1.47));
  const horn = mesh(new THREE.ConeGeometry(0.16, 0.4, 20, 1, true), std("#f0c850", { roughness: 0.35, metalness: 0.3, emissive: "#d8a830", emissiveIntensity: 0.5, side: THREE.DoubleSide }), 0, 1.62, 0.95); horn.rotation.x = Math.PI / 2; g.add(horn); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), std("#2a2d34"), 0, 1.58, 0.72));
});
/** the tied laces: a red bow-knot between a pair of shoes, drawn at the shoes (hover with a lift of about minus the crown height) */
export const laceKnotRig = (a: At): PropRig => {
  // the tied laces: a thin 2D lace string between the two sneakers with a small knot and two loops, pinned at the actor's FEET (hover.part "feet"
  // = the floor anchor under the card), so it steps, trips and falls with the card's own sneakers instead of hovering
  const root = new THREE.Group(), pivot = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.add(pivot); root.visible = false;
  const tex = mkTex("laceknot2", 256, 96, (g) => { g.clearRect(0, 0, 256, 96); g.lineCap = "round"; const lace = () => { g.beginPath(); g.moveTo(8, 62); g.quadraticCurveTo(68, 80, 128, 56); g.quadraticCurveTo(188, 80, 248, 62); g.stroke(); g.beginPath(); g.ellipse(106, 42, 24, 11, -0.45, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(150, 42, 24, 11, 0.45, 0, 6.3); g.stroke(); }; g.strokeStyle = "#1a1a2e"; g.lineWidth = 9; lace(); g.strokeStyle = "#f6f2e6"; g.lineWidth = 5; lace(); g.fillStyle = "#e6e0d0"; g.beginPath(); g.arc(128, 56, 8, 0, 6.3); g.fill(); g.strokeStyle = "#1a1a2e"; g.lineWidth = 2.5; g.stroke(); });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1125), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); plane.renderOrder = 8; pivot.add(plane);
  return { root, update: (st) => { const s = st.step ?? 0; root.visible = s > 0; if (st.target) root.position.set(st.target[0], st.target[1] + (st.hover?.lift ?? 0.07), st.target[2]); faceCam(root, st.camPos); pivot.scale.setScalar(Math.max(0.001, easeSnap(Math.min(1, s)))); } };
};
export const burgerPlateRig = (a: At): PropRig => staticRig(a, (g) => {
  g.add(mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.02, 24), std("#f4f2ee", { roughness: 0.3 }), 0, 0.01, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.035, 20), std("#d8903a"), 0, 0.04, 0)); g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 20), std("#5a2a14"), 0, 0.068, 0)); g.add(mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.008, 20), std("#f2b632"), 0, 0.082, 0)); g.add(mesh(new THREE.SphereGeometry(0.078, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std("#d8903a"), 0, 0.086, 0));
});
export const answerSheetRig = (a: At, variant?: string): PropRig => staticRig(a, (g) => {
  if (variant === "ledger") { const tx = mkTex("ledgerpage", 512, 640, (c) => { c.fillStyle = "#f3ead2"; c.fillRect(0, 0, 512, 640); c.strokeStyle = "#8a2a2a"; c.lineWidth = 6; c.strokeRect(16, 16, 480, 608); c.fillStyle = "#3a1414"; c.font = "900 44px Arial Black, Arial, sans-serif"; c.textAlign = "center"; c.fillText("FINE LEDGER", 256, 78);
      c.fillStyle = "#d81f1f"; c.font = "900 56px Arial Black, Arial, sans-serif"; ["FRIDAY QUOTA:", "12 RED ROOFS", "= $6,000"].forEach((l, k) => c.fillText(l, 256, 190 + k * 78)); c.fillStyle = "#3a1414"; c.font = "700 26px Arial, sans-serif"; c.textAlign = "left";
      ["Oak Ln   2 roofs   $1,000", "Elm St    3 roofs   $1,500", "Baker Row 4 roofs   $2,000", "Mill Rd   3 roofs   $1,500"].forEach((l, k) => c.fillText(l, 50, 450 + k * 40)); }); g.add(mesh(new THREE.PlaneGeometry(0.3, 0.375).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), 0, 0.004, 0)); return; }
  if (variant === "notebook") { const tx = mkTex("nbpage", 384, 512, (c) => { c.fillStyle = "#faf4e4"; c.fillRect(0, 0, 384, 512); c.strokeStyle = "#bccde6"; c.lineWidth = 2; for (let y = 60; y < 500; y += 32) { c.beginPath(); c.moveTo(20, y); c.lineTo(364, y); c.stroke(); } c.strokeStyle = "#dc7878"; c.beginPath(); c.moveTo(52, 20); c.lineTo(52, 500); c.stroke(); c.fillStyle = "#1e328c"; c.font = "800 24px Arial, sans-serif"; c.textAlign = "left"; c.fillText("Things Mom did", 64, 40); c.font = "700 17px Arial, sans-serif"; ["Mar 14  skipped dinner so I", "        could have seconds", "Nov 12  walked home freezing", "        so I could have her coat", "Jan 3   fixed my bike chain", "Feb 9   stayed up for my test", "Apr 21  sold her watch, my camp"].forEach((l, i) => c.fillText(l, 60, 88 + i * 32)); }); g.add(mesh(new THREE.PlaneGeometry(0.21, 0.28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), 0, 0.004, 0)); return; }
  const test = variant === "test";   // "test" = Mia's own plain test paper (name line, blank answer lines, a few pencil marks); default = the red-ink answer key on the teacher's desk
  const tex = test ? mkTex("testpaper", 256, 320, (c) => { c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, 256, 320); c.fillStyle = "#1a1a2e"; c.font = "800 24px Arial, sans-serif"; c.textAlign = "left"; c.fillText("TEST", 30, 44); c.strokeStyle = "#9aa0b0"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(34, 98 + i * 40); c.lineTo(220, 98 + i * 40); c.stroke(); } c.fillStyle = "#5a5f70"; c.font = "700 26px Arial, sans-serif"; c.fillText("2. ?", 40, 92); }) : mkTex("answersheet", 256, 320, (c) => { c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, 256, 320); c.fillStyle = "#1a1a2e"; c.font = "800 26px Arial, sans-serif"; c.textAlign = "left"; c.fillText("ANSWER KEY", 30, 44); c.fillStyle = "#d8201e"; c.font = "900 34px Arial Black, Arial, sans-serif"; for (let i = 0; i < 6; i++) { c.fillText(`${i + 2}. ${"ACDBAC"[i]}`, 36, 94 + i * 40); } c.strokeStyle = "#d8302a"; c.lineWidth = 6; c.beginPath(); c.ellipse(80, 94 + 3 * 40 - 10, 34, 24, 0, 0, 6.3); c.stroke(); });
  g.add(mesh(new THREE.PlaneGeometry(0.22, 0.28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), 0, 0.004, 0));
});
export const waterPourRig = (a: At): PropRig => {
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1); root.visible = false;
  const m = new THREE.MeshStandardMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.8, roughness: 0.1, emissive: "#6fb8ff", emissiveIntensity: 0.5 });
  const drops = Array.from({ length: 22 }, (_, i) => { const d = mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.006, 8, 6), m, ((i * 37) % 11 - 5) * 0.025, 0.5 + ((i * 23) % 9) * 0.06, ((i * 17) % 7 - 3) * 0.02); root.add(d); return { d, y0: d.position.y }; });
  return { root, update: (st) => { const s = st.step ?? 0; root.visible = s > 0; const fall = Math.max(0, s - 1); for (const q of drops) { q.d.position.y = Math.max(0, q.y0 - 2.4 * fall * fall); q.d.visible = fall < 1; } } };
};
export const rollingBoardRig = (a: At, variant?: string): PropRig => staticRig(a, (g) => {
  const tex = mkTex("rollboard" + (variant ?? ""), 512, 320, (c) => { c.fillStyle = "#24473a"; c.fillRect(0, 0, 512, 320); c.fillStyle = "#f4f4ec"; c.font = "700 64px 'Comic Sans MS', Arial, sans-serif"; c.textAlign = "center"; c.fillText(variant ?? "x + 4 = 9", 256, 180); });
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.8, 0.05), std("#8a8a8a", { metalness: 0.5 }), 0, 1.0, 0)); g.add(mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 1.0, 0.03));
  for (const sx of [-0.5, 0.5]) { g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), std("#555"), sx, 0.3, 0)); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12).rotateZ(Math.PI / 2), std("#222"), sx, 0.05, 0)); }
});
export const alarmStrobeRig = (a: At): PropRig => {
  const root = new THREE.Group(); root.position.set(a.x, a.y ?? 0, a.z); root.scale.setScalar(a.s ?? 1);
  const m = new THREE.MeshStandardMaterial({ color: "#ff2a1a", emissive: "#ff2a1a", emissiveIntensity: 1 }); root.add(mesh(new THREE.BoxGeometry(0.16, 0.16, 0.08), std("#c8c8c8"), 0, 0, 0)); root.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16).rotateX(Math.PI / 2), m, 0, 0, 0.06));
  const pl = new THREE.PointLight(0xff3a2a, 0, 4, 1.6); pl.position.set(0, 0, 0.3); root.add(pl);
  return { root, update: (st) => { const on = Math.sin((st.track?.t ?? 0) * 14) > 0; m.emissiveIntensity = on ? 3.2 : 0.2; pl.intensity = on ? 8 : 0; } };
};
