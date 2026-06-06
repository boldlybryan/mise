"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  staff as initialStaff,
  shifts as initialShifts,
  menuItems as initialMenuItems,
  orders as initialOrders,
  inventoryItems as initialInventory,
  menuRecipes as initialMenuRecipes,
  supplierOrders as initialSupplierOrders,
} from "@/lib/data";
import {
  applyUsageChange,
  calculateOrderUsage,
} from "@/lib/inventory";
import { generateId } from "@/lib/utils";

export type Staff = {
  id: string;
  name: string;
  role: string;
  hourlyRate: number;
};

export type Shift = {
  id: string;
  staffId: string;
  day: string;
  startTime: string;
  endTime: string;
};

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  available: boolean;
};

export type OrderItem = {
  menuItemId: string;
  quantity: number;
};

export type Order = {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  status: "open" | "closed" | "voided" | "refunded";
  subtotal: number;
  createdAt: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  unit: string;
  quantityOnHand: number;
  reorderPoint: number;
  reorderQuantity: number;
  supplier: string;
};

export type MenuRecipe = {
  menuItemId: string;
  inventoryItemId: string;
  quantity: number;
};

export type MenuRecipeInput = {
  inventoryItemId: string;
  quantity: number;
};

export type SupplierOrderLine = {
  inventoryItemId: string;
  quantity: number;
};

export type SupplierOrderLineInput = SupplierOrderLine;

export type SupplierOrder = {
  id: string;
  supplier: string;
  items: SupplierOrderLine[];
  status: "pending" | "received" | "cancelled";
  createdAt: string;
};

type MiseContextValue = {
  staff: Staff[];
  shifts: Shift[];
  menuItems: MenuItem[];
  orders: Order[];
  inventory: InventoryItem[];
  menuRecipes: MenuRecipe[];
  supplierOrders: SupplierOrder[];
  updateShift: (id: string, updates: Partial<Omit<Shift, "id">>) => void;
  removeShift: (id: string) => void;
  addShift: (shift: Omit<Shift, "id">) => void;
  toggleAvailability: (id: string) => void;
  updateMenuItem: (
    id: string,
    updates: Partial<Omit<MenuItem, "id">>,
    recipe?: MenuRecipeInput | null
  ) => void;
  deleteMenuItem: (id: string) => void;
  addMenuItem: (
    item: Omit<MenuItem, "id">,
    recipe?: MenuRecipeInput | null
  ) => void;
  closeOrder: (id: string) => void;
  voidOrder: (id: string) => void;
  refundOrder: (id: string) => void;
  submitSupplierOrderDraft: (lines: SupplierOrderLineInput[]) => void;
  receiveSupplierOrder: (id: string) => void;
  cancelSupplierOrder: (id: string) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id">) => string;
};

const MiseContext = createContext<MiseContextValue | null>(null);

