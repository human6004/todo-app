import { useState } from "react";
import {
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useStore } from "../store/useStore";
import { PRIORITIES, CATEGORIES, CATEGORY_COLOR } from "../lib/constants";
import { formatDue, isOverdue, taskProgress, toLocalInput, fromLocalInput } from "../lib/format";
import { Subtasks } from "./Subtasks";
import { TagInput } from "./TagInput";
import type { Task, Priority, Category } from "../types";

interface Props {
  task: Task;
  sortable?: boolean;
}

export function TaskItem({ task, sortable = true }: Props) {
  const toggleTask = useStore((s) => s.toggleTask);
  const removeTask = useStore((s) => s.removeTask);
  const editTask = useStore((s) => s.editTask);

  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  // draft fields for inline edit
  const [text, setText] = useState(task.text);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [category, setCategory] = useState<Category>(task.category);
  const [due, setDue] = useState(toLocalInput(task.dueDate));
  const [tagIds, setTagIds] = useState<string[]>(task.tags.map((t) => t.id));

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: !sortable || editing });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  const overdue = isOverdue(task);
  const progress = taskProgress(task);

  const saveEdit = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    await editTask(task.id, {
      text: trimmed,
      priority,
      category,
      dueDate: fromLocalInput(due),
      tagIds,
    });
    setEditing(false);
  };

  // In expanded (non-editing) mode, tag changes persist immediately;
  // in editing mode they're batched and saved on ✓.
  const handleTagChange = (ids: string[]) => {
    setTagIds(ids);
    if (!editing) void editTask(task.id, { tagIds: ids });
  };

  const cancelEdit = () => {
    setText(task.text);
    setPriority(task.priority);
    setCategory(task.category);
    setDue(toLocalInput(task.dueDate));
    setTagIds(task.tags.map((t) => t.id));
    setEditing(false);
  };

  const selectedTags = task.tags.filter((t) => tagIds.includes(t.id))
    .concat(
      // include any newly-added tags not yet on the task object
      useStore.getState().tags.filter((t) => tagIds.includes(t.id) && !task.tags.some((x) => x.id === t.id))
    );

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`task prio-${task.priority} rounded-xl border border-border bg-surface-2 ${
        task.priority === "high"
          ? "border-l-[5px] border-l-prio-high"
          : task.priority === "medium"
          ? "border-l-[5px] border-l-prio-medium"
          : "border-l-[5px] border-l-prio-low"
      } transition-shadow hover:shadow-card`}
    >
      <div className="flex items-center gap-3 p-3.5">
        {sortable && (
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-text-muted shrink-0"
            aria-label="Drag to reorder"
          >
            ⠿
          </button>
        )}
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => toggleTask(task.id)}
          className="w-[19px] h-[19px] cursor-pointer shrink-0 accent-accent"
        />

        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void saveEdit();
                if (e.key === "Escape") cancelEdit();
              }}
              className="w-full px-2 py-1 rounded-md border border-accent bg-surface text-text-base text-sm focus:outline-none"
            />
          ) : (
            <div
              className={`text-[.95rem] font-medium break-words ${
                task.completed ? "line-through text-text-muted" : ""
              }`}
              onDoubleClick={() => setEditing(true)}
            >
              {task.text}
            </div>
          )}

          <div className="flex gap-2 flex-wrap mt-1.5 items-center">
            <span
              className="text-[.7rem] font-semibold px-2.5 py-[3px] rounded-full text-white"
              style={{ background: CATEGORY_COLOR[task.category] }}
            >
              {task.category}
            </span>
            {task.tags.map((t) => (
              <span
                key={t.id}
                className="text-[.7rem] font-semibold px-2 py-[3px] rounded-full text-white"
                style={{ background: t.color }}
              >
                #{t.name}
              </span>
            ))}
            {task.dueDate && (
              <span
                className={`text-[.72rem] inline-flex items-center gap-1 ${
                  overdue ? "text-danger font-bold" : "text-text-muted"
                }`}
              >
                ⏰ {formatDue(task.dueDate)}
                {overdue ? " (overdue)" : ""}
              </span>
            )}
            {task.subtasks.length > 0 && (
              <span className="text-[.72rem] text-text-muted">
                ✓ {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} · {progress}%
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {editing ? (
            <>
              <button
                onClick={saveEdit}
                className="text-accent hover:bg-accent/10 px-2 py-1 rounded-md text-sm"
                title="Save"
              >
                ✓
              </button>
              <button
                onClick={cancelEdit}
                className="text-text-muted hover:bg-border/40 px-2 py-1 rounded-md text-sm"
                title="Cancel"
              >
                ✕
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setExpanded((v) => !v)}
                className="text-text-muted hover:text-accent px-2 py-1 rounded-md text-sm"
                title="Subtasks & tags"
              >
                {expanded ? "▴" : "▾"}
              </button>
              <button
                onClick={() => setEditing(true)}
                className="text-text-muted hover:text-accent px-2 py-1 rounded-md text-sm"
                title="Edit"
              >
                ✏️
              </button>
              <button
                onClick={() => removeTask(task.id)}
                className="text-text-muted hover:text-danger hover:bg-danger/10 px-2 py-1 rounded-md text-base"
                title="Delete"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </div>

      {/* per-task subtask progress bar */}
      {task.subtasks.length > 0 && (
        <div className="h-1 bg-surface mx-3.5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-green-500 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {(expanded || editing) && (
        <div className="px-3.5 pb-3.5 pt-2 space-y-3 border-t border-border mt-2">
          {editing && (
            <div className="grid gap-2 sm:grid-cols-3">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="px-2 py-2 rounded-md border border-border bg-surface-2 text-text-base text-sm"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="px-2 py-2 rounded-md border border-border bg-surface-2 text-text-base text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="datetime-local"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="px-2 py-2 rounded-md border border-border bg-surface-2 text-text-base text-sm"
              />
            </div>
          )}

          <div>
            <p className="text-xs text-text-muted mb-1.5 font-semibold uppercase tracking-wide">Tags</p>
            <TagInput selected={selectedTags} onChange={handleTagChange} />
            {editing && (
              <p className="text-[.7rem] text-text-muted mt-1">Bấm ✓ để lưu thay đổi tag.</p>
            )}
          </div>

          <div>
            <p className="text-xs text-text-muted mb-1.5 font-semibold uppercase tracking-wide">Subtasks</p>
            <Subtasks taskId={task.id} subtasks={task.subtasks} />
          </div>
        </div>
      )}
    </li>
  );
}
