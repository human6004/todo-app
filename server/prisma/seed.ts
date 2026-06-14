import { prisma } from "../src/lib/prisma.js";

async function main() {
  // Clear existing data (dev convenience)
  await prisma.subtask.deleteMany();
  await prisma.task.deleteMany();
  await prisma.tag.deleteMany();

  const urgent = await prisma.tag.create({
    data: { name: "urgent", color: "#ef4444" },
  });
  const home = await prisma.tag.create({
    data: { name: "home", color: "#22c55e" },
  });

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  await prisma.task.create({
    data: {
      text: "Finish quarterly report",
      priority: "high",
      category: "Work",
      dueDate: new Date(now + day),
      orderIndex: 0,
      tags: { connect: [{ id: urgent.id }] },
      subtasks: {
        create: [
          { text: "Collect metrics", completed: true },
          { text: "Draft summary" },
          { text: "Review with manager" },
        ],
      },
    },
  });

  await prisma.task.create({
    data: {
      text: "Plan weekend trip",
      priority: "low",
      category: "Personal",
      dueDate: new Date(now + 4 * day),
      orderIndex: 1,
      tags: { connect: [{ id: home.id }] },
    },
  });

  await prisma.task.create({
    data: {
      text: "Study Prisma relations",
      priority: "medium",
      category: "Study",
      orderIndex: 2,
      completed: true,
    },
  });

  await prisma.task.create({
    data: {
      text: "Fix overdue deployment bug",
      priority: "high",
      category: "Tech",
      dueDate: new Date(now - day), // overdue
      orderIndex: 3,
      tags: { connect: [{ id: urgent.id }] },
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
