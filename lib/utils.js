export function parseTime(timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

export function shiftHours(start, end) {
  const diff = parseTime(end) - parseTime(start);
  return diff / 60;
}

export function formatTimeShort(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  const period = h >= 12 ? "pm" : "am";
  const hour12 = h % 12 || 12;
  return m === 0 ? `${hour12}${period}` : `${hour12}:${String(m).padStart(2, "0")}${period}`;
}

export function formatShiftRange(start, end) {
  return `${formatTimeShort(start)}–${formatTimeShort(end)}`;
}

export function getShiftsForCell(shifts, staffId, day) {
  return shifts.filter((s) => s.staffId === staffId && s.day === day);
}

export function weeklyHoursByStaff(shifts, staffId) {
  return shifts
    .filter((s) => s.staffId === staffId)
    .reduce((total, s) => total + shiftHours(s.startTime, s.endTime), 0);
}

export function weeklyCostByStaff(shifts, staffId, hourlyRate) {
  return weeklyHoursByStaff(shifts, staffId) * hourlyRate;
}

export function dailyLaborCost(shifts, staffList, day) {
  return staffList.reduce((total, member) => {
    const dayShifts = shifts.filter(
      (s) => s.staffId === member.id && s.day === day
    );
    const hours = dayShifts.reduce(
      (sum, s) => sum + shiftHours(s.startTime, s.endTime),
      0
    );
    return total + hours * member.hourlyRate;
  }, 0);
}

export function generateId(prefix) {
  return `${prefix}-${Date.now()}`;
}

export function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

export function weeklyLaborCost(shifts, staffList) {
  const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  return days.reduce(
    (sum, day) => sum + dailyLaborCost(shifts, staffList, day),
    0
  );
}

export function staffScheduledCount(shifts, day) {
  return new Set(
    shifts.filter((s) => s.day === day).map((s) => s.staffId)
  ).size;
}

export function revenueByStatus(orders, statuses) {
  return orders
    .filter((o) => statuses.includes(o.status))
    .reduce((sum, o) => sum + o.subtotal, 0);
}

export function countOrdersByStatus(orders, status) {
  return orders.filter((o) => o.status === status).length;
}

export function laborPercent(laborCost, revenue) {
  if (revenue === 0) return 0;
  return (laborCost / revenue) * 100;
}

export function getDaysWithoutRole(shifts, staffList, role, days) {
  const roleStaffIds = staffList
    .filter((s) => s.role === role)
    .map((s) => s.id);
  return days.filter((day) => {
    const scheduled = shifts
      .filter((s) => s.day === day)
      .map((s) => s.staffId);
    return !roleStaffIds.some((id) => scheduled.includes(id));
  });
}
