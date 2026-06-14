import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useStore } from "../store/useStore";
import { TaskItem } from "../components/TaskItem";
import type { Task } from "../types";

/* Makes a whole task card draggable between columns. We drag by a small grip
   so the card's own buttons (edit, delete, checkbox) stay clickable. */
function DraggableCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });
  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.45 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} className="relative">
      <button
        {...attributes}
        {...listeners}
        className="absolute -left-1 top-1/2 -translate-y-1/2 z-10 cursor-grab active:cursor-grabbing text-text-muted px-1"
        aria-label="Drag between columns"
      >
        ⠿
      </button>
      <div className="pl-3">
        <TaskItem task={task} sortable={false} />
      </div>
    </div>
  );
}

/* Two status columns: Active / Completed.
   Dragging a card to the other column toggles its completed flag. */
const COLUMNS: { id: "active" | "completed"; title: string }[] = [
  { id: "active", title: "Active" },
  { id: "completed", title: "Completed" },
];

function Column({
  id,
  title,
  tasks,
}: {
  id: string;
  title: string;
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-2.5 px-1">
        <h3 className="text-sm font-semibold text-text-base">{title}</h3>
        <span className="text-xs text-text-muted bg-surface-2 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={`flex flex-col gap-2.5 min-h-[120px] p-2 rounded-card border border-dashed transition-colors ${
          isOver ? "border-accent bg-accent/5" : "border-border"
        }`}
      >
        {tasks.length === 0 ? (
          <p className="text-center text-text-muted text-xs py-6">Drop tasks here</p>
        ) : (
          tasks.map((t) => <DraggableCard key={t.id} task={t} />)
        )}
      </div>
    </div>
  );
}

export function BoardView() {
  const tasks = useStore((s) => s.tasks);
  const editTask = useStore((s) => s.editTask);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const active = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  const onDragEnd = (e: DragEndEvent) => {
    const { active: dragged, over } = e;
    if (!over) return;
    const task = tasks.find((t) => t.id === dragged.id);
    if (!task) return;
    const target = over.id === "completed";
    if (task.completed !== target) {
      void editTask(task.id, { completed: target });
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="flex gap-4 flex-col sm:flex-row">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={col.id === "active" ? active : completed}
          />
        ))}
      </div>
    </DndContext>
  );
}
