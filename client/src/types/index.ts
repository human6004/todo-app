export type Priority = "high" | "medium" | "low";
export type Category = "Work" | "Personal" | "Study" | "Tech";
export type StatusFilter = "all" | "active" | "completed";
export type ViewMode = "list" | "board" | "calendar" | "stats";

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  taskId: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate: string | null;
  orderIndex: number;
  subtasks: Subtask[];
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  total: number;
  completed: number;
  active: number;
  overdue: number;
  completionRate: number;
  byPriority: Record<string, number>;
  byCategory: Record<string, number>;
  completedPerDay: { date: string; count: number }[];
}

export interface Filters {
  search: string;
  priority: Priority | "all";
  category: Category | "all";
  status: StatusFilter;
  tag: string;
}

export interface CreateTaskInput {
  text: string;
  priority: Priority;
  category: Category;
  dueDate?: string | null;
  tagIds?: string[];
}

export type UpdateTaskInput = Partial<{
  text: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate: string | null;
  orderIndex: number;
  tagIds: string[];
}>;
