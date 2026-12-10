"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, Star, X } from "lucide-react";

type Pending = { id: string; name: string; percent: number };

function parse(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function safeName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "jpg";
  return `${base || "image"}.${ext}`;
}

/**
 * Upload images to Vercel Blob and keep their links in a hidden form field,
 * one per line, exactly as the old text box stored them. The first is the cover.
 */
export default function ImageUploader({
  name,
  defaultValue = "",
  folder,
  label = "Images",
  single = false,
  hint,
}: {
  name: string;
  defaultValue?: string;
  folder: string;
  label?: string;
  /** One image only: a new upload replaces the current one. */
  single?: boolean;
  hint?: string;
}) {
  const [images, setImages] = useState<string[]>(() => parse(defaultValue));
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [link, setLink] = useState("");
  const guardRef = useRef<HTMLInputElement>(null);

  async function uploadFiles(files: FileList | File[]) {
    setError("");
    const all = Array.from(files).filter((file) => file.type.startsWith("image/"));
    const list = single ? all.slice(0, 1) : all;
    if (list.length === 0) {
      setError("Choose an image file: JPG, PNG, WebP, GIF or AVIF.");
      return;
    }

    await Promise.all(
      list.map(async (file) => {
        const id = `${file.name}-${file.size}-${Math.random()}`;
        if (file.size > 10 * 1024 * 1024) {
          setError(`${file.name} is larger than 10 MB.`);
          return;
        }
        setPending((items) => [...items, { id, name: file.name, percent: 0 }]);
        try {
          const blob = await upload(`${folder}/${safeName(file.name)}`, file, {
            access: "public",
            handleUploadUrl: "/admin/upload",
            onUploadProgress: ({ percentage }) =>
              setPending((items) =>
                items.map((item) => (item.id === id ? { ...item, percent: Math.round(percentage) } : item)),
              ),
          });
          setImages((current) => (single ? [blob.url] : [...current, blob.url]));
        } catch (err) {
          setError(err instanceof Error ? `Upload failed: ${err.message}` : "Upload failed.");
        } finally {
          setPending((items) => items.filter((item) => item.id !== id));
        }
      }),
    );
  }

  function move(index: number, to: number) {
    setImages((current) => {
      if (to < 0 || to >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function addLink() {
    const value = link.trim();
    if (!value) return;
    if (!value.startsWith("/") && !value.startsWith("https://")) {
      setError("A link must start with / (a file in /public) or https://.");
      return;
    }
    setImages((current) => (single ? [value] : [...current, value]));
    setLink("");
    setError("");
  }

  const busy = pending.length > 0;

  // Block saving the form until every upload has finished.
  useEffect(() => {
    guardRef.current?.setCustomValidity(busy ? "Wait for the image upload to finish." : "");
  }, [busy]);

  return (
    <div className="sm:col-span-2">
      <p className="text-sm font-medium text-bone">{label}</p>
      <input type="hidden" name={name} value={images.join("\n")} />
      <input ref={guardRef} type="text" tabIndex={-1} aria-hidden="true" className="sr-only" readOnly value="" />

      {images.length > 0 ? (
        <ul className={single ? "mt-2 grid w-40 gap-3" : "mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3"}>
          {images.map((src, index) => (
            <li
              key={`${src}-${index}`}
              className={`group relative overflow-hidden rounded-lg border border-white/10 bg-night ${
                single ? "aspect-[4/5]" : "aspect-[4/3]"
              }`}
            >
              {/* Admin preview only, so a plain img is fine for any link. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              {index === 0 && !single ? (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-blood px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-snow">
                  <Star size={10} aria-hidden="true" className="fill-current" />
                  Cover
                </span>
              ) : null}
              <div className={`absolute inset-x-0 bottom-0 flex items-center ${single ? "justify-end" : "justify-between"} gap-1 bg-gradient-to-t from-black/80 to-transparent p-2`}>
                <div className={single ? "hidden" : "flex gap-1"}>
                  <IconButton label="Move left" disabled={index === 0} onClick={() => move(index, index - 1)}>
                    <ArrowLeft size={14} />
                  </IconButton>
                  <IconButton
                    label="Move right"
                    disabled={index === images.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowRight size={14} />
                  </IconButton>
                  {index > 0 ? (
                    <IconButton label="Make cover" onClick={() => move(index, 0)}>
                      <Star size={14} />
                    </IconButton>
                  ) : null}
                </div>
                <IconButton
                  label="Remove image"
                  tone="danger"
                  onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
                >
                  <X size={14} />
                </IconButton>
              </div>
            </li>
          ))}
          {pending.map((item) => (
            <li
              key={item.id}
              className={`flex ${single ? "aspect-[4/5] w-40" : "aspect-[4/3]"} flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 bg-night p-3 text-center`}
            >
              <Loader2 size={20} aria-hidden="true" className="animate-spin text-blood" />
              <span className="w-full truncate text-xs text-smoke">{item.name}</span>
              <span className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <span className="block h-full bg-blood transition-all" style={{ width: `${item.percent}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (event.dataTransfer.files.length) void uploadFiles(event.dataTransfer.files);
        }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-7 text-center transition-colors ${
          dragging ? "border-blood bg-blood/5" : "border-white/15 hover:border-white/30 hover:bg-white/[0.02]"
        }`}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-blood/10 text-blood">
          {busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={20} aria-hidden="true" />}
        </span>
        <span className="text-sm font-medium text-bone">
          {busy
            ? "Uploading…"
            : single
              ? images.length
                ? "Click or drag a photo here to replace it"
                : "Click to upload or drag a photo here"
              : "Click to upload or drag images here"}
        </span>
        <span className="text-xs text-smoke">
          {hint ??
            (single
              ? "JPG, PNG, WebP, GIF or AVIF, up to 10 MB."
              : "JPG, PNG, WebP, GIF or AVIF, up to 10 MB each. The first image is the cover.")}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple={!single}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) void uploadFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </label>

      <details className="mt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-xs text-smoke hover:text-bone [&::-webkit-details-marker]:hidden">
          <Link2 size={13} aria-hidden="true" />
          {single ? "Or use a link" : "Or add an image by link"}
        </summary>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addLink();
              }
            }}
            placeholder="/images/projects/pos.png or https://…"
            className="w-full rounded-lg border border-white/10 bg-night px-3.5 py-2 text-sm text-bone placeholder:text-smoke/45 focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/25"
          />
          <button
            type="button"
            onClick={addLink}
            className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-bone ring-1 ring-inset ring-white/15 hover:bg-white/5"
          >
            Add
          </button>
        </div>
      </details>

      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-300 light:text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  tone = "neutral",
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: "neutral" | "danger";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-7 items-center justify-center rounded-md bg-black/60 text-white backdrop-blur transition-colors disabled:opacity-30 ${
        tone === "danger" ? "hover:bg-red-600" : "hover:bg-white/20"
      }`}
    >
      {children}
    </button>
  );
}
