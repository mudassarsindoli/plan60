import { useEffect, useMemo, useState } from "react";
import Calendar from "./components/Calendar.jsx";
import MonthDatePicker from "./components/MonthDatePicker.jsx";
import SettingsModal from "./components/SettingsModal.jsx";
import {
  ACCENT_PRESETS,
  buildFaviconDataUrl,
  DEFAULT_ACCENT,
} from "./lib/accent.js";
import { buildMonthGrid } from "./lib/calendar.js";
import { addMonths, monthTitle, shortDate, toKey } from "./lib/dates.js";
import { getMonthHolidays, HOLIDAY_STATES } from "./lib/holidays.js";
import { HOLIDAY_TYPES } from "./lib/holidayTypes.js";
import {
  defaultState,
  loadState,
  normalize,
  saveState,
} from "./lib/storage.js";
import { isNightNow } from "./lib/theme.js";
import {
  countWfoForMonth,
  findWfhPeriods,
  longestWfhRun,
  officeTargetForMonth,
  rankKeys,
} from "./lib/wfo.js";

function currentYm() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

function Logo() {
  return (
    <img src="./logo.png" className="w-10 h-10 object-cover" alt="Logo Image" />
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 2.5v2.3M12 19.2v2.3M4.4 4.4l1.6 1.6M18 18l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.4 19.6l1.6-1.6M18 6l1.6-1.6" />
      </g>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M20 14.6A8.5 8.5 0 1 1 9.4 4a7 7 0 0 0 10.6 10.6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M3.5 6h17M3.5 12h17M3.5 18h17" />
      </g>
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 7.5V12l3 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <rect
        x="5"
        y="11"
        width="14"
        height="9"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 11V8a4 4 0 0 1 8 0v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UnlockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <rect
        x="5"
        y="11"
        width="14"
        height="9"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 11V8a4 4 0 0 1 7.5-1.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M19.4 13a7.6 7.6 0 0 0 .1-1 7.6 7.6 0 0 0-.1-1l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L14.8 3H9.2l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4L4.5 11a7.6 7.6 0 0 0-.1 1 7.6 7.6 0 0 0 .1 1l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h5.6l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function initialState() {
  const loaded = loadState();
  if (loaded) return loaded;
  return { ...defaultState(), darkMode: isNightNow() };
}

export default function App() {
  const [state, setState] = useState(initialState);
  const [{ year, month }, setView] = useState(currentYm);
  const [holidayName, setHolidayName] = useState("");
  const [dataMsg, setDataMsg] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.darkMode);
    document.documentElement.style.colorScheme = state.darkMode
      ? "dark"
      : "light";
  }, [state.darkMode]);

  useEffect(() => {
    if (!state.darkModeAuto) return;
    function sync() {
      const dark = isNightNow();
      setState((s) =>
        s.darkModeAuto && s.darkMode !== dark ? { ...s, darkMode: dark } : s,
      );
    }
    sync();
    const id = setInterval(sync, 60_000);
    return () => clearInterval(id);
  }, [state.darkModeAuto]);

  const monthPrefix = toKey(year, month, 1).slice(0, 7);
  const manualSet = useMemo(
    () =>
      new Set(
        Object.keys(state.manualHolidays).filter((k) =>
          k.startsWith(monthPrefix),
        ),
      ),
    [state.manualHolidays, monthPrefix],
  );

  const holidayMap = useMemo(
    () => getMonthHolidays(year, month, state.state),
    [year, month, state.state],
  );
  const cells = useMemo(
    () => buildMonthGrid(year, month, holidayMap),
    [year, month, holidayMap],
  );

  const workingKeys = useMemo(
    () =>
      cells
        .filter((c) => c.inMonth && c.isWorkingDay && !manualSet.has(c.key))
        .map((c) => c.key),
    [cells, manualSet],
  );
  const workingSet = useMemo(() => new Set(workingKeys), [workingKeys]);

  const monthWfo = useMemo(
    () => state.wfoDates.filter((k) => k.startsWith(monthPrefix)),
    [state.wfoDates, monthPrefix],
  );
  const wfoSet = useMemo(() => new Set(monthWfo), [monthWfo]);

  const target = officeTargetForMonth(workingKeys.length);
  const { used } = countWfoForMonth(monthWfo, workingSet, target);
  const remaining = Math.max(0, target - used);

  const ranked = useMemo(
    () =>
      rankKeys(
        cells.filter((c) => c.inMonth).map((c) => c.key),
        wfoSet,
      ).map((d) => {
        const cell = cells.find((c) => c.key === d.key);
        const atOffice =
          cell.isWorkingDay && !manualSet.has(d.key) && wfoSet.has(d.key);
        return { key: d.key, isHome: !atOffice };
      }),
    [cells, wfoSet, manualSet],
  );

  const longest = longestWfhRun(ranked);
  const periods = findWfhPeriods(ranked).slice(0, 3);

  const customHolidays = useMemo(
    () =>
      Object.entries(state.manualHolidays)
        .filter(([k]) => k.startsWith(monthPrefix))
        .sort(([a], [b]) => (a < b ? -1 : 1)),
    [state.manualHolidays, monthPrefix],
  );

  function onDayClick(key, isCustom) {
    if (state.locked) return;
    const name = holidayName.trim();
    setState((s) => {
      if (isCustom) {
        if (name && name !== s.manualHolidays[key]) {
          return {
            ...s,
            manualHolidays: { ...s.manualHolidays, [key]: name },
          };
        }
        const next = { ...s.manualHolidays };
        delete next[key];
        return { ...s, manualHolidays: next };
      }
      if (name) {
        return {
          ...s,
          manualHolidays: { ...s.manualHolidays, [key]: name },
          wfoDates: s.wfoDates.filter((k) => k !== key),
        };
      }
      return {
        ...s,
        wfoDates: s.wfoDates.includes(key)
          ? s.wfoDates.filter((k) => k !== key)
          : [...s.wfoDates, key],
      };
    });
  }

  function removeHoliday(key) {
    if (state.locked) return;
    setState((s) => {
      const next = { ...s.manualHolidays };
      delete next[key];
      return { ...s, manualHolidays: next };
    });
  }

  function setStateRegion(id) {
    setState((s) => ({ ...s, state: id || null }));
  }

  function setAccentColor(hex) {
    setState((s) => ({ ...s, accentColor: hex }));
  }

  function toggleDarkMode() {
    setState((s) => ({ ...s, darkMode: !s.darkMode, darkModeAuto: false }));
  }

  function enableAutoDarkMode() {
    setState((s) => ({ ...s, darkMode: isNightNow(), darkModeAuto: true }));
  }

  function toggleLocked() {
    setState((s) => ({ ...s, locked: !s.locked }));
  }

  function clearMonth() {
    if (state.locked) return;
    if (
      !window.confirm(
        `Clear all office days and holidays for ${monthTitle(year, month)}?`,
      )
    ) {
      return;
    }
    if (!window.confirm("Are you sure? This cannot be undone.")) {
      return;
    }
    setState((s) => ({
      ...s,
      wfoDates: s.wfoDates.filter((k) => !k.startsWith(monthPrefix)),
      manualHolidays: Object.fromEntries(
        Object.entries(s.manualHolidays).filter(
          ([k]) => !k.startsWith(monthPrefix),
        ),
      ),
    }));
  }

  function exportData() {
    const blob = new Blob(
      [JSON.stringify({ app: "plan60", ...state }, null, 2)],
      {
        type: "application/json",
      },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plan60.json";
    a.click();
    URL.revokeObjectURL(url);
    setDataMsg("Exported plan60.json");
  }

  function onImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let imported;
      try {
        imported = normalize(JSON.parse(reader.result));
      } catch {
        imported = null;
      }
      if (imported) {
        setState(imported);
        setDataMsg("Imported — saved on this device");
      } else {
        setDataMsg("Could not import: not a valid Plan60 file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const accent = state.accentColor || DEFAULT_ACCENT;

  useEffect(() => {
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.type = "image/svg+xml";
    link.href = buildFaviconDataUrl(accent);
  }, [accent]);

  function onPickMonth(y, m) {
    setView({ year: y, month: m });
  }

  return (
    <main
      className="flex h-screen w-full overflow-hidden bg-white transition-colors dark:bg-zinc-950"
      style={{ "--accent": accent }}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={
          "fixed inset-y-0 left-0 z-40 w-80 shrink-0 overflow-hidden border-r border-zinc-100 bg-white transition-transform duration-200 dark:border-zinc-800 dark:bg-zinc-950 md:static md:z-auto md:transition-all" +
          (sidebarOpen
            ? " translate-x-0 md:w-80"
            : " -translate-x-full md:w-0 md:translate-x-0")
        }
      >
        <div className="flex h-full w-80 flex-col overflow-y-auto px-4 py-4">
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Plan60
              </h2>
              <div className="flex items-center gap-1.5">
                {!state.darkModeAuto && (
                  <button
                    type="button"
                    onClick={enableAutoDarkMode}
                    title="Switch theme automatically by time of day"
                    aria-label="Enable automatic theme"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 cursor-pointer dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <ClockIcon />
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  title={
                    state.darkModeAuto
                      ? "Auto (time-based) — click to set manually"
                      : state.darkMode
                        ? "Switch to light mode"
                        : "Switch to dark mode"
                  }
                  aria-label="Toggle dark mode"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 cursor-pointer dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {state.darkMode ? <SunIcon /> : <MoonIcon />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5 rounded-lg border border-zinc-100 p-2.5 dark:border-zinc-800">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    Target
                  </div>
                  <div className="text-base font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                    {target}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    Planned
                  </div>
                  <div className="text-base font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                    {used}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    Remaining
                  </div>
                  <div
                    className="text-base font-semibold tabular-nums"
                    style={{
                      color: remaining === 0 ? "var(--accent)" : undefined,
                    }}
                  >
                    {remaining}
                  </div>
                </div>
              </div>

              <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${target > 0 ? Math.min(100, Math.round((used / target) * 100)) : 0}%`,
                    backgroundColor: "var(--accent)",
                  }}
                />
              </div>

              {longest.length > 0 && (
                <div className="flex items-center justify-between border-t border-zinc-100 pt-1.5 text-[11px] dark:border-zinc-800">
                  <span className="text-zinc-400 dark:text-zinc-500">
                    Longest WFH stretch
                  </span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-200">
                    {longest.length}d · {shortDate(longest.from)}–
                    {shortDate(longest.to)}
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="mt-4 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 cursor-pointer dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <SettingsIcon />
              Settings
            </button>
          </section>

          <fieldset
            disabled={state.locked}
            className={
              "mt-4 space-y-2 border-t border-zinc-100 pt-4 dark:border-zinc-800" +
              (state.locked ? " opacity-50" : "")
            }
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Mark a holiday
              </h2>
              <button
                type="button"
                onClick={clearMonth}
                className="text-[11px] text-zinc-400 hover:text-zinc-900 underline underline-offset-2 cursor-pointer dark:text-zinc-500 dark:hover:text-zinc-100 disabled:cursor-not-allowed"
              >
                Clear month
              </button>
            </div>
            <label className="flex flex-col gap-1 text-xs">
              Holiday name
              <input
                type="text"
                value={holidayName}
                onChange={(e) => setHolidayName(e.target.value)}
                placeholder="e.g. Diwali break"
                className="w-full rounded-lg border border-zinc-200 px-2.5 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {HOLIDAY_TYPES.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setHolidayName(t.label)}
                  title={`Mark as ${t.label}`}
                  className={
                    "flex items-center gap-1 rounded-full border px-2 py-1 text-xs cursor-pointer disabled:cursor-not-allowed" +
                    (holidayName.trim() === t.label
                      ? " border-transparent text-white"
                      : " border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800")
                  }
                  style={
                    holidayName.trim() === t.label
                      ? { backgroundColor: "var(--accent)" }
                      : undefined
                  }
                >
                  <span>{t.icon}</span>
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 border-t border-zinc-100 pt-4 text-[11px] font-medium text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
            Designed & Developed by{" "}
            <a
              className="hover:underline"
              style={{ color: "var(--accent)" }}
              target="_"
              href="https://mudassar-sindoli.vercel.app/"
            >
              aims
            </a>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-zinc-100 bg-white px-3 py-3 dark:border-zinc-800 dark:bg-zinc-950 sm:gap-3 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            aria-label="Toggle sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <MenuIcon />
          </button>
          <button
            type="button"
            onClick={() => setView(currentYm())}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 cursor-pointer dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Today
          </button>
          <span className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setView((vm) => addMonths(vm.year, vm.month, -1))}
              title="Previous month"
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-50 cursor-pointer dark:hover:bg-zinc-800"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setView((vm) => addMonths(vm.year, vm.month, 1))}
              title="Next month"
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-50 cursor-pointer dark:hover:bg-zinc-800"
            >
              ›
            </button>
          </span>
          <h2 className="text-xl font-normal text-zinc-900 dark:text-zinc-50">
            {monthTitle(year, month)}
          </h2>
          <MonthDatePicker year={year} month={month} onSelect={onPickMonth} />
          <button
            type="button"
            onClick={toggleLocked}
            title={
              state.locked
                ? "Unlock calendar editing"
                : "Lock calendar (prevent changes)"
            }
            aria-label="Toggle calendar lock"
            aria-pressed={state.locked}
            className={
              "ml-auto flex h-9 w-9 items-center justify-center rounded-lg cursor-pointer" +
              (state.locked
                ? " text-white"
                : " text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800")
            }
            style={state.locked ? { backgroundColor: "var(--accent)" } : undefined}
          >
            {state.locked ? <LockIcon /> : <UnlockIcon />}
          </button>
        </div>

        <div className="min-h-0 flex-1 p-3 sm:p-6">
          <Calendar
            cells={cells}
            wfoSet={wfoSet}
            manualHolidays={state.manualHolidays}
            draftName={holidayName.trim()}
            onDayClick={onDayClick}
            locked={state.locked}
          />
        </div>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={state}
        setStateRegion={setStateRegion}
        accent={accent}
        setAccentColor={setAccentColor}
        ACCENT_PRESETS={ACCENT_PRESETS}
        HOLIDAY_STATES={HOLIDAY_STATES}
        exportData={exportData}
        onImportFile={onImportFile}
        dataMsg={dataMsg}
      />
    </main>
  );
}
