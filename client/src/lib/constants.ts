import type { Priority, Category } from "../types";

export const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "high", label: "🔴 High" },
  { value: "medium", label: "🟡 Medium" },
  { value: "low", label: "🟢 Low" },
];

export const CATEGORIES: Category[] = ["Work", "Personal", "Study", "Tech"];

export const CATEGORY_COLOR: Record<Category, string> = {
  Work: "#3b82f6",
  Personal: "#ec4899",
  Study: "#8b5cf6",
  Tech: "#14b8a6",
};

export const PRIORITY_COLOR: Record<Priority, string> = {
  high: "var(--prio-high)",
  medium: "var(--prio-medium)",
  low: "var(--prio-low)",
};
