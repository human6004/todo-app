import { useStore } from "../store/useStore";
import { CATEGORIES } from "../lib/constants";
import type { Priority, Category, StatusFilter } from "../types";

export function Controls() {
  const filters = useStore((s) => s.filters);
  const setFilters = useStore((s) => s.setFilters);
  const tags = useStore((s) => s.tags);

  return (
    <div className="flex gap-2.5 flex-wrap mb-[18px]">
      <input
        type="text"
        value={filters.search}
        onChange={(e) => setFilters({ search: e.target.value })}
        placeholder="🔍 Search tasks..."
        className="flex-1 min-w-[140px] px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-[.88rem] focus:outline-none focus:border-accent"
      />
      <select
        value={filters.priority}
        onChange={(e) => setFilters({ priority: e.target.value as Priority | "all" })}
        className="flex-1 min-w-[140px] px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-[.88rem] focus:outline-none focus:border-accent"
      >
        <option value="all">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select
        value={filters.category}
        onChange={(e) => setFilters({ category: e.target.value as Category | "all" })}
        className="flex-1 min-w-[140px] px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-[.88rem] focus:outline-none focus:border-accent"
      >
        <option value="all">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        value={filters.status}
        onChange={(e) => setFilters({ status: e.target.value as StatusFilter })}
        className="flex-1 min-w-[140px] px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-[.88rem] focus:outline-none focus:border-accent"
      >
        <option value="all">All status</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
      </select>
      <select
        value={filters.tag}
        onChange={(e) => setFilters({ tag: e.target.value })}
        className="flex-1 min-w-[140px] px-3 py-2.5 rounded-[10px] border border-border bg-surface-2 text-text-base text-[.88rem] focus:outline-none focus:border-accent"
      >
        <option value="all">All tags</option>
        {tags.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
}
