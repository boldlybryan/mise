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
} from "@/lib/data";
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

type MiseContextValue = {
  staff: Staff[];
  shifts: Shift[];
  menuItems: MenuItem[];
  orders: Order[];
  updateShift: (id: string, updates: Partial<Omit<Shift, "id">>) => void;
  removeShift: (id: string) => void;
  addShift: (shift: Omit<Shift, "id">) => void;
  toggleAvailability: (id: string) => void;
  updateMenuItem: (id: string, updates: Partial<Omit<MenuItem, "id">>) => void;
  deleteMenuItem: (id: string) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  closeOrder: (id: string) => void;
  voidOrder: (id: string) => void;
  refundOrder: (id: string) => void;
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

  const updateMenuItem = (
    id: string,
    updates: Partial<Omit<MenuItem, "id">>
  ) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  const addMenuItem = (item: Omit<MenuItem, "id">) => {
    setMenuItems((prev) => [...prev, { ...item, id: generateId("menu") }]);
  };

  const closeOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "closed" } : o))
    );
  };

  const voidOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "voided" } : o))
    );
  };

  const refundOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: "refunded" } : o))
    );
  };

  return (
    <MiseContext.Provider
      value={{
        staff,
        shifts,
        menuItems,
        orders,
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
