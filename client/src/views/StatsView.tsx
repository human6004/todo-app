import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { fetchStats } from "../api";
import { CATEGORY_COLOR } from "../lib/constants";
import type { Stats } from "../types";

/* Resolve a CSS variable to its computed color (recharts needs real colors). */
function cssVar(name: string): string {
  if (typeof window === "undefined") return "#6366f1";
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

function StatCard({ label, value, accent }: { label: string; value: number | string; accent?: string }) {
  return (
    <div className="bg-surface-2 border border-border rounded-card p-4">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      <p className="text-2xl font-bold" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}

export function StatsView() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats().then(setStats).catch((e) => setError(String(e)));
  }, []);

  if (error) return <p className="text-danger text-sm py-9 text-center">{error}</p>;
  if (!stats) return <p className="text-text-muted text-sm py-9 text-center">Loading…</p>;

  const PRIORITY_HEX: Record<string, string> = {
    high: "#ef4444",
    medium: "#f59e0b",
    low: "#22c55e",
  };
  const priorityData = Object.entries(stats.byPriority).map(([name, value]) => ({
    name,
    value,
    fill: PRIORITY_HEX[name] ?? "#6366f1",
  }));
  const categoryData = Object.entries(stats.byCategory).map(([name, value]) => ({
    name,
    value,
    fill: CATEGORY_COLOR[name as keyof typeof CATEGORY_COLOR] ?? "#6366f1",
  }));

  const accent = cssVar("--accent");
  const muted = cssVar("--text-muted");

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Completed" value={stats.completed} accent="#22c55e" />
        <StatCard label="Active" value={stats.active} accent={accent} />
        <StatCard label="Overdue" value={stats.overdue} accent="#ef4444" />
      </div>

      <div className="bg-surface-2 border border-border rounded-card p-4">
        <p className="text-sm font-semibold mb-3 text-text-base">
          Completion rate: {stats.completionRate}%
        </p>
        <div className="h-2 bg-surface rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-green-500 transition-all"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="bg-surface-2 border border-border rounded-card p-4">
          <p className="text-sm font-semibold mb-3 text-text-base">By priority</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" stroke={muted} opacity={0.15} />
              <XAxis dataKey="name" tick={{ fill: muted, fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fill: muted, fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {priorityData.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-surface-2 border border-border rounded-card p-4">
          <p className="text-sm font-semibold mb-3 text-text-base">By category</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={70}
                label={(d) => d.name}
              >
                {categoryData.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-surface-2 border border-border rounded-card p-4">
        <p className="text-sm font-semibold mb-3 text-text-base">
          Completed per day (last 7 days)
        </p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={stats.completedPerDay}>
            <CartesianGrid strokeDasharray="3 3" stroke={muted} opacity={0.15} />
            <XAxis
              dataKey="date"
              tick={{ fill: muted, fontSize: 11 }}
              tickFormatter={(d: string) => d.slice(5)}
            />
            <YAxis allowDecimals={false} tick={{ fill: muted, fontSize: 12 }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="count"
              stroke={accent}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
