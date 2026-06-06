"use client";

import { useMemo } from "react";
import { formatQuantity } from "@/lib/inventory";
import { useMise, type SupplierOrder } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import {
  btnPrimary,
  btnSecondary,
  cardClass,
  pageTitleClass,
  sectionTitleClass,
} from "@/components/ui";
import { SupplierOrderBadge } from "./shared";

export default function InventorySupplierOrdersView() {
  const { inventory, supplierOrders, receiveSupplierOrder, cancelSupplierOrder } =
    useMise();
  const { showToast } = useToast();

  const recentSupplierOrders = useMemo(
    () =>
      [...supplierOrders]
        .sort((a, b) => {
          if (a.status === "pending" && b.status !== "pending") return -1;
          if (b.status === "pending" && a.status !== "pending") return 1;
          return b.createdAt.localeCompare(a.createdAt);
        })
        .slice(0, 12),
    [supplierOrders]
  );

  const handleReceive = (order: SupplierOrder) => {
    receiveSupplierOrder(order.id);
    showToast(`Delivery from ${order.supplier} received`);
  };

  const handleCancelOrder = (order: SupplierOrder) => {
    cancelSupplierOrder(order.id);
    showToast(`Order to ${order.supplier} cancelled`);
  };

  return (
    <>
      <div className="mb-6">
        <h1 className={pageTitleClass}>Supplier orders</h1>
        <p className="mt-1 text-sm text-gray-600">
          Sent to suppliers — not guest checks
        </p>
      </div>

      {recentSupplierOrders.length === 0 ? (
        <div className={`${cardClass} text-center text-gray-500`}>
          No supplier orders yet.
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto p-0`}>
          <div className="border-b border-gray-200 px-4 py-3">
            <h2 className={sectionTitleClass}>Submitted orders</h2>
          </div>
          <ul className="divide-y divide-gray-200">
            {recentSupplierOrders.map((order) => (
              <li key={order.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-gray-900">
                      {order.supplier}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {order.createdAt} · {order.items.length} item
                      {order.items.length > 1 ? "s" : ""}
                    </div>
                  </div>
                  <SupplierOrderBadge status={order.status} />
                </div>
                <ul className="mt-2 space-y-0.5 text-sm text-gray-600">
                  {order.items.map((line) => {
                    const item = inventory.find(
                      (i) => i.id === line.inventoryItemId
                    );
                    return (
                      <li key={line.inventoryItemId}>
                        {formatQuantity(line.quantity)} {item?.unit ?? ""}{" "}
                        {item?.name ?? "Unknown"}
                      </li>
                    );
                  })}
                </ul>
                {order.status === "pending" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleReceive(order)}
                      className={`${btnPrimary} py-1 text-xs`}
                    >
                      Mark received
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order)}
                      className={`${btnSecondary} py-1 text-xs`}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
