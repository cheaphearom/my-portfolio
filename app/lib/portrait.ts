import "server-only";
import fs from "node:fs";
import path from "node:path";

const photoNames = ["profile.jpg", "profile.jpeg", "profile.png", "profile.webp"];

/** Path of the portrait in public/images, or null when there is none. */
export function getPortraitSrc(): string | null {
  const photo = photoNames.find((name) =>
    fs.existsSync(path.join(process.cwd(), "public", "images", name)),
  );
  return photo ? `/images/${photo}` : null;
}
