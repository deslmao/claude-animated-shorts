// The MyInstants SFX pack (Engine 4.5): clips in assets/audio/sfx/myinstants/<short-name>.mp3|wav, registered in registry.json, triggered from a storyboard by the cue
// name `mi:<short-name>`. The mixer (sound/myinstants.py + build.py) trims, fades and levels every clip under the voice. This module is the TypeScript side: the names, the
// validator check and the "major" flag (a major clip ducks the music like any major hit).
import registry from "../../../assets/audio/sfx/myinstants/registry.json";

export const MI_PREFIX = "mi:";
type Clip = { level?: number; max?: number; major?: boolean; goofy?: boolean; title?: string; source?: string };
const CLIPS = (registry as { clips: Record<string, Clip> }).clips;
export const MI_NAMES = Object.keys(CLIPS);
export const isMi = (name: string) => String(name).startsWith(MI_PREFIX);
export const miKnown = (name: string) => isMi(name) && name.slice(MI_PREFIX.length) in CLIPS;
export const miMajor = (name: string) => !!CLIPS[name.slice(MI_PREFIX.length)]?.major;
/** a meme / cartoon clip (default true); foley-like clips (a cash register, a relay click, a whoosh) are `goofy: false` in registry.json and may play in serious acts */
export const miGoofy = (name: string) => CLIPS[name.slice(MI_PREFIX.length)]?.goofy !== false;
