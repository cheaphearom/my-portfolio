# Cartoon Maker

Write a story in a text file and get an MP4 cartoon for YouTube (16:9) and Shorts, Reels or Facebook (9:16).

This is a separate project from the portfolio site. It needs Node.js 22.18 or newer.

## Start

```bash
cd cartoon-maker
npm install
npm start
```

The page opens at http://localhost:4321. It runs only on your computer, and nobody else can open it.
Keep the terminal window open while you use it.

- **New story** makes a story with two characters to start from. Changes are saved as you type.
- **Click a character** at the top to change their hair, clothes and voice.
- **The buttons** above the story write a line for you, below the line you are on.
- **Play from line** shows the cartoon from where you are in the text.
- **Add sound to preview** records the voices, so you hear them on the page.
- **Make video** makes the wide and the tall MP4, ready to download.

The first time, it also downloads a small browser that draws the frames, and the voices (about 100 MB).
After that, everything runs on your computer and costs nothing.

## Without the page

```bash
npm run video -- lost-kite
```

Videos are saved in `cartoon-maker/out/`. Add `landscape` or `vertical` to make only one shape, or `sound` for only the sound.
`npm run preview` opens Remotion's own preview.

## Write your own story

Stories are text files in `public/stories/`. This is everything you can write in them.
If there is a mistake, you are told which line it is on.

```
# My Story
music happy

character Mina: hair=ponytail haircolor=#5a2d1a skin=#f2b98d shirt=#ff5d73 bottom=skirt bottomcolor=#5b4bc4
character Ben: hair=curly shirt=#ffc233

== park day ==
Ben is at 70
Mina enters from left to 30
Mina (wave, happy): Hi Ben!
```

Positions go from 0 (left edge) to 100 (right edge). Stay between 15 and 85 so vertical videos don't cut anyone off.

| Line | What happens |
|---|---|
| `== park day ==` | New scene. Places: `park`, `hill`, `room`. Times: `day`, `sunset`, `night` |
| `Mina: Hello` | Mina talks and a caption appears |
| `Mina (wave): Hello` | Talks with a pose: `wave`, `point`, `cheer`. A mood also works here |
| `Mina is at 30` | Puts Mina on stage |
| `Mina enters from left to 30` | Walks in (`left` or `right`) |
| `Mina walks to 60` | Walks |
| `Mina exits right` | Walks out |
| `Mina jumps` | Jumps |
| `Mina looks left` | Turns |
| `Mina is sad` | Mood: `normal`, `happy`, `sad`, `surprised` |
| `kite at 78 high` | Places a `kite` or `ball`. Leave out `high` to put it on the ground |
| `kite falls` | The object drops |
| `Ben takes kite` | Ben holds it |
| `Mina flies kite` | The kite flies above Mina |
| `tree shakes` | Shakes the tree (park only) |
| `wait 1` | Pause in seconds |
| `+ Ben jumps` | `+` starts a line together with the line before it |
| `// note` | Ignored |

Character settings: `hair` is `short`, `ponytail`, `curly` or `bun`; `bottom` is `trousers` or `skirt`.
Colours look like `#ff5d73`.

## Voices

Characters get different voices by themselves. To choose, add `voice` and `pitch` to the character:

```
character Mina: voice=bella pitch=1.18
```

| Voices | Sound |
|---|---|
| `bella`, `nicole`, `sarah`, `sky` | American, female |
| `adam`, `michael` | American, male |
| `emma`, `isabella` | British, female |
| `george`, `lewis` | British, male |

`pitch` goes from 0.7 (deep) to 1.6 (high). About 1.2 sounds like a child. Add `--no-voice` to the command for no voices.

### Khmer

Write what someone says in Khmer, and the Khmer voice speaks it. See `lost-kite-khmer` for an example.
Titles, names and captions work in Khmer too. Commands such as `enters from left` stay in English.

- It needs Python 3.9 or newer from [python.org](https://www.python.org/downloads/). The voice is downloaded once (about 150 MB).
- There is one Khmer voice, a woman. `pitch` still works, and characters with a man's voice sound deeper.
- It is an early version: most words are right, but it can sound a little robotic.
- **You must give credit.** The voice is CC BY-SA 4.0. The credit is added to the end of the video, and the page shows
  a line to copy into the video description. The licence also asks that audio made with it keeps the same licence.

### Your own recordings

For your own voice, or another language, save recordings in `public/recordings/my-story/` as `1.mp3`, `2.mp3` and so on
(`.wav` and `.m4a` also work). The number is the spoken line: `3.mp3` is the third time anyone talks. Lines without a
recording use a built-in voice. If you add or remove a spoken line, renumber the recordings after it.

## Music

Put `music happy`, `music calm`, `music silly` or `music none` under the title. The built-in music is original and
made by code, and it gets quieter while someone talks.

For your own music, put the file in `public/music/` and write its name, for example `music song.mp3`.
Only use music that you are allowed to publish.

## License note

Video export uses [Remotion](https://remotion.dev/license), which is free for individuals and small teams. Larger companies need a paid license.

The voices are [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), run with
[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). Keep `sherpa-onnx-node` on version 1: version 2 removed the
pronunciation that this voice file needs.

The Khmer voice is [Bopha](https://huggingface.co/sethartykun/kh-tts-bopha) by Sethar TyKun (CC BY-SA 4.0), run with
[kh-tts](https://github.com/SetharTyKun/kh-tts) (MIT).
