interface Props {
  theme: "light" | "dark";
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      aria-label="Toggle theme"
      className="relative w-14 h-[30px] rounded-full border border-border bg-surface-2 cursor-pointer flex-shrink-0 transition-colors"
    >
      <span
        className="absolute top-1/2 -translate-y-1/2 w-[22px] h-[22px] grid place-items-center text-[13px] bg-surface rounded-full shadow transition-[left] duration-300"
        style={{ left: theme === "dark" ? 30 : 4 }}
      >
        {theme === "dark" ? "🌙" : "☀️"}
      </span>
    </button>
  );
}
