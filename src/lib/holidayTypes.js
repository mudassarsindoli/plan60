/** Quick-pick custom holiday types, each mapped to a calendar badge icon. */
export const HOLIDAY_TYPES = [
  { label: "Personal", icon: "🧑" },
  { label: "Travel", icon: "🚐" },
  { label: "Sick", icon: "🤒" },
  { label: "Festival", icon: "🎉" },
  { label: "Family", icon: "👪" },
];

export const DEFAULT_HOLIDAY_ICON = "🌴";

/** Icon for a manually-marked holiday name, falling back to a coconut tree. */
export function getHolidayIcon(name) {
  const match = HOLIDAY_TYPES.find(
    (t) => t.label.toLowerCase() === name.trim().toLowerCase(),
  );
  return match ? match.icon : DEFAULT_HOLIDAY_ICON;
}
