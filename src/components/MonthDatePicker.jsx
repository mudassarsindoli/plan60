import { useEffect, useRef, useState } from "react";

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <rect
        x="3.5"
        y="5"
        width="17"
        height="15"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3.5 9.5h17M8 3v4M16 3v4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function MonthDatePicker({ year, month, onSelect }) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(year);
  const rootRef = useRef(null);

  useEffect(() => {
    if (open) setViewYear(year);
  }, [open, year]);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Jump to month"
        aria-label="Jump to month"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        <CalendarIcon />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-60 rounded-xl border border-zinc-200 bg-white p-3 text-zinc-900 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewYear((y) => y - 1)}
              title="Previous year"
              aria-label="Previous year"
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-zinc-100 cursor-pointer dark:hover:bg-zinc-800"
            >
              ‹
            </button>
            <span className="text-sm font-semibold tabular-nums">
              {viewYear}
            </span>
            <button
              type="button"
              onClick={() => setViewYear((y) => y + 1)}
              title="Next year"
              aria-label="Next year"
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-zinc-100 cursor-pointer dark:hover:bg-zinc-800"
            >
              ›
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MONTH_LABELS.map((label, i) => {
              const isSelected = viewYear === year && i === month;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    onSelect(viewYear, i);
                    setOpen(false);
                  }}
                  className={
                    "rounded-lg py-1.5 text-sm cursor-pointer" +
                    (isSelected
                      ? " text-white"
                      : " hover:bg-zinc-100 dark:hover:bg-zinc-800")
                  }
                  style={
                    isSelected ? { backgroundColor: "var(--accent)" } : undefined
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
