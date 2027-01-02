# Cartoon Maker

Write a story in a text file and get an MP4 cartoon for YouTube (16:9) and Shorts, Reels or Facebook (9:16).

This is a separate project from the portfolio site. It needs Node.js 22.18 or newer.

## Make a video

```bash
cd cartoon-maker
npm install
npm run video -- lost-kite
```

The videos are saved in `cartoon-maker/out/`. The first run also downloads a small browser that draws the frames.
Add `landscape` or `vertical` at the end to make only one shape.

To watch a story while you change it:

```bash
npm run preview
```

To preview another story, change `storyName` in the panel on the right.

## Write your own story

Copy `public/stories/lost-kite.txt`, give it a new name such as `my-story.txt`, and run `npm run video -- my-story`.
If there is a mistake, you are told which line it is on.

```
# My Story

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

## Not included yet

Videos have no voice, music or sound effects. You can add them in YouTube, Facebook, CapCut or Canva.

## License note

Video export uses [Remotion](https://remotion.dev/license), which is free for individuals and small teams. Larger companies need a paid license.
