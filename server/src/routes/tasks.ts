import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import {
  createTaskSchema,
  updateTaskSchema,
  reorderSchema,
} from "../lib/validation.js";

export const tasksRouter = Router();

const taskInclude = {
  subtasks: true,
  tags: true,
} as const;

/* GET /api/tasks?search=&priority=&category=&status=&tag= */
tasksRouter.get("/", async (req, res, next) => {
  try {
    const { search, priority, category, status, tag } = req.query as Record<
      string,
      string | undefined
    >;

    const where: Record<string, unknown> = {};
    if (search) where.text = { contains: search };
    if (priority && priority !== "all") where.priority = priority;
    if (category && category !== "all") where.category = category;
    if (status === "active") where.completed = false;
    if (status === "completed") where.completed = true;
    if (tag && tag !== "all") where.tags = { some: { id: tag } };

    const tasks = await prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: { orderIndex: "asc" },
    });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

/* POST /api/tasks */
tasksRouter.post("/", async (req, res, next) => {
  try {
    const data = createTaskSchema.parse(req.body);
    const last = await prisma.task.findFirst({
      orderBy: { orderIndex: "desc" },
      select: { orderIndex: true },
    });
    const task = await prisma.task.create({
      data: {
        text: data.text,
        priority: data.priority,
        category: data.category,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        orderIndex: last ? last.orderIndex + 1 : 0,
        tags: data.tagIds ? { connect: data.tagIds.map((id) => ({ id })) } : undefined,
      },
      include: taskInclude,
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

/* PATCH /api/tasks/reorder  (must precede /:id) */
tasksRouter.patch("/reorder", async (req, res, next) => {
  try {
    const { items } = reorderSchema.parse(req.body);
    await prisma.$transaction(
      items.map((it) =>
        prisma.task.update({
          where: { id: it.id },
          data: { orderIndex: it.orderIndex },
        })
      )
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* PATCH /api/tasks/:id */
tasksRouter.patch("/:id", async (req, res, next) => {
  try {
    const data = updateTaskSchema.parse(req.body);
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(data.text !== undefined && { text: data.text }),
        ...(data.completed !== undefined && { completed: data.completed }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.orderIndex !== undefined && { orderIndex: data.orderIndex }),
        ...(data.dueDate !== undefined && {
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
        }),
        ...(data.tagIds !== undefined && {
          tags: { set: data.tagIds.map((id) => ({ id })) },
        }),
      },
      include: taskInclude,
    });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

/* DELETE /api/tasks/:id */
tasksRouter.delete("/:id", async (req, res, next) => {
  try {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
