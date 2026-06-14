import { useState } from "react";
import { useStore } from "../store/useStore";
import { CATEGORY_COLOR } from "../lib/constants";
import { isOverdue } from "../lib/format";
import type { Task } from "../types";

/* Lightweight month grid. Tasks are placed on their dueDate's day cell. */
function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView() {
  const tasks = useStore((s) => s.tasks);
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));

  const monthStart = startOfMonth(cursor);
  // Monday-first offset
  const firstWeekday = (monthStart.getDay() + 6) % 7;
  const daysInMonth = new Date(
    cursor.getFullYear(),
    cursor.getMonth() + 1,
    0
  ).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const tasksForDay = (day: Date): Task[] =>
    tasks.filter((t) => t.dueDate && sameDay(new Date(t.dueDate), day));

  const today = new Date();
  const monthLabel = cursor.toLocaleString([], {
    month: "long",
    year: "numeric",
  });

  const shift = (delta: number) =>
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => shift(-1)}
          className="px-3 py-1.5 rounded-[10px] border border-border text-text-base hover:border-accent text-sm"
        >
          ‹
        </button>
        <h3 className="text-sm font-semibold text-text-base">{monthLabel}</h3>
        <button
          onClick={() => shift(1)}
          className="px-3 py-1.5 rounded-[10px] border border-border text-text-base hover:border-accent text-sm"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="text-center text-[.7rem] font-semibold text-text-muted py-1"
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={i} className="min-h-[84px]" />;
          const dayTasks = tasksForDay(day);
          const isToday = sameDay(day, today);
          return (
            <div
              key={i}
              className={`min-h-[84px] rounded-lg border p-1.5 bg-surface-2 ${
                isToday ? "border-accent" : "border-border"
              }`}
            >
              <div
                className={`text-[.7rem] mb-1 ${
                  isToday ? "text-accent font-bold" : "text-text-muted"
                }`}
              >
                {day.getDate()}
              </div>
              <div className="flex flex-col gap-1">
                {dayTasks.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    title={t.text}
                    className={`text-[.65rem] px-1.5 py-0.5 rounded text-white truncate ${
                      t.completed ? "opacity-50 line-through" : ""
                    } ${isOverdue(t) ? "ring-1 ring-danger" : ""}`}
                    style={{ background: CATEGORY_COLOR[t.category] }}
                  >
                    {t.text}
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <span className="text-[.6rem] text-text-muted">
                    +{dayTasks.length - 3} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
