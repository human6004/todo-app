import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const statsRouter = Router();

/* GET /api/stats */
statsRouter.get("/", async (_req, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      select: {
        completed: true,
        priority: true,
        category: true,
        dueDate: true,
        updatedAt: true,
      },
    });

    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const overdue = tasks.filter(
      (t) => !t.completed && t.dueDate && new Date(t.dueDate) < now
    ).length;

    const byPriority = countBy(tasks, (t) => t.priority);
    const byCategory = countBy(tasks, (t) => t.category);

    // completed tasks per day, last 7 days (by updatedAt as completion proxy)
    const days: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now);
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      const count = tasks.filter(
        (t) =>
          t.completed &&
          new Date(t.updatedAt) >= day &&
          new Date(t.updatedAt) < next
      ).length;
      days.push({ date: day.toISOString().slice(0, 10), count });
    }

    res.json({
      total,
      completed,
      active,
      overdue,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
      byPriority,
      byCategory,
      completedPerDay: days,
    });
  } catch (err) {
    next(err);
  }
});

function countBy<T>(arr: T[], key: (item: T) => string): Record<string, number> {
  return arr.reduce<Record<string, number>>((acc, item) => {
    const k = key(item);
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});
}
