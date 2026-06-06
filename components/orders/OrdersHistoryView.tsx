"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ordersForDate } from "@/lib/orders";
import { formatCurrency } from "@/lib/utils";
import { downloadCsv } from "@/lib/export";
import { useMise, type Order } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import StatusBadge from "@/components/orders/StatusBadge";
import {
  btnSecondary,
  cardClass,
  pageTitleClass,
  searchInputClass,
  selectClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

const historyStatuses: Order["status"][] = ["closed", "voided", "refunded"];

export default function OrdersHistoryView() {
  const { orders, weekInfo } = useMise();
  const { showToast } = useToast();

  const historyOrders = useMemo(() => {
    return ordersForDate(orders, weekInfo.todayISO).filter((o: Order) =>
      historyStatuses.includes(o.status)
    );
  }, [orders, weekInfo.todayISO]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredOrders = useMemo(() => {
    return historyOrders.filter((order) => {
      const matchesSearch =
        search === "" ||
        String(order.tableNumber).includes(search) ||
        order.createdAt.includes(search);
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [historyOrders, search, statusFilter]);

  const handleExport = () => {
    const headers = ["Table", "Items", "Subtotal", "Status", "Time"];
    const rows = historyOrders.map((o) => [
      o.tableNumber,
      o.items.length,
      o.subtotal.toFixed(2),
      o.status,
      o.createdAt,
    ]);
    downloadCsv("checks-history-today.csv", headers, rows);
    showToast("History exported");
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Check history</h1>
          <p className="mt-1 text-sm text-gray-600">
            Closed, voided, and refunded checks from today
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {historyOrders.length} check{historyOrders.length === 1 ? "" : "s"}
          </p>
        </div>
        <button type="button" onClick={handleExport} className={btnSecondary}>
          Export CSV
        </button>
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
          <option value="closed">Closed</option>
          <option value="voided">Voided</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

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
                <tr key={order.id} className="transition-colors hover:bg-gray-50">
                  <td className={tableCellClass}>
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      Table {order.tableNumber}
                    </Link>
                  </td>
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
    </>
  );
}
