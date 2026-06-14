import { useEffect, useRef } from "react";
import type { Task } from "../types";

/* Fires a browser notification when a task's dueDate is within LEAD_MS.
   Each task is notified at most once per session (tracked in a ref set). */
const LEAD_MS = 10 * 60 * 1000; // 10 minutes
const CHECK_INTERVAL = 30 * 1000; // poll every 30s

export function useReminders(tasks: Task[]) {
  const notified = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      void Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!("Notification" in window)) return;

    const check = () => {
      if (Notification.permission !== "granted") return;
      const now = Date.now();
      for (const t of tasks) {
        if (t.completed || !t.dueDate) continue;
        if (notified.current.has(t.id)) continue;
        const due = new Date(t.dueDate).getTime();
        const diff = due - now;
        if (diff <= LEAD_MS && diff > -CHECK_INTERVAL) {
          notified.current.add(t.id);
          const when = diff > 0 ? "sắp đến hạn" : "đã đến hạn";
          new Notification(`⏰ Task ${when}`, {
            body: t.text,
            tag: t.id,
          });
        }
      }
    };

    check();
    const timer = setInterval(check, CHECK_INTERVAL);
    return () => clearInterval(timer);
  }, [tasks]);
}
