# Recorded scores (public domain / CC0)

| file | what | source and licence |
|---|---|---|
| `morning-mood.mp3` | Edvard Grieg, "Morning Mood" (Peer Gynt Suite No. 1, Op. 46, I), 3:49, performed by the Musopen Symphony Orchestra (Czech National Symphony Orchestra) | Wikimedia Commons, `File:Musopen - Morning.ogg` (https://commons.wikimedia.org/wiki/File:Musopen_-_Morning.ogg). Licence on Commons: **Public domain** (the 1875 composition is out of copyright; the Musopen recording is released into the public domain). Fetched as the Commons mp3 transcode. |

Used by storyboards with `music: { file: "morning-mood", cuts: [...] }` (Engine 4): `sound/build.py` looks in `assets/music/` first, then in `sound/samples/music/`.
| `cry-instrumental.mp3` | "Cry" (instrumental), Cigarettes After Sex, 4:17. Owner-supplied for emotional Act 2/3 pivots (29 Nov 2026). Level-matched to `morning-mood` (-19.5 LUFS integrated vs -19.2) so a switch between them is level-neutral; 44.1 kHz stereo, 192 kbps. | Supplied by the channel owner; not public domain. Use via `musicSwitch` (CLAUDE.md, Engine 4.5 music switching). |