export function MiseProvider({ children }: { children: ReactNode }) {
  const [staff] = useState<Staff[]>(() => [...initialStaff]);
  const [shifts, setShifts] = useState<Shift[]>(() => [...initialShifts]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => [
    ...initialMenuItems,
  ]);
  const [orders, setOrders] = useState<Order[]>(
    () => [...(initialOrders as Order[])]
  );
  const [inventory, setInventory] = useState<InventoryItem[]>(() => [
    ...initialInventory,
  ]);
  const [menuRecipes, setMenuRecipes] = useState<MenuRecipe[]>(() => [
    ...(initialMenuRecipes as MenuRecipe[]),
  ]);
  const [supplierOrders, setSupplierOrders] = useState<SupplierOrder[]>(() => [
    ...(initialSupplierOrders as SupplierOrder[]),
  ]);

  const updateShift = (id: string, updates: Partial<Omit<Shift, "id">>) => {
    setShifts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const removeShift = (id: string) => {
    setShifts((prev) => prev.filter((s) => s.id !== id));
  };

  const addShift = (shift: Omit<Shift, "id">) => {
    setShifts((prev) => [...prev, { ...shift, id: generateId("shift") }]);
  };

  const toggleAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
  };

  const setMenuItemRecipe = (
    menuItemId: string,
    recipe: MenuRecipeInput | null
  ) => {
    setMenuRecipes((prev) => {
      const rest = prev.filter((r) => r.menuItemId !== menuItemId);
      if (recipe?.inventoryItemId && recipe.quantity > 0) {
        return [
          ...rest,
          {
            menuItemId,
            inventoryItemId: recipe.inventoryItemId,
            quantity: recipe.quantity,
          },
        ];
      }
      return rest;
    });
  };

  const updateMenuItem = (
    id: string,
    updates: Partial<Omit<MenuItem, "id">>,
    recipe?: MenuRecipeInput | null
  ) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
    if (recipe !== undefined) {
      setMenuItemRecipe(id, recipe);
    }
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    setMenuRecipes((prev) => prev.filter((r) => r.menuItemId !== id));
  };

  const addMenuItem = (
    item: Omit<MenuItem, "id">,
    recipe?: MenuRecipeInput | null
  ) => {
    const id = generateId("menu");
    setMenuItems((prev) => [...prev, { ...item, id }]);
    if (recipe?.inventoryItemId && recipe.quantity > 0) {
      setMenuRecipes((prev) => [
        ...prev,
        {
          menuItemId: id,
          inventoryItemId: recipe.inventoryItemId,
          quantity: recipe.quantity,
        },
      ]);
    }
  };

  const closeOrder = (id: string) => {
    setOrders((prev) => {
      const order = prev.find((o) => o.id === id);
      if (!order || order.status !== "open") return prev;
      const usage = calculateOrderUsage(order, menuRecipes);
      setInventory((inv) => applyUsageChange(inv, usage, "deduct"));
      return prev.map((o) =>
        o.id === id ? { ...o, status: "closed" as const } : o
      );
    });
  };

  const voidOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "voided" } : o))
    );
  };

  const refundOrder = (id: string) => {
    setOrders((prev) => {
      const order = prev.find((o) => o.id === id);
      if (!order || order.status !== "closed") return prev;
      const usage = calculateOrderUsage(order, menuRecipes);
      setInventory((inv) => applyUsageChange(inv, usage, "restore"));
      return prev.map((o) =>
        o.id === id ? { ...o, status: "refunded" as const } : o
      );
    });
  };

  const submitSupplierOrderDraft = (lines: SupplierOrderLineInput[]) => {
    if (lines.length === 0) return;
    const now = new Date();
    const createdAt = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    const bySupplier = new Map<string, SupplierOrderLine[]>();

    lines.forEach((line) => {
      const item = inventory.find((i) => i.id === line.inventoryItemId);
      if (!item || line.quantity <= 0) return;
      const existing = bySupplier.get(item.supplier) ?? [];
      existing.push({
        inventoryItemId: line.inventoryItemId,
        quantity: line.quantity,
      });
      bySupplier.set(item.supplier, existing);
    });

    const newOrders = Array.from(bySupplier.entries()).map(
      ([supplier, items]) => ({
        id: generateId("so"),
        supplier,
        items,
        status: "pending" as const,
        createdAt,
      })
    );

    if (newOrders.length === 0) return;
    setSupplierOrders((prev) => [...prev, ...newOrders]);
  };

  const receiveSupplierOrder = (id: string) => {
    setSupplierOrders((prev) => {
      const order = prev.find((so) => so.id === id);
      if (!order || order.status !== "pending") return prev;
      setInventory((inv) => {
        const usage = new Map<string, number>();
        order.items.forEach((line) => {
          usage.set(
            line.inventoryItemId,
            (usage.get(line.inventoryItemId) || 0) + line.quantity
          );
        });
        return inv.map((item) => {
          const added = usage.get(item.id) || 0;
          if (added === 0) return item;
          return {
            ...item,
            quantityOnHand: item.quantityOnHand + added,
          };
        });
      });
      return prev.map((so) =>
        so.id === id ? { ...so, status: "received" as const } : so
      );
    });
  };

  const cancelSupplierOrder = (id: string) => {
    setSupplierOrders((prev) =>
      prev.map((so) =>
        so.id === id && so.status === "pending"
          ? { ...so, status: "cancelled" as const }
          : so
      )
    );
  };

  const addInventoryItem = (item: Omit<InventoryItem, "id">): string => {
    const id = generateId("inv");
    setInventory((prev) => [...prev, { ...item, id }]);
    return id;
  };

  return (
    <MiseContext.Provider
      value={{
        staff,
        shifts,
        menuItems,
        orders,
        inventory,
        menuRecipes,
        supplierOrders,
        updateShift,
        removeShift,
        addShift,
        toggleAvailability,
        updateMenuItem,
        deleteMenuItem,
        addMenuItem,
        closeOrder,
        voidOrder,
        refundOrder,
        submitSupplierOrderDraft,
        receiveSupplierOrder,
        cancelSupplierOrder,
        addInventoryItem,
      }}
    >
      {children}
    </MiseContext.Provider>
  );
}

export function useMise() {
  const ctx = useContext(MiseContext);
  if (!ctx) {
    throw new Error("useMise must be used within MiseProvider");
  }
  return ctx;
}
