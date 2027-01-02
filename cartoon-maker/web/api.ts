import type { Job, Video } from "../scripts/page.ts";
import type { Sound } from "../src/story.ts";

async function call<T>(path: string, method = "GET", body?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { method, body, headers: method === "GET" ? {} : { "x-cartoon-maker": "1" }, keepalive: method === "PUT" && (body?.length ?? 0) < 20000 });
  } catch {
    throw new Error("Cartoon Maker has stopped. Start it again with npm start, then try again.");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Something went wrong.");
  return data as T;
}

export const api = {
  list: () => call<string[]>("/api/stories"),
  open: (name: string) => call<{ text: string; videos: Video[]; sound?: Sound }>(`/api/stories/${name}`),
  create: (name: string, text: string) => call(`/api/stories/${name}`, "POST", text),
  save: (name: string, text: string) => call(`/api/stories/${name}`, "PUT", text),
  make: (name: string, what: string) => call<Job>(`/api/stories/${name}/make/${what}`, "POST"),
  job: () => call<Job | null>("/api/job"),
};
export type { Job, Video };
