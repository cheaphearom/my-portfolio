// True when next/image can serve this src: a file in /public or an upload in
// the Vercel Blob store (allowed in next.config.ts). Other links use a plain <img>.
export function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
