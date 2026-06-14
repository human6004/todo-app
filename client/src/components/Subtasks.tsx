import { useState } from "react";
import { useStore } from "../store/useStore";
import type { Subtask } from "../types";

interface Props {
  taskId: string;
  subtasks: Subtask[];
}

export function Subtasks({ taskId, subtasks }: Props) {
  const addSubtask = useStore((s) => s.addSubtask);
  const toggleSubtask = useStore((s) => s.toggleSubtask);
  const removeSubtask = useStore((s) => s.removeSubtask);
  const [text, setText] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    await addSubtask(taskId, trimmed);
    setText("");
  };

  return (
    <div className="mt-2 pl-1">
      <ul className="flex flex-col gap-1.5">
        {subtasks.map((s) => (
          <li key={s.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={s.completed}
              onChange={() => toggleSubtask(taskId, s.id, !s.completed)}
              className="w-4 h-4 accent-accent cursor-pointer"
            />
            <span
              className={
                s.completed
                  ? "line-through text-text-muted flex-1"
                  : "text-text-base flex-1"
              }
            >
              {s.text}
            </span>
            <button
              type="button"
              onClick={() => removeSubtask(taskId, s.id)}
              className="text-text-muted hover:text-danger text-xs px-1"
              aria-label="Delete subtask"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="mt-1.5">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="+ Add subtask…"
          className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface text-text-base text-xs focus:outline-none focus:border-accent"
        />
      </form>
    </div>
  );
}
