import React, { useImperativeHandle, useRef } from "react";
import type { Story } from "../src/story.ts";

export type ScriptHandle = { insert: (line: string) => void; goTo: (line: number) => void };

/** The story text. A coloured copy sits behind a see-through text box. */
export const Script: React.FC<{
  ref: React.Ref<ScriptHandle>;
  text: string; story?: Story; errorLine?: number;
  onChange: (text: string) => void; onLine: (line: number) => void;
}> = ({ ref, text, story, errorLine, onChange, onLine }) => {
  const box = useRef<HTMLTextAreaElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const lines = text.split("\n");

  useImperativeHandle(ref, () => ({
    insert(line) {
      const el = box.current!;
      const end = el.value.indexOf("\n", el.selectionEnd);
      const at = end < 0 ? el.value.length : end;
      const current = el.value.slice(el.value.lastIndexOf("\n", at - 1) + 1, at);
      el.focus();
      el.setSelectionRange(at, at);
      const added = (current.trim() ? "\n" : "") + line;
      // Keeps Ctrl+Z working, unlike setting the value.
      if (!document.execCommand("insertText", false, added)) {
        el.setRangeText(added, at, at, "end");
        onChange(el.value);
      }
      // Select the words to replace, so the person can type right away.
      const blank = line.match(/Say something here/);
      if (blank) {
        const from = at + added.indexOf(blank[0]);
        el.setSelectionRange(from, from + blank[0].length);
      }
    },
    goTo(line) {
      const from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
      box.current!.focus({ preventScroll: true });
      box.current!.setSelectionRange(from, from + (lines[line - 1]?.length ?? 0));
      copy.current!.children[line - 1]?.scrollIntoView({ block: "center" });
    },
  }));

  const colorOf = (line: string) => {
    const word = line.replace(/^\s*\+?\s*(character\s+)?/i, "").match(/^[^\s:(]+/)?.[0].toLowerCase();
    const name = Object.keys(story?.characters ?? {}).find((n) => n.toLowerCase() === word);
    return name && story!.characters[name].shirt;
  };

  return (
    <div className="script">
      <div className="script-copy" ref={copy} aria-hidden="true">
        {lines.map((line, i) => (
          <div key={i}
            className={[/^\s*==/.test(line) && "is-scene", /^\s*(character|music|\/\/)/i.test(line) && "is-setup", errorLine === i + 1 && "is-wrong"].filter(Boolean).join(" ")}
            style={{ "--who": colorOf(line) ?? "transparent" } as React.CSSProperties}
          >{line || "\u200b"}</div>
        ))}
      </div>
      <textarea
        ref={box} value={text} spellCheck={false} aria-label="Story text"
        aria-invalid={errorLine !== undefined} aria-describedby="story-problem"
        onChange={(e) => onChange(e.target.value)}
        onSelect={(e) => onLine(e.currentTarget.value.slice(0, e.currentTarget.selectionStart).split("\n").length)}
      />
    </div>
  );
};
