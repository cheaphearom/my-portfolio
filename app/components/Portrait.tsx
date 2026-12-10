import Image from "next/image";
import { canOptimize } from "../lib/images";
import { getPortraitSrc } from "../lib/portrait";

export default function Portrait({
  photoUrl = "",
  name = "Phearom",
  className = "",
}: {
  photoUrl?: string;
  name?: string;
  className?: string;
}) {
  const src = getPortraitSrc(photoUrl);

  return (
    <div className={`relative ${className}`}>
      <div aria-hidden="true" className="absolute -inset-3 translate-x-3 translate-y-3 border border-blood/60" />
      <div className="relative aspect-[4/5] overflow-hidden bg-coal">
        {src ? (
          <Image
            src={src}
            alt={`Portrait of ${name}`}
            fill
            unoptimized={!canOptimize(src)}
            sizes="(min-width: 768px) 320px, 80vw"
            className="object-cover grayscale-[35%]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-6xl uppercase text-bone">
            Phearom
          </div>
        )}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night/80 to-transparent" />
      </div>
    </div>
  );
}
