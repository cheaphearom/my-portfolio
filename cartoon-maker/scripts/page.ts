// npm start: the web page for writing stories. It runs only on this computer.
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stories = join(root, "public", "stories");
const port = Number(process.env.PORT) || 4321;
const TYPES: Record<string, string> = {
  ".json": "application/json", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".mp4": "video/mp4",
};

export type Job = { story: string; what: string; state: "working" | "done" | "failed"; message: string; progress: number };
export type Video = { shape: string; url: string; old: boolean };
let job: Job | undefined;

function startJob(story: string, what: string) {
  const current: Job = { story, what, state: "working", message: "Getting ready", progress: 0 };
  job = current;
  const args = [join(root, "scripts", "make-video.ts"), story, ...(what === "both" ? [] : [what])];
  const child = spawn(process.execPath, args, { cwd: root });
  const videos = what === "both" ? 2 : 1;
  let made = 0;
  let log = "";
  const read = (chunk: Buffer) => {
    const text = chunk.toString();
    log = (log + text).slice(-6000);
    for (const line of text.split(/[\r\n]+/)) {
      let m: RegExpMatchArray | null;
      const step = (n: string, of: string) => Number(n) / Number(of);
      if ((m = line.match(/^Downloading the (voices|Khmer voice)/))) current.message = `Downloading the ${m[1]}, only this first time`;
      else if ((m = line.match(/^Voice (\d+)\/(\d+)/))) {
        current.message = `Recording line ${m[1]} of ${m[2]}`;
        if (what === "sound") current.progress = step(m[1], m[2]);
      } else if ((m = line.match(/Rendered (\d+)\/(\d+)/))) {
        current.message = videos > 1 ? `Drawing video ${Math.min(made + 1, videos)} of ${videos}` : "Drawing the video";
        current.progress = (made + step(m[1], m[2]) * 0.95) / videos;
      } else if (/^Done: /.test(line)) current.progress = ++made / videos;
    }
  };
  child.stdout.on("data", read);
  child.stderr.on("data", read);
  child.on("error", (e) => Object.assign(current, { state: "failed", message: e.message }));
  child.on("close", (code) => {
    if (code === 0) return Object.assign(current, { state: "done", message: "", progress: 1 });
    console.error(log);
    const reason = log.match(/^(The sound could not be made\..*|Line \d+:.*|.*Error:.*)$/m)?.[1];
    Object.assign(current, { state: "failed", message: reason ?? "Something went wrong. The details are in the terminal window." });
  });
}

function sendFile(req: IncomingMessage, res: ServerResponse, folder: string, path: string) {
  const file = resolve(folder, path);
  if (!file.startsWith(resolve(folder) + sep) || !existsSync(file) || !statSync(file).isFile()) return json(res, 404, { error: "Not found" });
  const size = statSync(file).size;
  res.setHeader("Content-Type", TYPES[extname(file)] ?? "application/octet-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Accept-Ranges", "bytes");
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/); // browsers need this to jump in audio and video
  const from = range ? Number(range[1]) : 0;
  const to = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (range && from > to) {
    res.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
    return;
  }
  if (range) res.writeHead(206, { "Content-Range": `bytes ${from}-${to}/${size}`, "Content-Length": to - from + 1 });
  else res.writeHead(200, { "Content-Length": size });
  createReadStream(file, { start: from, end: to }).on("error", () => res.destroy()).pipe(res);
}

function json(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(data));
}

async function body(req: IncomingMessage) {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > 1_000_000) throw new Error("This story is too long.");
    parts.push(part as Buffer);
  }
  return Buffer.concat(parts).toString("utf8");
}

const videosOf = (name: string): Video[] =>
  ["landscape", "vertical"].flatMap((shape) => {
    const file = join(root, "out", `${name}-${shape}.mp4`);
    if (!existsSync(file)) return [];
    const made = statSync(file).mtimeMs;
    return [{ shape, url: `/videos/${name}-${shape}.mp4?t=${Math.round(made)}`, old: made < statSync(join(stories, `${name}.txt`)).mtimeMs }];
  });

async function handle(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  // Only this page, opened on this computer, may talk to this server.
  if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(req.headers.host ?? "")) {
    json(res, 403, { error: "Not allowed" });
    return true;
  }
  const path = decodeURIComponent((req.url ?? "/").split("?")[0]);
  const media = path.match(/^\/(audio|music|videos)\/(.+)$/);
  if (media) {
    sendFile(req, res, media[1] === "videos" ? join(root, "out") : join(root, "public", media[1]), media[2]);
    return true;
  }
  if (!path.startsWith("/api/")) return false;
  const write = req.method !== "GET";
  // Other websites can't send this header without permission, so they can't change stories.
  if (write && req.headers["x-cartoon-maker"] !== "1") return json(res, 403, { error: "Not allowed" }), true;

  if (path === "/api/job") return json(res, 200, job ?? null), true;
  if (path === "/api/stories")
    return json(res, 200, readdirSync(stories).filter((f) => /^[\w-]+\.txt$/.test(f)).map((f) => f.slice(0, -4))), true;

  const m = path.match(/^\/api\/stories\/([\w-]{1,60})(?:\/make\/(landscape|vertical|both|sound))?$/);
  if (!m) return json(res, 404, { error: "Not found" }), true;
  const [, name, what] = m;
  const file = join(stories, `${name}.txt`);
  if (req.method === "POST" && !what) {
    const text = await body(req);
    if (existsSync(file)) return json(res, 409, { error: "There is already a story with this name." }), true;
    writeFileSync(file, text);
    return json(res, 200, { ok: true }), true;
  }
  if (!existsSync(file)) return json(res, 404, { error: "This story does not exist." }), true;
  if (req.method === "PUT" && !what) {
    const text = await body(req);
    if (text !== readFileSync(file, "utf8")) writeFileSync(file, text);
    return json(res, 200, { ok: true }), true;
  }
  if (req.method === "POST" && what) {
    if (job?.state === "working") return json(res, 409, { error: "Another video is being made. Wait until it is ready." }), true;
    startJob(name, what);
    return json(res, 200, job), true;
  }
  const list = join(root, "public", "audio", `${name}.json`);
  const sound = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : undefined;
  return json(res, 200, { text: readFileSync(file, "utf8").replace(/\r\n/g, "\n"), videos: videosOf(name), sound }), true;
}

mkdirSync(stories, { recursive: true });
const server = await createServer({
  configFile: false,
  root: join(root, "web"),
  publicDir: false,
  logLevel: "warn",
  server: {
    host: "127.0.0.1", port, strictPort: true,
    open: !process.argv.includes("--no-open"),
    fs: { allow: [root] },
  },
  plugins: [{
    name: "cartoon-maker",
    configureServer(s) {
      s.middlewares.use((req, res, next) => {
        handle(req, res).then((done) => { if (!done) next(); },
          (e: Error) => { if (!res.headersSent) json(res, 500, { error: e.message }); });
      });
    },
  }],
});
try {
  await server.listen();
  console.log(`\nCartoon Maker is open at http://localhost:${port}\nKeep this window open while you use it. Press Ctrl+C to stop.\n`);
} catch (error) {
  console.error(`\nCould not start: ${(error as Error).message}\nIs Cartoon Maker already open at http://localhost:${port} ?\n`);
  process.exit(1);
}
