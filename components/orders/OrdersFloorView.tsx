"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { uniqueTableCount } from "@/lib/analytics";
import { ordersForDate } from "@/lib/orders";
import { formatCurrency } from "@/lib/utils";
import { useMise, type Order } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/orders/StatusBadge";
import {
  btnPrimary,
  cardClass,
  inputClass,
  pageTitleClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

export default function OrdersFloorView() {
  const router = useRouter();
  const { orders, weekInfo, openCheck } = useMise();
  const { showToast } = useToast();

  const openOrders = useMemo(() => {
    return ordersForDate(orders, weekInfo.todayISO).filter(
      (o: Order) => o.status === "open"
    );
  }, [orders, weekInfo.todayISO]);

  const activeTables = uniqueTableCount(openOrders, ["open"]);

  const [showNewCheck, setShowNewCheck] = useState(false);
  const [newTable, setNewTable] = useState("");

  const handleNewCheck = () => {
    const table = parseInt(newTable, 10);
    if (!table || table < 1) return;
    const id = openCheck(table);
    setShowNewCheck(false);
    setNewTable("");
    showToast(`Check opened for table ${table}`);
    router.push(`/orders/${id}`);
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Guest checks</h1>
          <p className="mt-1 text-sm text-gray-600">
            Open checks on the floor — tap a table to manage the check
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {openOrders.length} open check{openOrders.length === 1 ? "" : "s"}{" "}
            · {activeTables} active table{activeTables === 1 ? "" : "s"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewCheck(true)}
          className={btnPrimary}
        >
          New check
        </button>
      </div>

      <div className={`${cardClass} overflow-x-auto p-0`}>
        {openOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No open checks — start one when guests are seated.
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
              {openOrders.map((order: Order) => (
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

      <Modal
        open={showNewCheck}
        onClose={() => setShowNewCheck(false)}
        title="New check"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Table number
          </label>
          <input
            type="number"
            min="1"
            value={newTable}
            onChange={(e) => setNewTable(e.target.value)}
            className={inputClass}
            placeholder="e.g. 4"
          />
        </div>
        <button
          type="button"
          onClick={handleNewCheck}
          disabled={!newTable}
          className={`${btnPrimary} mt-6 disabled:opacity-50`}
        >
          Open check
        </button>
      </Modal>
    </>
  );
}
