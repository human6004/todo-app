import { useState } from "react";
import { useStore } from "../store/useStore";
import type { Tag } from "../types";

interface Props {
  selected: Tag[];
  onChange: (tagIds: string[]) => void;
}

/* Chip-style tag picker with autocomplete from existing tags and
   create-on-enter for new tags. */
export function TagInput({ selected, onChange }: Props) {
  const allTags = useStore((s) => s.tags);
  const addTag = useStore((s) => s.addTag);
  const [input, setInput] = useState("");

  const selectedIds = new Set(selected.map((t) => t.id));
  const suggestions = allTags.filter(
    (t) =>
      !selectedIds.has(t.id) &&
      t.name.toLowerCase().includes(input.trim().toLowerCase())
  );

  const add = (tag: Tag) => {
    onChange([...selected.map((t) => t.id), tag.id]);
    setInput("");
  };

  const remove = (id: string) => {
    onChange(selected.filter((t) => t.id !== id).map((t) => t.id));
  };

  const handleEnter = async (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const name = input.trim();
    if (!name) return;
    const existing = allTags.find(
      (t) => t.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      if (!selectedIds.has(existing.id)) add(existing);
      return;
    }
    const created = await addTag(name);
    add(created);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-1.5">
        {selected.map((t) => (
          <span
            key={t.id}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full text-white"
            style={{ background: t.color }}
          >
            #{t.name}
            <button
              type="button"
              onClick={() => remove(t.id)}
              className="hover:opacity-70"
              aria-label={`Remove ${t.name}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleEnter}
        placeholder="Add tag, press Enter…"
        className="w-full px-3 py-2 rounded-[10px] border border-border bg-surface-2 text-text-base text-sm focus:outline-none focus:border-accent"
      />
      {input.trim() && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {suggestions.slice(0, 6).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => add(t)}
              className="text-xs px-2 py-1 rounded-full border border-border text-text-muted hover:border-accent hover:text-accent"
            >
              #{t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
