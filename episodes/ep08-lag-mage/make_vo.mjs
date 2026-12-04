// Episode 8 VO (FINAL locked script): one ElevenLabs clip per SENTENCE (so make_audio.py controls the 0.35-0.6 s breathing pauses exactly) + word-level timings (.json).
// Voices: Leo (deadpan, calm, speed 0.93), Spectator (cocky), Vance (aggressive), Cheering Crowd (two voices layered in make_audio.py).
// Run: node make_vo.mjs with ELEVENLABS_API_KEY set in your environment (in the cloud sandbox: NODE_USE_ENV_PROXY=1 node make_vo.mjs, the proxy adds the key). Existing clips are kept; remove a clip's .mp3/.json to regenerate it.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const V = { leo: ["7g0kmMsyK30rO4fU1Sli", { stability: 0.55, similarity_boost: 0.75, style: 0.2, use_speaker_boost: true, speed: 0.93 }],
            vance: ["Co5cmg6klkMAYsZtvK0M", { stability: 0.28, similarity_boost: 0.75, style: 0.8, use_speaker_boost: true, speed: 1.0 }],
            fan: ["KoCUBXWzwkTrP38EnX3a", { stability: 0.3, similarity_boost: 0.75, style: 0.7, use_speaker_boost: true, speed: 1.02 }],
            crowdA: ["tCwQvFUpKWESBPZXlAGq", { stability: 0.25, similarity_boost: 0.7, style: 0.9, use_speaker_boost: true, speed: 0.95 }],
            crowdB: ["KoCUBXWzwkTrP38EnX3a", { stability: 0.25, similarity_boost: 0.7, style: 0.9, use_speaker_boost: true, speed: 0.95 }] };
const LINES = [
  ["s01a", "leo", "In this town, everyone goes to Magic Academy, where every spell casts the second you flick your wand."],
  ["s01b", "leo", "Except mine."],
  ["s02a", "leo", "Everyone gets a special, unique power."], ["s02b", "leo", "Vance?"], ["s02c", "leo", "Instant fireball."], ["s02d", "leo", "Me?"], ["s02e", "leo", "Hey, I'm Leo."],
  ["s02f", "leo", "My magic is technically the strongest in the world."], ["s02g", "leo", "The catch?"], ["s02h", "leo", "Nothing comes out... until five minutes later."],
  ["s03a", "leo", "In class, we had a test where we had to light our candles up."], ["s03b", "leo", "I used my power."], ["s03c", "leo", "It didn't work."],
  ["s03d", "leo", "Five minutes later, after class ended, the candle lit up and burned my teacher's eyebrows off."], ["s03e", "leo", "Everyone thought it was a glitch."],
  ["s04a", "leo", "In recess, I tried to unlock my locker."], ["s04b", "leo", "Five minutes later, it knocked out a sophomore."], ["s04c", "leo", "Since nobody ever sees it happen, they just call me The Powerless."],
  ["h1a", "leo", "And Vance made sure nobody forgot it."], ["h1b", "vance", "Watch where you're going, Powerless. Try not to trip over your own wand!"], ["h1c", "leo", "I didn't say a word. I just checked my watch."],
  ["s05a", "leo", "Then came the Grand Duel."], ["s05b", "leo", "Every year, the school's top two students fight one-on-one for the title of Head of Mage."], ["s05c", "leo", "I was picked for my grades."], ["s05d", "leo", "Vance was picked for pure combat power."],
  ["s06a", "fan", "Why'd we even pay for tickets? Vance is about to cook him so hard he'll regret showing up!"],
  ["s07a", "leo", "Noon hits."], ["s07b", "leo", "Vance starts charging a fireball big enough to melt the bleachers."],
  ["s08a", "leo", "And me?"], ["s08b", "leo", "I don't even raise my wand."], ["s08c", "leo", "I just check my watch."],
  ["s09a", "vance", "You're dead, powerless boy!"],
  ["s10a", "leo", "What Vance didn't know?"], ["s10b", "leo", "I showed up five minutes before, and spent five straight minutes firing twenty thunder spells straight into the floor."],
  ["s11a", "leo", "Right where Vance always stands."],
  ["s13a", "leo", "Actually..."], ["s13b", "leo", "I'm right on time."],
  ["s15a", "leo", "Finally, nobody was calling me powerless."], ["s15b", "leo", "They chanted..."],
  ["c15a", "crowdA", "Head of Mage! Head of Mage!"], ["c15b", "crowdB", "Head of Mage! Head of Mage!"],
];
for (const [id, who, text] of LINES) {
  const out = path.join(HERE, "assets", "vo", `${id}.mp3`); if (fs.existsSync(out) && fs.existsSync(out.replace(".mp3", ".json"))) continue;
  const [vid, settings] = V[who];
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}/with-timestamps?output_format=mp3_44100_128`, { method: "POST", headers: { "Content-Type": "application/json", ...(process.env.ELEVENLABS_API_KEY ? { "xi-api-key": process.env.ELEVENLABS_API_KEY } : {}) }, body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: settings }) });
  if (!r.ok) { console.error(id, r.status, (await r.text()).slice(0, 200)); process.exit(1); }
  const j = await r.json(); fs.writeFileSync(out, Buffer.from(j.audio_base64, "base64")); fs.writeFileSync(out.replace(".mp3", ".json"), JSON.stringify(j.alignment)); console.log("wrote", id, who);
}
