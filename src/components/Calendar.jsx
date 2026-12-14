import { WEEKDAY_LABELS } from "../lib/calendar.js";
import { dateToKey } from "../lib/dates.js";
import { getHolidayIcon } from "../lib/holidayTypes.js";

export default function Calendar({
  cells,
  wfoSet,
  manualHolidays,
  draftName,
  onDayClick,
  locked,
}) {
  const todayKey = dateToKey(new Date());
  const rows = cells.length / 7;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
      <div className="grid shrink-0 grid-cols-7 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={
              "py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400" +
              (i >= 5 ? " bg-zinc-100 dark:bg-zinc-800" : "")
            }
          >
            {label}
          </div>
        ))}
      </div>
      <div
        className="grid flex-1 grid-cols-7"
        style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
      >
        {cells.map((cell, i) => {
          const isToday = cell.key === todayKey;
          const col = i % 7;
          const isWeekendCol = col >= 5;
          const borderCls =
            "border-zinc-100 dark:border-zinc-800" +
            (col !== 6 ? " border-r" : "") +
            " border-b";

          if (!cell.inMonth) {
            return (
              <div
                key={cell.key}
                className={`min-h-0 p-1.5 text-zinc-300 dark:text-zinc-700 ${borderCls} ${
                  isWeekendCol ? "bg-zinc-100/70 dark:bg-zinc-900/60" : ""
                }`}
              >
                <span className="text-xs">{cell.day}</span>
              </div>
            );
          }

          const custom = manualHolidays[cell.key];
          const selected = wfoSet.has(cell.key);

          let clickable = false;
          let title;
          let chip;
          let numberCls =
            "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium";

          if (isToday) {
            numberCls += " text-white";
          } else {
            numberCls += " text-zinc-700 dark:text-zinc-200";
          }

          if (custom) {
            clickable = true;
            title = custom;
            chip = (
              <span className="flex items-center gap-1 truncate rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-medium text-white">
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-white text-[9px] leading-none">
                  {getHolidayIcon(custom)}
                </span>
                <span className="truncate">{custom}</span>
              </span>
            );
          } else if (selected) {
            clickable = true;
            chip = (
              <span
                className="flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-[11px] font-medium text-white"
                style={{ backgroundColor: "var(--accent)" }}
              >
                Office day
              </span>
            );
          } else if (cell.kind === "holiday") {
            title = cell.holidayName;
            chip = (
              <span className="flex items-center gap-1 truncate rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-medium text-white">
                <span className="truncate">{cell.holidayName}</span>
                {cell.holidayCode && (
                  <span className="shrink-0 opacity-90">
                    {cell.holidayCode}
                  </span>
                )}
              </span>
            );
          } else if (cell.kind === "working") {
            clickable = true;
            title = draftName ? `Set holiday: ${draftName}` : undefined;
          }

          if (locked) {
            clickable = false;
          }

          const cellCls =
            `group relative flex min-h-0 flex-col gap-1 p-1.5 text-left ${borderCls} ` +
            (isWeekendCol
              ? "bg-zinc-100/70 dark:bg-zinc-900/60"
              : "bg-white dark:bg-zinc-950") +
            (clickable
              ? isWeekendCol
                ? " cursor-pointer hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                : " cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900"
              : "");

          const content = (
            <>
              <span
                className={numberCls}
                style={isToday ? { backgroundColor: "var(--accent)" } : undefined}
              >
                {cell.day}
              </span>
              {chip}
            </>
          );

          if (clickable) {
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => onDayClick(cell.key, Boolean(custom))}
                title={title}
                className={cellCls}
              >
                {content}
              </button>
            );
          }
          return (
            <div key={cell.key} className={cellCls} title={title}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
