import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import {
  createSubtaskSchema,
  updateSubtaskSchema,
} from "../lib/validation.js";

export const subtasksRouter = Router();

/* POST /api/tasks/:id/subtasks */
subtasksRouter.post("/tasks/:id/subtasks", async (req, res, next) => {
  try {
    const { text } = createSubtaskSchema.parse(req.body);
    const subtask = await prisma.subtask.create({
      data: { text, taskId: req.params.id },
    });
    res.status(201).json(subtask);
  } catch (err) {
    next(err);
  }
});

/* PATCH /api/subtasks/:id */
subtasksRouter.patch("/subtasks/:id", async (req, res, next) => {
  try {
    const data = updateSubtaskSchema.parse(req.body);
    const subtask = await prisma.subtask.update({
      where: { id: req.params.id },
      data,
    });
    res.json(subtask);
  } catch (err) {
    next(err);
  }
});

/* DELETE /api/subtasks/:id */
subtasksRouter.delete("/subtasks/:id", async (req, res, next) => {
  try {
    await prisma.subtask.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
