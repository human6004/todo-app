import { z } from "zod";

const priority = z.enum(["high", "medium", "low"]);

export const createTaskSchema = z.object({
  text: z.string().trim().min(1, "text is required"),
  priority: priority.default("medium"),
  category: z.string().trim().min(1).default("Work"),
  dueDate: z.string().datetime().nullable().optional(),
  tagIds: z.array(z.string()).optional(),
});

export const updateTaskSchema = z
  .object({
    text: z.string().trim().min(1).optional(),
    completed: z.boolean().optional(),
    priority: priority.optional(),
    category: z.string().trim().min(1).optional(),
    dueDate: z.string().datetime().nullable().optional(),
    orderIndex: z.number().int().optional(),
    tagIds: z.array(z.string()).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "no fields to update",
  });

export const reorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      orderIndex: z.number().int(),
    })
  ),
});

export const createSubtaskSchema = z.object({
  text: z.string().trim().min(1, "text is required"),
});

export const updateSubtaskSchema = z
  .object({
    text: z.string().trim().min(1).optional(),
    completed: z.boolean().optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "no fields to update",
  });

export const createTagSchema = z.object({
  name: z.string().trim().min(1, "name is required"),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "color must be a hex code")
    .default("#6366f1"),
});
