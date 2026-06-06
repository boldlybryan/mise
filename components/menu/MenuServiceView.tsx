"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/data";
import { unavailableItemsInOpenOrders } from "@/lib/analytics";
import {
  formatRecipeLabel,
  getInventoryStatus,
  getRecipesForMenuItem,
} from "@/lib/inventory";
import { formatCurrency } from "@/lib/utils";
import { useMise, type MenuRecipe } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import {
  btnSecondary,
  cardClass,
  pageTitleClass,
  searchInputClass,
  sectionTitleClass,
  selectClass,
} from "@/components/ui";

export default function MenuServiceView() {
  const { menuItems, orders, inventory, menuRecipes, toggleAvailability } =
    useMise();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const conflictItems = unavailableItemsInOpenOrders(orders, menuItems);

  const getStockIssue = (menuItemId: string) => {
    const recipes = getRecipesForMenuItem(menuItemId, menuRecipes);
    for (const recipe of recipes) {
      const inv = inventory.find((i) => i.id === recipe.inventoryItemId);
      if (!inv) continue;
      const status = getInventoryStatus(inv);
      if (status !== "ok") return { inv, status };
    }
    return null;
  };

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

  const handleToggle = (id: string, name: string, available: boolean) => {
    toggleAvailability(id);
    showToast(`${name} marked ${available ? "unavailable" : "available"}`);
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className={pageTitleClass}>Menu</h1>
          <p className="mt-1 text-sm text-gray-600">
            Toggle availability during service
          </p>
        </div>
        <Link href="/menu/items" className={btnSecondary}>
          Edit menu items
        </Link>
      </div>

      {conflictItems.length > 0 && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="text-sm font-medium text-amber-900">
            Unavailable items on open checks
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
                              On open check
                            </span>
                          )}
                          {(() => {
                            const stock = getStockIssue(item.id);
                            if (!stock) return null;
                            return (
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                  stock.status === "out"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {stock.status === "out"
                                  ? "Out of stock"
                                  : "Low stock"}
                              </span>
                            );
                          })()}
                        </div>
                        <p className="mt-1 text-sm text-gray-600">
                          {item.description}
                        </p>
                        {(() => {
                          const recipes = getRecipesForMenuItem(
                            item.id,
                            menuRecipes
                          );
                          if (recipes.length === 0) return null;
                          return (
                            <p className="mt-1 text-xs text-gray-500">
                              Uses:{" "}
                              {recipes
                                .map((r: MenuRecipe) =>
                                  formatRecipeLabel(r, inventory)
                                )
                                .join(", ")}
                            </p>
                          );
                        })()}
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
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
