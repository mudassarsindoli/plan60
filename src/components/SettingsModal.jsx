import { useEffect } from "react";
import Select from "./Select.jsx";

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        d="M6 6l12 12M18 6L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SettingsModal({
  open,
  onClose,
  state,
  setStateRegion,
  accent,
  setAccentColor,
  ACCENT_PRESETS,
  HOLIDAY_STATES,
  exportData,
  onImportFile,
  dataMsg,
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close settings"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          <label className="flex flex-col gap-1.5 text-sm">
            Working state
            <Select
              value={state.state ?? ""}
              onChange={setStateRegion}
              options={HOLIDAY_STATES.map((s) => ({
                value: s.id,
                label: s.name,
              }))}
              placeholder="None (national holidays)"
            />
          </label>

          <div className="flex flex-col gap-1.5 text-sm">
            <span>Accent color</span>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setAccentColor(p.value)}
                  title={p.name}
                  aria-label={p.name}
                  className={
                    "h-7 w-7 rounded-full cursor-pointer" +
                    (accent.toLowerCase() === p.value.toLowerCase()
                      ? " ring-2 ring-offset-2 ring-zinc-900 ring-offset-white dark:ring-zinc-100 dark:ring-offset-zinc-900"
                      : " border border-zinc-200 dark:border-zinc-700")
                  }
                  style={{ backgroundColor: p.value }}
                />
              ))}
              <label
                className="flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-zinc-200 dark:border-zinc-700"
                title="Custom color"
              >
                <input
                  type="color"
                  value={accent}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-9 cursor-pointer appearance-none border-none bg-transparent p-0"
                />
              </label>
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
              Data
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportData}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50 cursor-pointer dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                Export JSON
              </button>
              <label className="cursor-pointer">
                <span className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
                  Import JSON
                </span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={onImportFile}
                />
              </label>
            </div>
            {dataMsg && (
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                {dataMsg}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
