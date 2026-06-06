"use client";

import { useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/data";
import { unavailableItemsInOpenOrders } from "@/lib/analytics";
import { formatCurrency } from "@/lib/utils";
import { downloadCsv } from "@/lib/export";
import { useMise, type MenuItem } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import {
  btnDanger,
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
} from "@/components/ui";

type FormState = {
  name: string;
  category: string;
  price: string;
  description: string;
  available: boolean;
};

const emptyForm = (): FormState => ({
  name: "",
  category: "Starters",
  price: "",
  description: "",
  available: true,
});

export default function MenuPage() {
  const {
    menuItems,
    orders,
    toggleAvailability,
    updateMenuItem,
    deleteMenuItem,
    addMenuItem,
  } = useMise();
  const { showToast } = useToast();
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const conflictItems = unavailableItemsInOpenOrders(orders, menuItems);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch =
        search === "" ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && item.available) ||
        (availabilityFilter === "unavailable" && !item.available);
      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [menuItems, search, categoryFilter, availabilityFilter]);

  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
      available: item.available,
    });
  };

  const openAdd = () => {
    setShowAdd(true);
    setForm(emptyForm());
  };

  const closeModal = () => {
    setEditItem(null);
    setShowAdd(false);
    setForm(emptyForm());
  };

  const handleSaveEdit = () => {
    if (!editItem) return;
    updateMenuItem(editItem.id, {
      name: form.name,
      category: form.category,
      price: parseFloat(form.price) || 0,
      description: form.description,
      available: form.available,
    });
    closeModal();
    showToast("Menu item updated");
  };

  const handleAdd = () => {
    addMenuItem({
      name: form.name,
      category: form.category,
      price: parseFloat(form.price) || 0,
      description: form.description,
      available: form.available,
    });
    closeModal();
    showToast("Menu item added");
  };

  const handleDelete = (id: string) => {
    deleteMenuItem(id);
    setConfirmDeleteId(null);
    showToast("Menu item deleted");
  };

  const handleToggle = (id: string, name: string, available: boolean) => {
    toggleAvailability(id);
    showToast(`${name} marked ${available ? "unavailable" : "available"}`);
  };

  const handleExport = () => {
    const headers = ["Name", "Category", "Price", "Available", "Description"];
    const rows = menuItems.map((item) => [
      item.name,
      item.category,
      item.price.toFixed(2),
      item.available ? "Yes" : "No",
      item.description,
    ]);
    downloadCsv("menu.csv", headers, rows);
    showToast("Menu exported");
  };

  const formFields = (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Name</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Category
        </label>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className={selectClass}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Price</label>
        <input
          type="number"
          step="0.01"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className={inputClass}
          rows={3}
        />
      </div>
    </div>
  );

  return (
    <div className={pageContainerClass}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className={pageTitleClass}>Menu</h1>
        <div className="flex gap-2">
          <button type="button" onClick={handleExport} className={btnSecondary}>
            Export CSV
          </button>
          <button type="button" onClick={openAdd} className={btnPrimary}>
            Add Item
          </button>
        </div>
      </div>

      {conflictItems.length > 0 && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="text-sm font-medium text-amber-900">
            Unavailable items on open orders
          </div>
          <ul className="mt-2 space-y-1 text-sm text-amber-800">
            {conflictItems.map((item) => (
              <li key={item.id}>
                {item.name} — on {item.orderCount} open check
                {item.orderCount > 1 ? "s" : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search menu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={searchInputClass}
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`${selectClass} mt-0 sm:w-40`}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className={`${selectClass} mt-0 sm:w-40`}
        >
          <option value="all">All items</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>

      {filteredItems.length === 0 ? (
        <div className={`${cardClass} text-center`}>
          <p className="text-gray-500">No menu items match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("all");
              setAvailabilityFilter("all");
            }}
            className={`${btnSecondary} mt-4`}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {CATEGORIES.map((category) => {
            const items = filteredItems.filter(
              (item) => item.category === category
            );
            if (items.length === 0) return null;
            return (
              <div key={category} className={cardClass}>
                <h2 className={`${sectionTitleClass} mb-4`}>{category}</h2>
                <div className="divide-y divide-gray-200">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-[200px] flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">
                            {item.name}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatCurrency(item.price)}
                          </span>
                          {!item.available && (
                            <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                              Unavailable
                            </span>
                          )}
                          {conflictItems.some((c) => c.id === item.id) && (
                            <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                              On open order
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-600">
                          {item.description}
                        </p>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={item.available}
                          onChange={() =>
                            handleToggle(item.id, item.name, item.available)
                          }
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        Available
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className={btnGhost}
                        >
                          Edit
                        </button>
                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-600">Delete?</span>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className={btnDanger}
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className={btnSecondary}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="rounded-md px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!editItem} onClose={closeModal} title="Edit Item">
        {formFields}
        <button
          type="button"
          onClick={handleSaveEdit}
          className={`${btnPrimary} mt-6`}
        >
          Save
        </button>
      </Modal>

      <Modal open={showAdd} onClose={closeModal} title="Add Item">
        {formFields}
        <button type="button" onClick={handleAdd} className={`${btnPrimary} mt-6`}>
          Add
        </button>
      </Modal>
    </div>
  );
}
