"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { INVENTORY_UNITS } from "@/lib/data";
import {
  formatQuantity,
  getInventoryStatus,
  getLowStockItems,
  getMenuItemsForInventory,
  getPendingSupplierOrders,
  projectedUsageFromOpenOrders,
} from "@/lib/inventory";
import {
  useMise,
  type InventoryItem,
  type MenuItem,
  type SupplierOrder,
  type SupplierOrderLineInput,
} from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import {
  btnGhost,
  btnPrimary,
  btnSecondary,
  cardClass,
  inputClass,
  pageContainerClass,
  pageTitleClass,
  searchInputClass,
  sectionTitleClass,
  selectClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

const statusStyles = {
  ok: "bg-green-100 text-green-800",
  low: "bg-amber-100 text-amber-800",
  out: "bg-red-100 text-red-800",
};

const poStatusStyles = {
  pending: "bg-blue-100 text-blue-800",
  received: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-600",
};

function StatusBadge({ status }: { status: "ok" | "low" | "out" }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status === "ok" ? "in stock" : status}
    </span>
  );
}

function SupplierOrderBadge({ status }: { status: SupplierOrder["status"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${poStatusStyles[status]}`}
    >
      {status}
    </span>
  );
}

type AddFormState = {
  name: string;
  unit: string;
  quantityOnHand: string;
  reorderPoint: string;
  reorderQuantity: string;
  supplier: string;
};

const emptyAddForm = (): AddFormState => ({
  name: "",
  unit: "lb",
  quantityOnHand: "0",
  reorderPoint: "5",
  reorderQuantity: "10",
  supplier: "",
});

export default function InventoryPage() {
  const {
    inventory,
    menuItems,
    menuRecipes,
    orders,
    supplierOrders,
    submitSupplierOrderDraft,
    receiveSupplierOrder,
    cancelSupplierOrder,
    addInventoryItem,
  } = useMise();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<AddFormState>(emptyAddForm());
  const [draft, setDraft] = useState<SupplierOrderLineInput[]>([]);

  const projected = projectedUsageFromOpenOrders(orders, menuRecipes);
  const lowStock = getLowStockItems(inventory);
  const pendingSupplierOrders = getPendingSupplierOrders(supplierOrders);
  const draftIds = useMemo(
    () => new Set(draft.map((line) => line.inventoryItemId)),
    [draft]
  );

  const draftBySupplier = useMemo(() => {
    const groups = new Map<
      string,
      Array<SupplierOrderLineInput & { item: InventoryItem }>
    >();
    draft.forEach((line) => {
      const item = inventory.find((i) => i.id === line.inventoryItemId);
      if (!item) return;
      const existing = groups.get(item.supplier) ?? [];
      existing.push({ ...line, item });
      groups.set(item.supplier, existing);
    });
    return groups;
  }, [draft, inventory]);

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

  const filtered = useMemo(() => {
    return inventory.filter((item) => {
      const status = getInventoryStatus(item);
      const matchesSearch =
        search === "" ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.supplier.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [inventory, search, statusFilter]);

  const addToDraft = (item: InventoryItem) => {
    setDraft((prev) => {
      const existing = prev.find((line) => line.inventoryItemId === item.id);
      if (existing) return prev;
      return [
        ...prev,
        { inventoryItemId: item.id, quantity: item.reorderQuantity },
      ];
    });
    showToast(`${item.name} added to order form`);
  };

  const addAllLowStockToDraft = () => {
    setDraft((prev) => {
      const next = [...prev];
      lowStock.forEach((item: InventoryItem) => {
        if (next.some((line) => line.inventoryItemId === item.id)) return;
        next.push({
          inventoryItemId: item.id,
          quantity: item.reorderQuantity,
        });
      });
      return next;
    });
    showToast(`${lowStock.length} items added to order form`);
  };

  const updateDraftQuantity = (inventoryItemId: string, quantity: number) => {
    setDraft((prev) =>
      prev.map((line) =>
        line.inventoryItemId === inventoryItemId
          ? { ...line, quantity: Math.max(0, quantity) }
          : line
      )
    );
  };

  const removeFromDraft = (inventoryItemId: string) => {
    setDraft((prev) =>
      prev.filter((line) => line.inventoryItemId !== inventoryItemId)
    );
  };

  const handleSubmitDraft = () => {
    const validLines = draft.filter((line) => line.quantity > 0);
    if (validLines.length === 0) return;
    submitSupplierOrderDraft(validLines);
    const supplierCount = draftBySupplier.size;
    setDraft([]);
    showToast(
      `Submitted ${supplierCount} supplier order${supplierCount > 1 ? "s" : ""}`
    );
  };

  const handleReceive = (order: SupplierOrder) => {
    receiveSupplierOrder(order.id);
    showToast(`Delivery from ${order.supplier} received`);
  };

  const handleCancelOrder = (order: SupplierOrder) => {
    cancelSupplierOrder(order.id);
    showToast(`Order to ${order.supplier} cancelled`);
  };

  const closeAddModal = () => {
    setShowAdd(false);
    setAddForm(emptyAddForm());
  };

  const handleAddItem = () => {
    const name = addForm.name.trim();
    if (!name) return;
    addInventoryItem({
      name,
      unit: addForm.unit,
      quantityOnHand: parseFloat(addForm.quantityOnHand) || 0,
      reorderPoint: parseFloat(addForm.reorderPoint) || 0,
      reorderQuantity: parseFloat(addForm.reorderQuantity) || 0,
      supplier: addForm.supplier.trim() || "—",
    });
    closeAddModal();
    showToast(`${name} added to inventory`);
  };

  const orderForm = (
    <div className={cardClass}>
      <h2 className={sectionTitleClass}>Supplier order form</h2>
      <p className="mt-1 text-sm text-gray-500">
        Add items below, review quantities, then submit — one order per supplier
      </p>

      {draft.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
          No items yet. Add low-stock ingredients from the table, or{" "}
          {lowStock.length > 0 && (
            <button
              type="button"
              onClick={addAllLowStockToDraft}
              className="font-medium text-blue-600 hover:text-blue-800"
            >
              add all low stock
            </button>
          )}
          {lowStock.length === 0 && "check back when stock runs low."}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {Array.from(draftBySupplier.entries()).map(([supplier, lines]) => (
            <div
              key={supplier}
              className="rounded-lg border border-gray-200 bg-gray-50 p-3"
            >
              <div className="mb-2 text-sm font-medium text-gray-900">
                {supplier}
              </div>
              <ul className="space-y-2">
                {lines.map((line) => (
                  <li
                    key={line.inventoryItemId}
                    className="flex flex-wrap items-center gap-2 text-sm"
                  >
                    <span className="min-w-[120px] flex-1 font-medium text-gray-800">
                      {line.item.name}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.quantity}
                      onChange={(e) =>
                        updateDraftQuantity(
                          line.inventoryItemId,
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className={`${inputClass} mt-0 w-20 py-1`}
                    />
                    <span className="text-gray-500">{line.item.unit}</span>
                    <button
                      type="button"
                      onClick={() => removeFromDraft(line.inventoryItemId)}
                      className={btnGhost}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={handleSubmitDraft}
              disabled={draft.every((line) => line.quantity <= 0)}
              className={`${btnPrimary} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              Submit {draftBySupplier.size} supplier order
              {draftBySupplier.size > 1 ? "s" : ""}
            </button>
            <button
              type="button"
              onClick={() => setDraft([])}
              className={btnSecondary}
            >
              Clear form
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className={pageContainerClass}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Inventory</h1>
          <p className="mt-1 text-sm text-gray-600">
            Stock levels and supplier orders — closing guest checks deducts
            inventory
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {lowStock.length > 0 && (
            <button
              type="button"
              onClick={addAllLowStockToDraft}
              className={btnSecondary}
            >
              Add all low stock to form ({lowStock.length})
            </button>
          )}
          <button type="button" onClick={() => setShowAdd(true)} className={btnPrimary}>
            Add ingredient
          </button>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">Total items</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {inventory.length}
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">Low stock</div>
          <div className="mt-2 text-2xl font-semibold text-amber-600">
            {inventory.filter((i) => getInventoryStatus(i) === "low").length}
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">Out of stock</div>
          <div className="mt-2 text-2xl font-semibold text-red-600">
            {inventory.filter((i) => getInventoryStatus(i) === "out").length}
          </div>
        </div>
        <div className={cardClass}>
          <div className="text-sm font-medium text-gray-500">
            Pending supplier orders
          </div>
          <div className="mt-2 text-2xl font-semibold text-blue-600">
            {pendingSupplierOrders.length}
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">{orderForm}</div>
        {recentSupplierOrders.length > 0 && (
          <div className={`${cardClass} overflow-x-auto p-0 lg:col-span-1`}>
            <div className="border-b border-gray-200 px-4 py-3">
              <h2 className={sectionTitleClass}>Submitted orders</h2>
              <p className="mt-1 text-xs text-gray-500">
                Sent to suppliers — not guest checks
              </p>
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
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search inventory..."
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
          <option value="ok">In stock</option>
          <option value="low">Low</option>
          <option value="out">Out</option>
        </select>
      </div>

      <div className={`${cardClass} overflow-x-auto p-0`}>
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No inventory items match your filters.
          </div>
        ) : (
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={`${tableHeadClass} px-4 py-3`}>Item</th>
                <th className={`${tableHeadClass} px-4 py-3`}>On hand</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Reorder at</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Status</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Menu items</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Open checks</th>
                <th className={`${tableHeadClass} px-4 py-3`}></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((item) => {
                const status = getInventoryStatus(item);
                const linkedMenu = getMenuItemsForInventory(
                  item.id,
                  menuRecipes,
                  menuItems
                );
                const pending = projected.get(item.id) || 0;
                const inDraft = draftIds.has(item.id);
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className={tableCellClass}>
                      <div className="font-medium text-gray-900">
                        {item.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {item.supplier}
                      </div>
                    </td>
                    <td className={tableCellClass}>
                      {formatQuantity(item.quantityOnHand)} {item.unit}
                    </td>
                    <td className={`${tableCellClass} text-gray-600`}>
                      {item.reorderPoint} {item.unit}
                    </td>
                    <td className={tableCellClass}>
                      <StatusBadge status={status} />
                    </td>
                    <td className={tableCellClass}>
                      {linkedMenu.length === 0 ? (
                        <span className="text-gray-400">—</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {linkedMenu.map((menu: MenuItem) => (
                            <Link
                              key={menu.id}
                              href="/menu"
                              className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700 hover:bg-gray-200"
                            >
                              {menu.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className={`${tableCellClass} text-gray-600`}>
                      {pending > 0
                        ? `−${formatQuantity(pending)} ${item.unit}`
                        : "—"}
                    </td>
                    <td className={tableCellClass}>
                      {inDraft ? (
                        <span className="text-sm text-blue-600">In form</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToDraft(item)}
                          className={btnSecondary}
                        >
                          Add to order
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {lowStock.length > 0 && (
        <div className={`${cardClass} mt-6`}>
          <h2 className={`${sectionTitleClass} mb-3`}>Needs attention</h2>
          <ul className="space-y-2 text-sm">
            {lowStock.map((item: InventoryItem) => {
              const linkedMenu = getMenuItemsForInventory(
                item.id,
                menuRecipes,
                menuItems
              );
              const inDraft = draftIds.has(item.id);
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 px-3 py-2"
                >
                  <span>
                    <span className="font-medium">{item.name}</span>
                    <span className="ml-2 text-gray-500">
                      {formatQuantity(item.quantityOnHand)} {item.unit} remaining
                    </span>
                    {linkedMenu.length > 0 && (
                      <span className="ml-2 text-gray-400">
                        · affects {linkedMenu.map((m: MenuItem) => m.name).join(", ")}
                      </span>
                    )}
                  </span>
                  {inDraft ? (
                    <span className="text-sm text-blue-600">In form</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToDraft(item)}
                      className={btnSecondary}
                    >
                      Add to order
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Modal open={showAdd} onClose={closeAddModal} title="Add ingredient">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              className={inputClass}
              placeholder="e.g. Fresh basil"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Unit</label>
              <select
                value={addForm.unit}
                onChange={(e) => setAddForm({ ...addForm, unit: e.target.value })}
                className={selectClass}
              >
                {INVENTORY_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">On hand</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={addForm.quantityOnHand}
                onChange={(e) =>
                  setAddForm({ ...addForm, quantityOnHand: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Reorder at
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={addForm.reorderPoint}
                onChange={(e) =>
                  setAddForm({ ...addForm, reorderPoint: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Reorder quantity
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={addForm.reorderQuantity}
                onChange={(e) =>
                  setAddForm({ ...addForm, reorderQuantity: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Supplier</label>
            <input
              value={addForm.supplier}
              onChange={(e) =>
                setAddForm({ ...addForm, supplier: e.target.value })
              }
              className={inputClass}
              placeholder="Optional"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddItem}
          disabled={!addForm.name.trim()}
          className={`${btnPrimary} mt-6 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          Add
        </button>
      </Modal>
    </div>
  );
}
