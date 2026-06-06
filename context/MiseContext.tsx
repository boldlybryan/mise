"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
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
import { formatTimeNow, getTodayISO, getWeekInfo } from "@/lib/dates";
import {
  applyUsageChange,
  calculateOrderUsage,
  syncMenuAvailabilityFromInventory,
} from "@/lib/inventory";
import {
  bootstrapOrders,
  calculateOrderSubtotal,
  withRecalculatedSubtotal,
} from "@/lib/orders";
import {
  clearPersistedState,
  loadPersistedState,
  savePersistedState,
} from "@/lib/persistence";
import { generateId } from "@/lib/utils";

export type Staff = {
  id: string;
  name: string;
  role: string;
  hourlyRate: number;
  email: string;
  access: "Admin" | "Staff";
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
  serviceDate: string;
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

type PersistedSlice = {
  staff: Staff[];
  shifts: Shift[];
  menuItems: MenuItem[];
  orders: Order[];
  inventory: InventoryItem[];
  menuRecipes: MenuRecipe[];
  supplierOrders: SupplierOrder[];
  weekOffset: number;
  supplierDraft: SupplierOrderLineInput[];
};

function createInitialState(): PersistedSlice {
  const todayISO = getTodayISO();
  return {
    staff: [...(initialStaff as Staff[])],
    shifts: [...initialShifts],
    menuItems: [...initialMenuItems],
    orders: bootstrapOrders(
      initialOrders as Order[],
      initialMenuItems,
      todayISO
    ),
    inventory: [...initialInventory],
    menuRecipes: [...(initialMenuRecipes as MenuRecipe[])],
    supplierOrders: [...(initialSupplierOrders as SupplierOrder[])],
    weekOffset: 0,
    supplierDraft: [],
  };
}

type MiseContextValue = PersistedSlice & {
  hydrated: boolean;
  weekInfo: ReturnType<typeof getWeekInfo>;
  updateShift: (id: string, updates: Partial<Omit<Shift, "id">>) => void;
  removeShift: (id: string) => void;
  addShift: (shift: Omit<Shift, "id">) => void;
  toggleAvailability: (id: string) => void;
  updateMenuItem: (
    id: string,
    updates: Partial<Omit<MenuItem, "id">>,
    recipes?: MenuRecipeInput[] | null
  ) => void;
  deleteMenuItem: (id: string) => void;
  addMenuItem: (
    item: Omit<MenuItem, "id">,
    recipes?: MenuRecipeInput[] | null
  ) => void;
  openCheck: (tableNumber: number) => string;
  addCheckItem: (orderId: string, menuItemId: string, quantity?: number) => void;
  removeCheckItem: (orderId: string, menuItemId: string) => void;
  closeOrder: (id: string) => void;
  voidOrder: (id: string) => void;
  refundOrder: (id: string) => void;
  submitSupplierOrderDraft: (lines: SupplierOrderLineInput[]) => void;
  receiveSupplierOrder: (id: string) => void;
  cancelSupplierOrder: (id: string) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id">) => string;
  updateInventoryItem: (
    id: string,
    updates: Partial<Omit<InventoryItem, "id">>
  ) => void;
  adjustInventory: (id: string, delta: number) => void;
  setSupplierDraft: (lines: SupplierOrderLineInput[]) => void;
  changeWeekOffset: (delta: number) => void;
  resetDemo: () => void;
};

const MiseContext = createContext<MiseContextValue | null>(null);

export function MiseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedSlice>(createInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadPersistedState();
    if (saved) {
      setState({
        staff: saved.staff ?? createInitialState().staff,
        shifts: saved.shifts ?? createInitialState().shifts,
        menuItems: saved.menuItems ?? createInitialState().menuItems,
        orders: saved.orders ?? createInitialState().orders,
        inventory: saved.inventory ?? createInitialState().inventory,
        menuRecipes: saved.menuRecipes ?? createInitialState().menuRecipes,
        supplierOrders:
          saved.supplierOrders ?? createInitialState().supplierOrders,
        weekOffset: saved.weekOffset ?? 0,
        supplierDraft: saved.supplierDraft ?? [],
      });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState(state);
  }, [state, hydrated]);

  const weekInfo = useMemo(
    () => getWeekInfo(state.weekOffset),
    [state.weekOffset]
  );

  const patch = (
    updates:
      | Partial<PersistedSlice>
      | ((prev: PersistedSlice) => Partial<PersistedSlice>)
  ) =>
    setState((prev) => ({
      ...prev,
      ...(typeof updates === "function" ? updates(prev) : updates),
    }));

  const updateShift = (id: string, updates: Partial<Omit<Shift, "id">>) => {
    patch((prev) => ({
      shifts: prev.shifts.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const removeShift = (id: string) => {
    patch((prev) => ({ shifts: prev.shifts.filter((s) => s.id !== id) }));
  };

  const addShift = (shift: Omit<Shift, "id">) => {
    patch((prev) => ({
      shifts: [...prev.shifts, { ...shift, id: generateId("shift") }],
    }));
  };

  const toggleAvailability = (id: string) => {
    patch((prev) => ({
      menuItems: prev.menuItems.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      ),
    }));
  };

  const updateMenuItem = (
    id: string,
    updates: Partial<Omit<MenuItem, "id">>,
    recipes?: MenuRecipeInput[] | null
  ) => {
    patch((prev) => {
      const next: Partial<PersistedSlice> = {
        menuItems: prev.menuItems.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      };
      if (recipes !== undefined) {
        const rest = prev.menuRecipes.filter((r) => r.menuItemId !== id);
        const valid = (recipes ?? []).filter(
          (r) => r.inventoryItemId && r.quantity > 0
        );
        next.menuRecipes = [
          ...rest,
          ...valid.map((r) => ({ menuItemId: id, ...r })),
        ];
      }
      return next;
    });
  };

  const deleteMenuItem = (id: string) => {
    patch((prev) => ({
      menuItems: prev.menuItems.filter((item) => item.id !== id),
      menuRecipes: prev.menuRecipes.filter((r) => r.menuItemId !== id),
    }));
  };

  const addMenuItem = (
    item: Omit<MenuItem, "id">,
    recipes?: MenuRecipeInput[] | null
  ) => {
    const id = generateId("menu");
    patch((prev) => {
      const valid = (recipes ?? []).filter(
        (r) => r.inventoryItemId && r.quantity > 0
      );
      return {
        menuItems: [...prev.menuItems, { ...item, id }],
        menuRecipes: [
          ...prev.menuRecipes.filter((r) => r.menuItemId !== id),
          ...valid.map((r) => ({ menuItemId: id, ...r })),
        ],
      };
    });
  };

  const openCheck = (tableNumber: number) => {
    const id = generateId("order");
    patch((prev) => ({
      orders: [
        ...prev.orders,
        {
          id,
          tableNumber,
          items: [],
          status: "open" as const,
          subtotal: 0,
          createdAt: formatTimeNow(),
          serviceDate: getTodayISO(),
        },
      ],
    }));
    return id;
  };

  const addCheckItem = (
    orderId: string,
    menuItemId: string,
    quantity = 1
  ) => {
    patch((prev) => ({
      orders: prev.orders.map((order) => {
        if (order.id !== orderId || order.status !== "open") return order;
        const existing = order.items.find((i) => i.menuItemId === menuItemId);
        const items = existing
          ? order.items.map((i) =>
              i.menuItemId === menuItemId
                ? { ...i, quantity: i.quantity + quantity }
                : i
            )
          : [...order.items, { menuItemId, quantity }];
        return withRecalculatedSubtotal({ ...order, items }, prev.menuItems);
      }),
    }));
  };

  const removeCheckItem = (orderId: string, menuItemId: string) => {
    patch((prev) => ({
      orders: prev.orders.map((order) => {
        if (order.id !== orderId || order.status !== "open") return order;
        const items = order.items.filter((i) => i.menuItemId !== menuItemId);
        return withRecalculatedSubtotal({ ...order, items }, prev.menuItems);
      }),
    }));
  };

  const closeOrder = (id: string) => {
    patch((prev) => {
      const order = prev.orders.find((o) => o.id === id);
      if (!order || order.status !== "open") return {};
      const usage = calculateOrderUsage(order, prev.menuRecipes);
      const nextInventory = applyUsageChange(prev.inventory, usage, "deduct");
      return {
        inventory: nextInventory,
        menuItems: syncMenuAvailabilityFromInventory(
          prev.menuItems,
          nextInventory,
          prev.menuRecipes
        ),
        orders: prev.orders.map((o) =>
          o.id === id ? { ...o, status: "closed" as const } : o
        ),
      };
    });
  };

  const voidOrder = (id: string) => {
    patch((prev) => ({
      orders: prev.orders.map((o) =>
        o.id === id ? { ...o, status: "voided" as const } : o
      ),
    }));
  };

  const refundOrder = (id: string) => {
    patch((prev) => {
      const order = prev.orders.find((o) => o.id === id);
      if (!order || order.status !== "closed") return {};
      const usage = calculateOrderUsage(order, prev.menuRecipes);
      return {
        inventory: applyUsageChange(prev.inventory, usage, "restore"),
        orders: prev.orders.map((o) =>
          o.id === id ? { ...o, status: "refunded" as const } : o
        ),
      };
    });
  };

  const submitSupplierOrderDraft = (lines: SupplierOrderLineInput[]) => {
    if (lines.length === 0) return;
    patch((prev) => {
      const createdAt = formatTimeNow();
      const bySupplier = new Map<string, SupplierOrderLine[]>();
      lines.forEach((line) => {
        const item = prev.inventory.find((i) => i.id === line.inventoryItemId);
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
      if (newOrders.length === 0) return {};
      return {
        supplierOrders: [...prev.supplierOrders, ...newOrders],
        supplierDraft: [],
      };
    });
  };

  const receiveSupplierOrder = (id: string) => {
    patch((prev) => {
      const order = prev.supplierOrders.find((so) => so.id === id);
      if (!order || order.status !== "pending") return {};
      const usage = new Map<string, number>();
      order.items.forEach((line) => {
        usage.set(
          line.inventoryItemId,
          (usage.get(line.inventoryItemId) || 0) + line.quantity
        );
      });
      return {
        inventory: prev.inventory.map((item) => {
          const added = usage.get(item.id) || 0;
          if (added === 0) return item;
          return {
            ...item,
            quantityOnHand: item.quantityOnHand + added,
          };
        }),
        supplierOrders: prev.supplierOrders.map((so) =>
          so.id === id ? { ...so, status: "received" as const } : so
        ),
      };
    });
  };

  const cancelSupplierOrder = (id: string) => {
    patch((prev) => ({
      supplierOrders: prev.supplierOrders.map((so) =>
        so.id === id && so.status === "pending"
          ? { ...so, status: "cancelled" as const }
          : so
      ),
    }));
  };

  const addInventoryItem = (item: Omit<InventoryItem, "id">): string => {
    const id = generateId("inv");
    patch((prev) => ({ inventory: [...prev.inventory, { ...item, id }] }));
    return id;
  };

  const updateInventoryItem = (
    id: string,
    updates: Partial<Omit<InventoryItem, "id">>
  ) => {
    patch((prev) => ({
      inventory: prev.inventory.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const adjustInventory = (id: string, delta: number) => {
    patch((prev) => {
      const nextInventory = prev.inventory.map((item) =>
        item.id === id
          ? {
              ...item,
              quantityOnHand: Math.max(0, item.quantityOnHand + delta),
            }
          : item
      );
      return {
        inventory: nextInventory,
        menuItems: syncMenuAvailabilityFromInventory(
          prev.menuItems,
          nextInventory,
          prev.menuRecipes
        ),
      };
    });
  };

  const setSupplierDraft = (lines: SupplierOrderLineInput[]) => {
    patch({ supplierDraft: lines });
  };

  const changeWeekOffset = (delta: number) => {
    patch((prev) => ({ weekOffset: prev.weekOffset + delta }));
  };

  const resetDemo = () => {
    clearPersistedState();
    setState(createInitialState());
  };

  return (
    <MiseContext.Provider
      value={{
        ...state,
        hydrated,
        weekInfo,
        updateShift,
        removeShift,
        addShift,
        toggleAvailability,
        updateMenuItem,
        deleteMenuItem,
        addMenuItem,
        openCheck,
        addCheckItem,
        removeCheckItem,
        closeOrder,
        voidOrder,
        refundOrder,
        submitSupplierOrderDraft,
        receiveSupplierOrder,
        cancelSupplierOrder,
        addInventoryItem,
        updateInventoryItem,
        adjustInventory,
        setSupplierDraft,
        changeWeekOffset,
        resetDemo,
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

export { calculateOrderSubtotal };
