import { create } from "zustand";
import type { Task, Tag, Filters, ViewMode, CreateTaskInput, UpdateTaskInput } from "../types";
import * as api from "../api";

/* An undo entry knows how to reverse a single user action. */
interface UndoEntry {
  label: string;
  undo: () => Promise<void>;
}

interface Toast {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface StoreState {
  tasks: Task[];
  tags: Tag[];
  filters: Filters;
  view: ViewMode;
  loading: boolean;
  error: string | null;
  undoStack: UndoEntry[];
  toasts: Toast[];

  setView: (view: ViewMode) => void;
  setFilters: (patch: Partial<Filters>) => void;

  load: () => Promise<void>;
  loadTags: () => Promise<void>;

  addTask: (input: CreateTaskInput) => Promise<void>;
  editTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  reorder: (orderedIds: string[]) => Promise<void>;

  addSubtask: (taskId: string, text: string) => Promise<void>;
  toggleSubtask: (taskId: string, subtaskId: string, completed: boolean) => Promise<void>;
  removeSubtask: (taskId: string, subtaskId: string) => Promise<void>;

  addTag: (name: string, color?: string) => Promise<Tag>;

  undoLast: () => Promise<void>;
  pushUndo: (entry: UndoEntry) => void;
  pushToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_FILTERS: Filters = {
  search: "",
  priority: "all",
  category: "all",
  status: "all",
  tag: "all",
};

const newId = () => Math.random().toString(36).slice(2, 10);

export const useStore = create<StoreState>((set, get) => ({
  tasks: [],
  tags: [],
  filters: DEFAULT_FILTERS,
  view: "list",
  loading: false,
  error: null,
  undoStack: [],
  toasts: [],

  setView: (view) => set({ view }),
  setFilters: (patch) => {
    set({ filters: { ...get().filters, ...patch } });
    void get().load();
  },

  load: async () => {
    set({ loading: true, error: null });
    try {
      const tasks = await api.fetchTasks(get().filters);
      set({ tasks, loading: false });
    } catch (err) {
      set({ error: messageOf(err), loading: false });
    }
  },

  loadTags: async () => {
    try {
      set({ tags: await api.fetchTags() });
    } catch (err) {
      set({ error: messageOf(err) });
    }
  },

  addTask: async (input) => {
    const task = await api.createTask(input);
    set({ tasks: [...get().tasks, task] });
    get().pushUndo({
      label: `Đã thêm "${task.text}"`,
      undo: async () => {
        await api.deleteTask(task.id);
        await get().load();
      },
    });
  },

  editTask: async (id, input) => {
    const prev = get().tasks.find((t) => t.id === id);
    const updated = await api.updateTask(id, input);
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) });
    if (prev) {
      get().pushUndo({
        label: "Đã sửa task",
        undo: async () => {
          await api.updateTask(id, {
            text: prev.text,
            priority: prev.priority,
            category: prev.category,
            dueDate: prev.dueDate,
            completed: prev.completed,
            tagIds: prev.tags.map((t) => t.id),
          });
          await get().load();
        },
      });
    }
  },

  toggleTask: async (id) => {
    const t = get().tasks.find((x) => x.id === id);
    if (!t) return;
    const updated = await api.updateTask(id, { completed: !t.completed });
    set({ tasks: get().tasks.map((x) => (x.id === id ? updated : x)) });
  },

  removeTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    await api.deleteTask(id);
    set({ tasks: get().tasks.filter((t) => t.id !== id) });
    if (task) {
      const restore = async () => {
        const recreated = await api.createTask({
          text: task.text,
          priority: task.priority,
          category: task.category,
          dueDate: task.dueDate,
          tagIds: task.tags.map((t) => t.id),
        });
        // restore subtasks too
        for (const s of task.subtasks) {
          const sub = await api.createSubtask(recreated.id, s.text);
          if (s.completed) await api.updateSubtask(sub.id, { completed: true });
        }
        await get().load();
      };
      get().pushToast({
        message: `Đã xoá "${task.text}"`,
        actionLabel: "Hoàn tác",
        onAction: () => void restore(),
      });
      get().pushUndo({ label: `Đã xoá "${task.text}"`, undo: restore });
    }
  },

  reorder: async (orderedIds) => {
    const items = orderedIds.map((id, i) => ({ id, orderIndex: i }));
    // optimistic local reorder
    const map = new Map(get().tasks.map((t) => [t.id, t]));
    const reordered = orderedIds
      .map((id) => map.get(id))
      .filter((t): t is Task => Boolean(t))
      .map((t, i) => ({ ...t, orderIndex: i }));
    set({ tasks: reordered });
    await api.reorderTasks(items);
  },

  addSubtask: async (taskId, text) => {
    await api.createSubtask(taskId, text);
    await get().load();
  },

  toggleSubtask: async (_taskId, subtaskId, completed) => {
    await api.updateSubtask(subtaskId, { completed });
    await get().load();
  },

  removeSubtask: async (_taskId, subtaskId) => {
    await api.deleteSubtask(subtaskId);
    await get().load();
  },

  addTag: async (name, color) => {
    const tag = await api.createTag(name, color);
    await get().loadTags();
    return tag;
  },

  undoLast: async () => {
    const stack = get().undoStack;
    if (!stack.length) return;
    const entry = stack[stack.length - 1];
    set({ undoStack: stack.slice(0, -1) });
    await entry.undo();
  },

  pushToast: (toast) => {
    const id = newId();
    set({ toasts: [...get().toasts, { ...toast, id }] });
    setTimeout(() => get().dismissToast(id), 6000);
  },

  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),

  pushUndo: (entry) =>
    set({ undoStack: [...get().undoStack, entry].slice(-20) }),
}));

function messageOf(err: unknown): string {
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return "Đã xảy ra lỗi";
}
