import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { createTagSchema } from "../lib/validation.js";

export const tagsRouter = Router();

/* GET /api/tags */
tagsRouter.get("/", async (_req, res, next) => {
  try {
    const tags = await prisma.tag.findMany({ orderBy: { name: "asc" } });
    res.json(tags);
  } catch (err) {
    next(err);
  }
});

/* POST /api/tags */
tagsRouter.post("/", async (req, res, next) => {
  try {
    const data = createTagSchema.parse(req.body);
    const tag = await prisma.tag.upsert({
      where: { name: data.name },
      update: { color: data.color },
      create: data,
    });
    res.status(201).json(tag);
  } catch (err) {
    next(err);
  }
});

/* DELETE /api/tags/:id */
tagsRouter.delete("/:id", async (req, res, next) => {
  try {
    await prisma.tag.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
