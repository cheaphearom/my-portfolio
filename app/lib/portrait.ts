import "server-only";
import fs from "node:fs";
import path from "node:path";

const photoNames = ["profile.jpg", "profile.jpeg", "profile.png", "profile.webp"];

/**
 * The portrait to show: the photo uploaded in Admin → Profile when there is
 * one, else a profile.* file in public/images, else null.
 */
export function getPortraitSrc(photoUrl = ""): string | null {
  if (photoUrl.trim()) return photoUrl.trim();
  const photo = photoNames.find((name) =>
    fs.existsSync(path.join(process.cwd(), "public", "images", name)),
  );
  return photo ? `/images/${photo}` : null;
}
