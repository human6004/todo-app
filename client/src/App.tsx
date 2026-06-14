import { useEffect } from "react";
import { useStore } from "./store/useStore";
import { useTheme } from "./hooks/useTheme";
import { useReminders } from "./hooks/useReminders";
import { ThemeToggle } from "./components/ThemeToggle";
import { ProgressBar } from "./components/ProgressBar";
import { TaskForm } from "./components/TaskForm";
import { Controls } from "./components/Controls";
import { Toasts } from "./components/Toasts";
import { ListView } from "./views/ListView";
import { BoardView } from "./views/BoardView";
import { CalendarView } from "./views/CalendarView";
import { StatsView } from "./views/StatsView";
import type { ViewMode } from "./types";

const VIEWS: { id: ViewMode; label: string }[] = [
  { id: "list", label: "📋 List" },
  { id: "board", label: "🗂️ Board" },
  { id: "calendar", label: "📅 Calendar" },
  { id: "stats", label: "📊 Stats" },
];

export default function App() {
  const { theme, toggle } = useTheme();
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const tasks = useStore((s) => s.tasks);
  const error = useStore((s) => s.error);
  const load = useStore((s) => s.load);
  const loadTags = useStore((s) => s.loadTags);
  const undoLast = useStore((s) => s.undoLast);

  useReminders(tasks);

  useEffect(() => {
    void load();
    void loadTags();
  }, [load, loadTags]);

  // Ctrl/Cmd+Z anywhere outside an input undoes the last action.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !typing) {
        e.preventDefault();
        void undoLast();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undoLast]);

  const showInput = view === "list" || view === "board" || view === "calendar";

  return (
    <div className="min-h-screen py-7 px-4">
      <div className="max-w-3xl mx-auto bg-surface rounded-card shadow-card overflow-hidden transition-colors">
        <header className="px-6 py-5 flex items-center justify-between gap-4 border-b border-border">
          <div>
            <h1 className="text-[1.45rem] font-bold">📋 Task Dashboard</h1>
            <p className="text-text-muted text-[.85rem] mt-0.5">
              Organize, prioritize, and track your work
            </p>
          </div>
          <ThemeToggle theme={theme} onToggle={toggle} />
        </header>

        <div className="px-6 py-5">
          {/* View tabs */}
          <div className="flex gap-1 mb-5 bg-surface-2 p-1 rounded-[10px] w-fit">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  view === v.id
                    ? "bg-surface text-accent shadow-sm"
                    : "text-text-muted hover:text-text-base"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <ProgressBar
            done={tasks.filter((t) => t.completed).length}
            total={tasks.length}
          />

          {showInput && <TaskForm />}
          {showInput && <Controls />}

          {error && (
            <p className="text-danger text-sm mb-3">
              {error} — kiểm tra backend đang chạy ở cổng 4000.
            </p>
          )}

          {view === "list" && <ListView />}
          {view === "board" && <BoardView />}
          {view === "calendar" && <CalendarView />}
          {view === "stats" && <StatsView />}
        </div>
      </div>

      <Toasts />
    </div>
  );
}
