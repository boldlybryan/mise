"use client";

import { useMemo, useState } from "react";
import {
  averageCheck,
  ordersByHour,
  uniqueTableCount,
} from "@/lib/analytics";
import {
  calculateOrderUsage,
  formatQuantity,
} from "@/lib/inventory";
import { formatCurrency } from "@/lib/utils";
import { downloadCsv } from "@/lib/export";
import { useMise, type Order } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardClass,
  pageContainerClass,
  pageTitleClass,
  searchInputClass,
  sectionTitleClass,
  selectClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

const statusStyles: Record<Order["status"], string> = {
  open: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
  voided: "bg-red-100 text-red-800",
  refunded: "bg-yellow-100 text-yellow-800",
};

function StatusBadge({ status }: { status: Order["status"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

export default function OrdersPage() {
  const { orders, menuItems, inventory, menuRecipes, closeOrder, voidOrder, refundOrder } = useMise();
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(
    orders[0]?.id ?? null
  );
  const [confirmAction, setConfirmAction] = useState<
    "void" | "refund" | null
  >(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        search === "" ||
        String(order.tableNumber).includes(search) ||
        order.createdAt.includes(search);
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const selected =
    filteredOrders.find((o) => o.id === selectedId) ??
    orders.find((o) => o.id === selectedId) ??
    null;

  const hourData = ordersByHour(orders);
  const maxHourCount = Math.max(...hourData.map((h) => h.count), 1);
  const avgCheck = averageCheck(orders, ["closed", "open"]);
  const activeTables = uniqueTableCount(orders, ["open"]);
  const totalOrders = orders.filter(
    (o) => o.status !== "voided" && o.status !== "refunded"
  ).length;

  const getMenuItem = (menuItemId: string) =>
    menuItems.find((m) => m.id === menuItemId);

  const handleVoid = () => {
    if (!selected) return;
    voidOrder(selected.id);
    setConfirmAction(null);
    showToast("Check voided");
  };

  const handleRefund = () => {
    if (!selected) return;
    refundOrder(selected.id);
    setConfirmAction(null);
    showToast("Check refunded");
  };

  const handleClose = (id: string) => {
    closeOrder(id);
    showToast("Check closed");
  };

  const handleExport = () => {
    const headers = ["Table", "Items", "Subtotal", "Status", "Time"];
    const rows = orders.map((o) => [
      o.tableNumber,
      o.items.length,
      o.subtotal.toFixed(2),
      o.status,
      o.createdAt,
    ]);
    downloadCsv("orders.csv", headers, rows);
    showToast("Checks exported");
  };

  return (
    <div className={pageContainerClass}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Guest checks</h1>
          <p className="mt-1 text-sm text-gray-600">
            Dine-in checks from the floor — not supplier inventory orders
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {totalOrders} checks today · {activeTables} active tables
          </p>
        </div>
        <button type="button" onClick={handleExport} className={btnSecondary}>
          Export CSV
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">Avg check</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {formatCurrency(avgCheck)}
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">Open checks</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {orders.filter((o) => o.status === "open").length}
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">
            Active tables
          </div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {activeTables}
          </div>
        </div>
      </div>

      <div className={`${cardClass} mb-6`}>
        <h2 className={`${sectionTitleClass} mb-4`}>Checks by hour</h2>
        <div className="flex items-end justify-between gap-2">
          {hourData.map(({ hour, label, count }) => (
            <div key={hour} className="flex flex-1 flex-col items-center">
              <div className="flex h-24 w-full items-end justify-center">
                <div
                  className="w-full max-w-[32px] rounded-t bg-blue-500"
                  style={{ height: `${(count / maxHourCount) * 100}%` }}
                />
              </div>
              <span className="mt-1 text-[10px] text-gray-500">{label}</span>
              {count > 0 && (
                <span className="text-[10px] font-medium text-gray-700">
                  {count}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search by table or time..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={searchInputClass}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${selectClass} mt-0 sm:w-40`}
        >
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="voided">Voided</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${cardClass} overflow-x-auto p-0`}>
          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No checks match your filters.
            </div>
          ) : (
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={`${tableHeadClass} px-4 py-3`}>Table</th>
                  <th className={`${tableHeadClass} px-4 py-3`}>Items</th>
                  <th className={`${tableHeadClass} px-4 py-3`}>Subtotal</th>
                  <th className={`${tableHeadClass} px-4 py-3`}>Status</th>
                  <th className={`${tableHeadClass} px-4 py-3`}>Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.map((order: Order) => (
                  <tr
                    key={order.id}
                    className={`cursor-pointer transition-colors hover:bg-gray-50 ${
                      selectedId === order.id ? "bg-blue-50" : ""
                    }`}
                    onClick={() => setSelectedId(order.id)}
                  >
                    <td className={tableCellClass}>{order.tableNumber}</td>
                    <td className={tableCellClass}>{order.items.length}</td>
                    <td className={tableCellClass}>
                      {formatCurrency(order.subtotal)}
                    </td>
                    <td className={tableCellClass}>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className={`${tableCellClass} text-gray-500`}>
                      {order.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {selected ? (
          <div className={cardClass}>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className={sectionTitleClass}>
                  Table {selected.tableNumber}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selected.createdAt}
                </p>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            <ul className="mb-6 divide-y divide-gray-100">
              {selected.items.map((item, i) => {
                const menuItem = getMenuItem(item.menuItemId);
                const unavailable = menuItem && !menuItem.available;
                return (
                  <li
                    key={i}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="text-gray-900">
                      {item.quantity}x {menuItem?.name ?? "Unknown item"}
                      {unavailable && (
                        <span className="ml-2 text-xs text-amber-600">
                          (unavailable)
                        </span>
                      )}
                    </span>
                    {menuItem && (
                      <span className="text-gray-600">
                        {formatCurrency(menuItem.price * item.quantity)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mb-6 flex items-center justify-between border-t border-gray-200 pt-4">
              <span className="font-medium text-gray-900">Subtotal</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(selected.subtotal)}
              </span>
            </div>

            {selected.status === "open" && (
              <div className="mb-6 rounded-md bg-gray-50 px-4 py-3 text-sm">
                <div className="font-medium text-gray-700">
                  Inventory impact on close
                </div>
                <ul className="mt-2 space-y-1 text-gray-600">
                  {Array.from(calculateOrderUsage(selected, menuRecipes).entries()).map(
                    ([invId, qty]) => {
                      const inv = inventory.find((i) => i.id === invId);
                      if (!inv) return null;
                      return (
                        <li key={invId}>
                          −{formatQuantity(qty)} {inv.unit} {inv.name}
                        </li>
                      );
                    }
                  )}
                </ul>
              </div>
            )}

            {selected.status === "open" && (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleClose(selected.id)}
                  className={btnPrimary}
                >
                  Close check
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction("void")}
                  className={btnDanger}
                >
                  Void check
                </button>
              </div>
            )}

            {selected.status === "closed" && (
              <button
                type="button"
                onClick={() => setConfirmAction("refund")}
                className={btnSecondary}
              >
                Refund
              </button>
            )}

            {(selected.status === "voided" ||
              selected.status === "refunded") && (
              <p className="rounded-md bg-gray-50 px-4 py-3 text-sm text-gray-600">
                This check is {selected.status} and cannot be modified.
              </p>
            )}
          </div>
        ) : (
          <div
            className={`${cardClass} flex items-center justify-center text-gray-500`}
          >
            {filteredOrders.length === 0
              ? "Adjust filters to find checks"
              : "Select a check to view details"}
          </div>
        )}
      </div>

      <Modal
        open={confirmAction === "void"}
        onClose={() => setConfirmAction(null)}
        title="Void check"
      >
        <p className="mb-4 text-sm text-gray-600">
          Are you sure you want to void this check? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={handleVoid} className={btnDanger}>
            Yes, void
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction(null)}
            className={btnSecondary}
          >
            Cancel
          </button>
        </div>
      </Modal>

      <Modal
        open={confirmAction === "refund"}
        onClose={() => setConfirmAction(null)}
        title="Refund check"
      >
        <p className="mb-4 text-sm text-gray-600">
          Are you sure you want to refund this check?
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={handleRefund} className={btnPrimary}>
            Yes, refund
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction(null)}
            className={btnSecondary}
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}
