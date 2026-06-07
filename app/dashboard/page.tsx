"use client";

import Link from "next/link";
import { DAY_LABELS, DAYS } from "@/lib/data";
import { unavailableItemsInOpenOrders } from "@/lib/analytics";
import {
  countOrdersByStatus,
  dailyLaborCost,
  formatCurrency,
  getDaysWithoutRole,
  laborPercent,
  revenueByStatus,
  staffScheduledCount,
  weeklyLaborCost,
} from "@/lib/utils";
import { ordersForDate, ordersForWeek } from "@/lib/orders";
import { useMise, type Order } from "@/context/MiseContext";
import {
  getLowStockItems,
  getPendingSupplierOrders,
} from "@/lib/inventory";
import { cardClass, pageContainerClass, sectionTitleClass } from "@/components/ui";

type Alert = {
  id: string;
  message: string;
  href: string;
  severity: "warning" | "info";
};

export default function DashboardPage() {
  const {
    staff,
    shifts,
    orders,
    menuItems,
    inventory,
    menuRecipes,
    supplierOrders,
    supplierDraft,
    weekInfo,
  } = useMise();

  const todayOrders = ordersForDate(orders, weekInfo.todayISO);
  const weekOrders = ordersForWeek(orders, weekInfo.dates);

  const closedRevenue = revenueByStatus(todayOrders, ["closed"]);
  const openRevenue = revenueByStatus(todayOrders, ["open"]);
  const openOrderCount = countOrdersByStatus(todayOrders, "open");
  const weeklyLabor = weeklyLaborCost(shifts, staff);
  const todayLabor = dailyLaborCost(shifts, staff, weekInfo.today);
  const weekRevenue = revenueByStatus(weekOrders, ["closed", "open"]);
  const laborPct = laborPercent(weeklyLabor, weekRevenue);
  const staffToday = staffScheduledCount(shifts, weekInfo.today);

  const managerGapDays = getDaysWithoutRole(shifts, staff, "Manager", DAYS);
  const conflictItems = unavailableItemsInOpenOrders(todayOrders, menuItems);
  const lowStock = getLowStockItems(inventory);
  const pendingSupplierOrders = getPendingSupplierOrders(supplierOrders);

  const alerts: Alert[] = [];

  if (laborPct > 32) {
    alerts.push({
      id: "labor-high",
      message: `Labor is ${laborPct.toFixed(0)}% of this week's revenue — above the 32% target`,
      href: "/team/labor",
      severity: "warning",
    });
  }

  if (openOrderCount >= 1) {
    alerts.push({
      id: "open-orders",
      message: `${openOrderCount} open check${openOrderCount > 1 ? "s" : ""} on the floor`,
      href: "/orders",
      severity: openOrderCount >= 4 ? "warning" : "info",
    });
  }

  if (conflictItems.length > 0) {
    alerts.push({
      id: "menu-conflicts",
      message: `${conflictItems[0].name} is 86'd but on ${conflictItems[0].orderCount} open check${conflictItems[0].orderCount > 1 ? "s" : ""}`,
      href: "/menu",
      severity: "warning",
    });
  }

  if (lowStock.length > 0) {
    alerts.push({
      id: "low-inventory",
      message: `${lowStock.length} item${lowStock.length > 1 ? "s" : ""} low or out of stock${supplierDraft.length > 0 ? ` · ${supplierDraft.length} in order form` : ""}`,
      href: "/inventory",
      severity: "warning",
    });
  }

  if (pendingSupplierOrders.length > 0) {
    alerts.push({
      id: "pending-supplier-orders",
      message: `${pendingSupplierOrders.length} supplier order${pendingSupplierOrders.length > 1 ? "s" : ""} awaiting delivery`,
      href: "/inventory/orders",
      severity: "info",
    });
  }

  managerGapDays.forEach((day: string) => {
    alerts.push({
      id: `no-manager-${day}`,
      message: `No manager scheduled on ${DAY_LABELS[day as keyof typeof DAY_LABELS]}`,
      href: "/team/schedule",
      severity: "info",
    });
  });

  const stats = [
    {
      label: "Today's revenue",
      value: formatCurrency(closedRevenue),
      sub: `${formatCurrency(openRevenue)} in open checks`,
    },
    {
      label: "Open checks",
      value: String(openOrderCount),
      sub: "On the floor today",
    },
    {
      label: "Weekly labor",
      value: formatCurrency(weeklyLabor),
      sub: `${formatCurrency(todayLabor)} today · ${laborPct.toFixed(0)}% of week revenue`,
    },
    {
      label: "Staff on today",
      value: String(staffToday),
      sub: weekInfo.todayLabel.split(",")[0],
    },
  ];

  const openChecks = todayOrders
    .filter((o: Order) => o.status === "open")
    .sort((a: Order, b: Order) => a.createdAt.localeCompare(b.createdAt));

  return (
    <div className={pageContainerClass}>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Overview for {weekInfo.todayLabel} at Bistro Moderne
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={cardClass}>
            <div className="text-sm font-medium text-gray-500">{stat.label}</div>
            <div className="mt-2 text-2xl font-semibold text-gray-900">
              {stat.value}
            </div>
            <div className="mt-1 text-xs text-gray-500">{stat.sub}</div>
          </div>
        ))}
      </div>

      {alerts.length > 0 && (
        <div className={`${cardClass} mb-8`}>
          <h2 className={`${sectionTitleClass} mb-4`}>Needs attention</h2>
          <ul className="space-y-3">
            {alerts.map((alert) => (
              <li key={alert.id}>
                <Link
                  href={alert.href}
                  className={`flex items-start gap-3 rounded-md border px-4 py-3 text-sm transition-colors hover:bg-gray-50 ${
                    alert.severity === "warning"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-blue-200 bg-blue-50 text-blue-900"
                  }`}
                >
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                    />
                  </svg>
                  {alert.message}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className={sectionTitleClass}>Open checks</h2>
            <Link
              href="/orders"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          {openChecks.length === 0 ? (
            <p className="text-sm text-gray-500">
              No open checks — you&apos;re caught up.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {openChecks.map((order: Order) => (
                <li key={order.id}>
                  <Link
                    href={`/orders/${order.id}`}
                    className="flex items-center justify-between py-3 text-sm hover:bg-gray-50"
                  >
                    <div>
                      <span className="font-medium text-gray-900">
                        Table {order.tableNumber}
                      </span>
                      <span className="ml-2 text-gray-500">
                        {order.items.length} items · {order.createdAt}
                      </span>
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(order.subtotal)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={cardClass}>
          <h2 className={`${sectionTitleClass} mb-4`}>Quick actions</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { href: "/orders", label: "Open new check", desc: "Start a guest check" },
              { href: "/team/schedule", label: "Edit schedule", desc: "Manage this week's shifts" },
              { href: "/team/labor", label: "Review labor", desc: "Check costs vs. target" },
              { href: "/menu", label: "Update menu", desc: "Toggle availability" },
              { href: "/menu/items", label: "Edit menu items", desc: "Prices, recipes, categories" },
              { href: "/inventory/reorder", label: "Check inventory", desc: "Supplier orders and stock" },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="rounded-md border border-gray-200 px-4 py-3 transition-colors hover:border-blue-200 hover:bg-blue-50"
              >
                <div className="text-sm font-medium text-gray-900">
                  {action.label}
                </div>
                <div className="mt-0.5 text-xs text-gray-500">{action.desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
