"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  calculateOrderUsage,
  formatQuantity,
} from "@/lib/inventory";
import { ordersForDate } from "@/lib/orders";
import { formatCurrency } from "@/lib/utils";
import { useMise } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/orders/StatusBadge";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardClass,
  pageTitleClass,
  sectionTitleClass,
  selectClass,
} from "@/components/ui";

export default function OrderDetailView() {
  const params = useParams();
  const orderId = params.id as string;

  const {
    orders,
    menuItems,
    inventory,
    menuRecipes,
    weekInfo,
    addCheckItem,
    removeCheckItem,
    closeOrder,
    voidOrder,
    refundOrder,
  } = useMise();
  const { showToast } = useToast();

  const order = useMemo(() => {
    return ordersForDate(orders, weekInfo.todayISO).find((o) => o.id === orderId);
  }, [orders, weekInfo.todayISO, orderId]);

  const [confirmAction, setConfirmAction] = useState<"void" | "refund" | null>(
    null
  );
  const [addItemId, setAddItemId] = useState("");

  const availableMenu = menuItems.filter((m) => m.available);

  const getMenuItem = (menuItemId: string) =>
    menuItems.find((m) => m.id === menuItemId);

  const handleAddItem = () => {
    if (!order || !addItemId) return;
    addCheckItem(order.id, addItemId, 1);
    setAddItemId("");
    showToast("Item added to check");
  };

  const handleVoid = () => {
    if (!order) return;
    voidOrder(order.id);
    setConfirmAction(null);
    showToast("Check voided");
  };

  const handleRefund = () => {
    if (!order) return;
    refundOrder(order.id);
    setConfirmAction(null);
    showToast("Check refunded");
  };

  const handleClose = (id: string) => {
    closeOrder(id);
    showToast("Check closed");
  };

  if (!order) {
    return (
      <div className={`${cardClass} text-center`}>
        <h1 className={pageTitleClass}>Check not found</h1>
        <p className="mt-2 text-sm text-gray-600">
          This check may have been removed or is from another day.
        </p>
        <Link href="/orders" className={`${btnSecondary} mt-4 inline-block`}>
          Back to floor
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <Link
          href="/orders"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          ← Back to floor
        </Link>
      </div>

      <div className={cardClass}>
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h1 className={pageTitleClass}>Table {order.tableNumber}</h1>
            <p className="mt-1 text-sm text-gray-500">{order.createdAt}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <h2 className={`${sectionTitleClass} mb-3`}>Items</h2>
        <ul className="mb-4 divide-y divide-gray-100">
          {order.items.length === 0 ? (
            <li className="py-3 text-sm text-gray-500">No items yet</li>
          ) : (
            order.items.map((item) => {
              const menuItem = getMenuItem(item.menuItemId);
              const unavailable = menuItem && !menuItem.available;
              return (
                <li
                  key={item.menuItemId}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="text-gray-900">
                    {item.quantity}x {menuItem?.name ?? "Unknown item"}
                    {unavailable && (
                      <span className="ml-2 text-xs text-amber-600">
                        (86&apos;d)
                      </span>
                    )}
                  </span>
                  <div className="flex items-center gap-2">
                    {menuItem && (
                      <span className="text-gray-600">
                        {formatCurrency(menuItem.price * item.quantity)}
                      </span>
                    )}
                    {order.status === "open" && (
                      <button
                        type="button"
                        onClick={() =>
                          removeCheckItem(order.id, item.menuItemId)
                        }
                        className="text-xs text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </li>
              );
            })
          )}
        </ul>

        {order.status === "open" && (
          <div className="mb-6 flex gap-2">
            <select
              value={addItemId}
              onChange={(e) => setAddItemId(e.target.value)}
              className={`${selectClass} mt-0 flex-1`}
            >
              <option value="">Add menu item...</option>
              {availableMenu.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {formatCurrency(m.price)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddItem}
              disabled={!addItemId}
              className={`${btnSecondary} disabled:opacity-50`}
            >
              Add
            </button>
          </div>
        )}

        <div className="mb-6 flex items-center justify-between border-t border-gray-200 pt-4">
          <span className="font-medium text-gray-900">Subtotal</span>
          <span className="text-lg font-semibold text-gray-900">
            {formatCurrency(order.subtotal)}
          </span>
        </div>

        {order.status === "open" && order.items.length > 0 && (
          <div className="mb-6 rounded-md bg-gray-50 px-4 py-3 text-sm">
            <div className="font-medium text-gray-700">
              Inventory impact on close
            </div>
            <ul className="mt-2 space-y-1 text-gray-600">
              {Array.from(
                calculateOrderUsage(order, menuRecipes).entries()
              ).map(([invId, qty]) => {
                const inv = inventory.find((i) => i.id === invId);
                if (!inv) return null;
                return (
                  <li key={invId}>
                    −{formatQuantity(qty)} {inv.unit} {inv.name}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {order.status === "open" && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleClose(order.id)}
              disabled={order.items.length === 0}
              className={`${btnPrimary} disabled:opacity-50`}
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

        {order.status === "closed" && (
          <button
            type="button"
            onClick={() => setConfirmAction("refund")}
            className={btnSecondary}
          >
            Refund
          </button>
        )}

        {(order.status === "voided" || order.status === "refunded") && (
          <p className="rounded-md bg-gray-50 px-4 py-3 text-sm text-gray-600">
            This check is {order.status} and cannot be modified.
          </p>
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
          Are you sure you want to refund this check? Inventory will be restored.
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
    </>
  );
}
