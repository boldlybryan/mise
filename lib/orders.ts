import type { MenuItem, Order } from "@/context/MiseContext";

export function calculateOrderSubtotal(
  items: Order["items"],
  menuItems: MenuItem[]
) {
  return items.reduce((sum, item) => {
    const menu = menuItems.find((m) => m.id === item.menuItemId);
    return sum + (menu?.price ?? 0) * item.quantity;
  }, 0);
}

export function withRecalculatedSubtotal(order: Order, menuItems: MenuItem[]) {
  return {
    ...order,
    subtotal: calculateOrderSubtotal(order.items, menuItems),
  };
}

export function ordersForDate(orders: Order[], isoDate: string) {
  return orders.filter((o) => o.serviceDate === isoDate);
}

export function ordersForWeek(orders: Order[], weekDates: string[]) {
  return orders.filter((o) => weekDates.includes(o.serviceDate));
}

export function bootstrapOrders(
  seedOrders: Order[],
  menuItems: MenuItem[],
  todayISO: string
) {
  return seedOrders.map((order) => {
    const withDate = {
      ...order,
      serviceDate: order.serviceDate ?? todayISO,
    };
    return withRecalculatedSubtotal(withDate, menuItems);
  });
}
