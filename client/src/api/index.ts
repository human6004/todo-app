import axios from "axios";
import type {
  Task,
  Tag,
  Subtask,
  Stats,
  Filters,
  CreateTaskInput,
  UpdateTaskInput,
} from "../types";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const http = axios.create({ baseURL });

/* ---- Tasks ---- */
export async function fetchTasks(filters: Partial<Filters> = {}): Promise<Task[]> {
  const params: Record<string, string> = {};
  if (filters.search) params.search = filters.search;
  if (filters.priority && filters.priority !== "all") params.priority = filters.priority;
  if (filters.category && filters.category !== "all") params.category = filters.category;
  if (filters.status && filters.status !== "all") params.status = filters.status;
  if (filters.tag && filters.tag !== "all") params.tag = filters.tag;
  const { data } = await http.get<Task[]>("/tasks", { params });
  return data;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const { data } = await http.post<Task>("/tasks", input);
  return data;
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  const { data } = await http.patch<Task>(`/tasks/${id}`, input);
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  await http.delete(`/tasks/${id}`);
}

export async function reorderTasks(
  items: { id: string; orderIndex: number }[]
): Promise<void> {
  await http.patch("/tasks/reorder", { items });
}

/* ---- Subtasks ---- */
export async function createSubtask(taskId: string, text: string): Promise<Subtask> {
  const { data } = await http.post<Subtask>(`/tasks/${taskId}/subtasks`, { text });
  return data;
}

export async function updateSubtask(
  id: string,
  input: Partial<{ text: string; completed: boolean }>
): Promise<Subtask> {
  const { data } = await http.patch<Subtask>(`/subtasks/${id}`, input);
  return data;
}

export async function deleteSubtask(id: string): Promise<void> {
  await http.delete(`/subtasks/${id}`);
}

/* ---- Tags ---- */
export async function fetchTags(): Promise<Tag[]> {
  const { data } = await http.get<Tag[]>("/tags");
  return data;
}

export async function createTag(name: string, color?: string): Promise<Tag> {
  const { data } = await http.post<Tag>("/tags", color ? { name, color } : { name });
  return data;
}

export async function deleteTag(id: string): Promise<void> {
  await http.delete(`/tags/${id}`);
}

/* ---- Stats ---- */
export async function fetchStats(): Promise<Stats> {
  const { data } = await http.get<Stats>("/stats");
  return data;
}
