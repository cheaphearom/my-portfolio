import { Composition, registerRoot, staticFile, type CalculateMetadataFunction } from "remotion";
import { Cartoon } from "./Cartoon.tsx";
import { FPS, parseStory, storyFrames, type Sound, type Story } from "./story.ts";

type Props = { storyName: string; story?: Story; music?: string; credit?: string };

const load: CalculateMetadataFunction<Props> = async ({ props }) => {
  const file = `stories/${props.storyName}.txt`;
  const response = await fetch(staticFile(file));
  if (!response.ok) throw new Error(`Could not find public/${file}`);
  // Made by "npm run video". Without it the cartoon still plays, silently.
  const list = await fetch(staticFile(`audio/${props.storyName}.json`));
  const isJson = list.ok && list.headers.get("content-type")?.includes("json");
  const sound = isJson ? ((await list.json()) as Sound) : undefined;
  const story = parseStory(await response.text(), sound);
  return { durationInFrames: storyFrames(story), props: { ...props, story, music: sound?.music, credit: sound?.credit } };
};

const common = {
  component: Cartoon, fps: FPS, durationInFrames: 1, calculateMetadata: load,
  defaultProps: { storyName: "lost-kite" } as Props,
};

registerRoot(() => (
  <>
    <Composition id="landscape" width={1920} height={1080} {...common} />
    <Composition id="vertical" width={1080} height={1920} {...common} />
  </>
));
