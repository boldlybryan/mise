import { staffScheduledCount } from "./utils";

export const LABOR_TARGET_PERCENT = 32;
export const INDUSTRY_AVG_LABOR_PERCENT = 30;
export const MIN_STAFF_PER_DAY = 4;

export function getUnderstaffedDays(shifts, days, minStaff = MIN_STAFF_PER_DAY) {
  return days.filter((day) => staffScheduledCount(shifts, day) < minStaff);
}

export function ordersByHour(orders) {
  const buckets = {};
  for (let h = 11; h <= 21; h++) {
    buckets[h] = 0;
  }
  orders.forEach((order) => {
    const hour = parseInt(order.createdAt.split(":")[0], 10);
    if (hour in buckets) {
      buckets[hour]++;
    }
  });
  return Object.entries(buckets).map(([hour, count]) => ({
    hour: parseInt(hour, 10),
    label: formatHourLabel(parseInt(hour, 10)),
    count,
  }));
}

function formatHourLabel(hour) {
  const period = hour >= 12 ? "pm" : "am";
  const h12 = hour % 12 || 12;
  return `${h12}${period}`;
}

export function averageCheck(orders, statuses) {
  const filtered = orders.filter((o) => statuses.includes(o.status));
  if (filtered.length === 0) return 0;
  return filtered.reduce((sum, o) => sum + o.subtotal, 0) / filtered.length;
}

export function uniqueTableCount(orders, statuses) {
  return new Set(
    orders.filter((o) => statuses.includes(o.status)).map((o) => o.tableNumber)
  ).size;
}

export function unavailableItemsInOpenOrders(orders, menuItems) {
  const openOrders = orders.filter((o) => o.status === "open");
  const unavailableIds = new Set(
    menuItems.filter((m) => !m.available).map((m) => m.id)
  );
  const found = new Map();

  openOrders.forEach((order) => {
    order.items.forEach((item) => {
      if (unavailableIds.has(item.menuItemId)) {
        const menuItem = menuItems.find((m) => m.id === item.menuItemId);
        if (menuItem) {
          found.set(menuItem.id, {
            ...menuItem,
            orderCount: (found.get(menuItem.id)?.orderCount ?? 0) + 1,
          });
        }
      }
    });
  });

  return Array.from(found.values());
}

export function dailyLaborTarget(projectedWeeklyRevenue, targetPercent = LABOR_TARGET_PERCENT) {
  return (projectedWeeklyRevenue * (targetPercent / 100)) / 7;
}
