"use client";

import { useState } from "react";
import { INVENTORY_UNITS } from "@/lib/data";
import { useMise, type SupplierOrder } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import { btnPrimary, inputClass, selectClass } from "@/components/ui";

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

export function StatusBadge({ status }: { status: "ok" | "low" | "out" }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status === "ok" ? "in stock" : status}
    </span>
  );
}

export function SupplierOrderBadge({
  status,
}: {
  status: SupplierOrder["status"];
}) {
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

type AddIngredientModalProps = {
  open: boolean;
  onClose: () => void;
};

export function AddIngredientModal({ open, onClose }: AddIngredientModalProps) {
  const { addInventoryItem } = useMise();
  const { showToast } = useToast();
  const [addForm, setAddForm] = useState<AddFormState>(emptyAddForm());

  const closeModal = () => {
    onClose();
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
    closeModal();
    showToast(`${name} added to inventory`);
  };

  return (
    <Modal open={open} onClose={closeModal} title="Add ingredient">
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
  );
}
