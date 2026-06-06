"use client";

import { useMemo } from "react";
import Link from "next/link";
import { getLowStockItems } from "@/lib/inventory";
import {
  useMise,
  type InventoryItem,
  type SupplierOrderLineInput,
} from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import {
  btnGhost,
  btnPrimary,
  btnSecondary,
  cardClass,
  inputClass,
  pageTitleClass,
  sectionTitleClass,
} from "@/components/ui";

export default function InventoryReorderView() {
  const { inventory, supplierDraft, setSupplierDraft, submitSupplierOrderDraft } =
    useMise();
  const { showToast } = useToast();

  const draft = supplierDraft;
  const setDraft = setSupplierDraft;
  const lowStock = getLowStockItems(inventory);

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

  const addAllLowStockToDraft = () => {
    const next = [...draft];
    lowStock.forEach((item: InventoryItem) => {
      if (next.some((line) => line.inventoryItemId === item.id)) return;
      next.push({
        inventoryItemId: item.id,
        quantity: item.reorderQuantity,
      });
    });
    setDraft(next);
    showToast(`${lowStock.length} items added to order form`);
  };

  const updateDraftQuantity = (inventoryItemId: string, quantity: number) => {
    setDraft(
      draft.map((line) =>
        line.inventoryItemId === inventoryItemId
          ? { ...line, quantity: Math.max(0, quantity) }
          : line
      )
    );
  };

  const removeFromDraft = (inventoryItemId: string) => {
    setDraft(draft.filter((line) => line.inventoryItemId !== inventoryItemId));
  };

  const handleSubmitDraft = () => {
    const validLines = draft.filter((line) => line.quantity > 0);
    if (validLines.length === 0) return;
    submitSupplierOrderDraft(validLines);
    const supplierCount = draftBySupplier.size;
    showToast(
      `Submitted ${supplierCount} supplier order${supplierCount > 1 ? "s" : ""}`
    );
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Reorder</h1>
          <p className="mt-1 text-sm text-gray-600">
            Build supplier orders from low-stock items
          </p>
        </div>
        {lowStock.length > 0 && (
          <button
            type="button"
            onClick={addAllLowStockToDraft}
            className={btnSecondary}
          >
            Add all low stock ({lowStock.length})
          </button>
        )}
      </div>

      <div className={cardClass}>
        <h2 className={sectionTitleClass}>Supplier order form</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add items below, review quantities, then submit — one order per supplier
        </p>

        {draft.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
            No items yet.{" "}
            <Link
              href="/inventory"
              className="font-medium text-blue-600 hover:text-blue-800"
            >
              Add ingredients from stock
            </Link>
            {lowStock.length > 0 && (
              <>
                , or{" "}
                <button
                  type="button"
                  onClick={addAllLowStockToDraft}
                  className="font-medium text-blue-600 hover:text-blue-800"
                >
                  add all low stock
                </button>
              </>
            )}
            .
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
              <Link href="/inventory" className={btnSecondary}>
                Add more from stock
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
