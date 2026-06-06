"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
} from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import {
  btnPrimary,
  btnSecondary,
  cardClass,
  pageTitleClass,
  searchInputClass,
  sectionTitleClass,
  selectClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";
import { AddIngredientModal, StatusBadge } from "./shared";

export default function InventoryStockView() {
  const {
    inventory,
    menuItems,
    menuRecipes,
    orders,
    supplierOrders,
    supplierDraft,
    setSupplierDraft,
    adjustInventory,
  } = useMise();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);

  const draft = supplierDraft;
  const setDraft = setSupplierDraft;

  const projected = projectedUsageFromOpenOrders(orders, menuRecipes);
  const lowStock = getLowStockItems(inventory);
  const pendingSupplierOrders = getPendingSupplierOrders(supplierOrders);
  const draftIds = useMemo(
    () => new Set(draft.map((line) => line.inventoryItemId)),
    [draft]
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
    if (draft.some((line) => line.inventoryItemId === item.id)) {
      showToast(`${item.name} is already in the order form`);
      return false;
    }
    setDraft([
      ...draft,
      { inventoryItemId: item.id, quantity: item.reorderQuantity },
    ]);
    showToast(`${item.name} added to order form`);
    return true;
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Inventory</h1>
          <p className="mt-1 text-sm text-gray-600">
            Stock levels and supplier orders — closing guest checks deducts
            inventory
          </p>
        </div>
        <button type="button" onClick={() => setShowAdd(true)} className={btnPrimary}>
          Add ingredient
        </button>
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
                      <div className="mt-1 flex gap-1">
                        <button
                          type="button"
                          onClick={() => adjustInventory(item.id, -1)}
                          className="rounded border border-gray-200 px-1.5 text-xs text-gray-600 hover:bg-gray-50"
                          title="Adjust count"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustInventory(item.id, 1)}
                          className="rounded border border-gray-200 px-1.5 text-xs text-gray-600 hover:bg-gray-50"
                          title="Adjust count"
                        >
                          +
                        </button>
                      </div>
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
                              href="/menu/items"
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
                        <Link
                          href="/inventory/reorder"
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          In form
                        </Link>
                      ) : (
                        <Link
                          href="/inventory/reorder"
                          onClick={(e) => {
                            if (!addToDraft(item)) e.preventDefault();
                          }}
                          className={btnSecondary}
                        >
                          Add to order
                        </Link>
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
                    <Link
                      href="/inventory/reorder"
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      In form
                    </Link>
                  ) : (
                    <Link
                      href="/inventory/reorder"
                      onClick={(e) => {
                        if (!addToDraft(item)) e.preventDefault();
                      }}
                      className={btnSecondary}
                    >
                      Add to order
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <AddIngredientModal open={showAdd} onClose={() => setShowAdd(false)} />
    </>
  );
}
