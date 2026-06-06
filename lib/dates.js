const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function formatISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return formatISODate(new Date());
}

export function getDayKey(date = new Date()) {
  return DAY_KEYS[date.getDay()];
}

export function getWeekDateRange(weekOffset = 0) {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMon + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);

  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(formatISODate(d));
  }

  return { monday, dates, start: dates[0], end: dates[6] };
}

export function getWeekInfo(weekOffset = 0) {
  const { monday, dates } = getWeekDateRange(weekOffset);
  const today = new Date();
  return {
    label: `Week of ${monday.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`,
    today: getDayKey(today),
    todayLabel: today.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    }),
    todayISO: getTodayISO(),
    dates,
    weekOffset,
  };
}

export function formatTimeNow() {
  const now = new Date();
  return `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function isDateInWeek(isoDate, weekOffset = 0) {
  const { dates } = getWeekDateRange(weekOffset);
  return dates.includes(isoDate);
}
