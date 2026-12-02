// Episode 8 VO: one ElevenLabs line per file (voice presets from animation-studio/src/studio/voice/voices.ts). Run: NODE_USE_ENV_PROXY=1 node make_vo.mjs  (the sandbox proxy adds the API key)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const V = { leo: ["7g0kmMsyK30rO4fU1Sli", { stability: 0.5, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true, speed: 1.0 }],
            vance: ["Co5cmg6klkMAYsZtvK0M", { stability: 0.28, similarity_boost: 0.75, style: 0.75, use_speaker_boost: true, speed: 1.08 }],
            fan: ["KoCUBXWzwkTrP38EnX3a", { stability: 0.3, similarity_boost: 0.75, style: 0.7, use_speaker_boost: true, speed: 1.1 }] };
const LINES = [
  ["s01", "leo", "In this town, every spell casts the second you flick your wand. Except mine."],
  ["s02", "leo", "Vance? Instant fireball. Me? Hey, I'm Leo. My magic is technically the strongest in the world. The catch? It shows up five minutes late."],
  ["s03", "leo", "In class, I tried to light a candle. Five minutes later, my teacher lost his eyebrows."],
  ["s04", "leo", "I tried to unlock my locker. Five minutes later, it knocked out a sophomore. Since nobody ever sees it happen, they just call me The Powerless."],
  ["s05", "leo", "Then came the Grand Duel. Every year, the school's top two students fight one on one for the title of Head Mage. I got picked for my grades. Vance got picked for pure combat power."],
  ["s06", "fan", "Why'd we even pay for tickets? Vance is about to cook him so hard he'll regret showing up!"],
  ["s07", "leo", "Noon hits. Vance starts charging a fireball big enough to melt the bleachers."],
  ["s08", "leo", "And me? I don't even raise my wand. I just check my watch."],
  ["s09", "vance", "You're five minutes too late, Lag Boy!"],
  ["s10", "leo", "What Vance didn't know? I showed up at eleven fifty-five. And spent five straight minutes firing twenty useless spells straight into the floor."],
  ["s11", "leo", "Right where Vance always stands."],
  ["s13", "leo", "Actually... I'm right on time."],
  ["s15", "leo", "Turns out, five minutes of lag is only a weakness if you don't own a watch."],
];
for (const [id, who, text] of LINES) {
  const out = path.join(HERE, "assets", "vo", `${id}.mp3`); if (fs.existsSync(out) && fs.existsSync(out.replace(".mp3", ".json"))) continue;
  const [vid, settings] = V[who];
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}/with-timestamps?output_format=mp3_44100_128`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: settings }) });
  if (!r.ok) { console.error(id, r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  const j = await r.json(); fs.writeFileSync(out, Buffer.from(j.audio_base64, "base64")); fs.writeFileSync(out.replace(".mp3", ".json"), JSON.stringify(j.alignment)); console.log("wrote", id, who);
}
