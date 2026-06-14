import { useState } from "react";
import { useStore } from "../store/useStore";
import { PRIORITIES, CATEGORIES } from "../lib/constants";
import { fromLocalInput } from "../lib/format";
import type { Priority, Category } from "../types";

export function TaskForm() {
  const addTask = useStore((s) => s.addTask);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState<Category>("Work");
  const [due, setDue] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    await addTask({
      text: trimmed,
      priority,
      category,
      dueDate: fromLocalInput(due),
    });
    setText("");
    setPriority("medium");
    setCategory("Work");
    setDue("");
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-2.5 mb-4 grid-cols-1 sm:grid-cols-[1fr_130px_130px_170px_auto]"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What needs to be done?"
        required
        className="px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-sm focus:outline-none focus:border-accent transition-colors"
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
        className="px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-sm focus:outline-none focus:border-accent"
      >
        {PRIORITIES.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value as Category)}
        className="px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-sm focus:outline-none focus:border-accent"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        value={due}
        onChange={(e) => setDue(e.target.value)}
        className="px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-sm focus:outline-none focus:border-accent"
      />
      <button
        type="submit"
        className="px-4 py-2.5 rounded-[10px] bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors active:scale-[.97]"
      >
        Add
      </button>
    </form>
  );
}
