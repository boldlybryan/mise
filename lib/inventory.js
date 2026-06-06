export function getInventoryStatus(item) {
  if (item.quantityOnHand <= 0) return "out";
  if (item.quantityOnHand <= item.reorderPoint) return "low";
  return "ok";
}

export function getRecipesForMenuItem(menuItemId, recipes) {
  return recipes.filter((r) => r.menuItemId === menuItemId);
}

export function getMenuItemsForInventory(inventoryItemId, recipes, menuItems) {
  const menuIds = recipes
    .filter((r) => r.inventoryItemId === inventoryItemId)
    .map((r) => r.menuItemId);
  return menuItems.filter((m) => menuIds.includes(m.id));
}

export function calculateOrderUsage(order, recipes) {
  const usage = new Map();
  order.items.forEach((item) => {
    getRecipesForMenuItem(item.menuItemId, recipes).forEach((recipe) => {
      const amount = recipe.quantity * item.quantity;
      usage.set(
        recipe.inventoryItemId,
        (usage.get(recipe.inventoryItemId) || 0) + amount
      );
    });
  });
  return usage;
}

export function applyUsageChange(inventory, usage, direction) {
  const multiplier = direction === "deduct" ? -1 : 1;
  return inventory.map((inv) => {
    const change = usage.get(inv.id) || 0;
    if (change === 0) return inv;
    return {
      ...inv,
      quantityOnHand: Math.max(
        0,
        inv.quantityOnHand + multiplier * change
      ),
    };
  });
}

export function projectedUsageFromOpenOrders(orders, recipes) {
  const usage = new Map();
  orders
    .filter((o) => o.status === "open")
    .forEach((order) => {
      const orderUsage = calculateOrderUsage(order, recipes);
      orderUsage.forEach((qty, id) => {
        usage.set(id, (usage.get(id) || 0) + qty);
      });
    });
  return usage;
}

export function getLowStockItems(inventory) {
  return inventory.filter((item) => getInventoryStatus(item) !== "ok");
}

export function syncMenuAvailabilityFromInventory(
  menuItems,
  inventory,
  recipes
) {
  return menuItems.map((item) => {
    const itemRecipes = getRecipesForMenuItem(item.id, recipes);
    if (itemRecipes.length === 0) return item;
    const outOfStock = itemRecipes.some((recipe) => {
      const inv = inventory.find((i) => i.id === recipe.inventoryItemId);
      return inv && inv.quantityOnHand <= 0;
    });
    if (outOfStock && item.available) {
      return { ...item, available: false };
    }
    return item;
  });
}

export function getPendingSupplierOrders(supplierOrders) {
  return supplierOrders.filter((so) => so.status === "pending");
}

export function formatQuantity(qty) {
  return Number.isInteger(qty) ? String(qty) : qty.toFixed(1);
}

export function formatRecipeLabel(recipe, inventory) {
  const inv = inventory.find((i) => i.id === recipe.inventoryItemId);
  if (!inv) return "Unknown ingredient";
  return `${formatQuantity(recipe.quantity)} ${inv.unit} ${inv.name}`;
}
