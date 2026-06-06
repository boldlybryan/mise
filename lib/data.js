export const staff = [
  { id: "staff-1", name: "Marcus Webb", role: "Kitchen", hourlyRate: 18 },
  { id: "staff-2", name: "Priya Nair", role: "Server", hourlyRate: 12 },
  { id: "staff-3", name: "Jordan Ellis", role: "Server", hourlyRate: 12 },
  { id: "staff-4", name: "Sam Kowalski", role: "Host", hourlyRate: 14 },
  { id: "staff-5", name: "Dani Reyes", role: "Kitchen", hourlyRate: 17 },
  { id: "staff-6", name: "Theo Park", role: "Server", hourlyRate: 12 },
  { id: "staff-7", name: "Lucia Moreno", role: "Manager", hourlyRate: 22 },
  { id: "staff-8", name: "Alex Huang", role: "Kitchen", hourlyRate: 16 },
];

export const shifts = [
  // Marcus Webb — 5 shifts
  { id: "shift-1", staffId: "staff-1", day: "mon", startTime: "14:00", endTime: "22:00" },
  { id: "shift-2", staffId: "staff-1", day: "wed", startTime: "14:00", endTime: "22:00" },
  { id: "shift-3", staffId: "staff-1", day: "fri", startTime: "16:00", endTime: "23:00" },
  { id: "shift-4", staffId: "staff-1", day: "sat", startTime: "12:00", endTime: "22:00" },
  { id: "shift-5", staffId: "staff-1", day: "sun", startTime: "12:00", endTime: "21:00" },
  // Priya Nair — 5 shifts
  { id: "shift-6", staffId: "staff-2", day: "mon", startTime: "11:00", endTime: "16:00" },
  { id: "shift-7", staffId: "staff-2", day: "tue", startTime: "17:00", endTime: "22:00" },
  { id: "shift-8", staffId: "staff-2", day: "thu", startTime: "11:00", endTime: "16:00" },
  { id: "shift-9", staffId: "staff-2", day: "fri", startTime: "17:00", endTime: "23:00" },
  { id: "shift-10", staffId: "staff-2", day: "sat", startTime: "11:00", endTime: "17:00" },
  // Jordan Ellis — 4 shifts
  { id: "shift-11", staffId: "staff-3", day: "tue", startTime: "11:00", endTime: "16:00" },
  { id: "shift-12", staffId: "staff-3", day: "wed", startTime: "17:00", endTime: "22:00" },
  { id: "shift-13", staffId: "staff-3", day: "fri", startTime: "11:00", endTime: "16:00" },
  { id: "shift-14", staffId: "staff-3", day: "sun", startTime: "11:00", endTime: "17:00" },
  // Sam Kowalski — 4 shifts
  { id: "shift-15", staffId: "staff-4", day: "fri", startTime: "17:00", endTime: "22:00" },
  { id: "shift-16", staffId: "staff-4", day: "sat", startTime: "10:00", endTime: "15:00" },
  { id: "shift-17", staffId: "staff-4", day: "sat", startTime: "17:00", endTime: "22:00" },
  { id: "shift-18", staffId: "staff-4", day: "sun", startTime: "10:00", endTime: "16:00" },
  // Dani Reyes — 5 shifts
  { id: "shift-19", staffId: "staff-5", day: "mon", startTime: "10:00", endTime: "18:00" },
  { id: "shift-20", staffId: "staff-5", day: "tue", startTime: "14:00", endTime: "22:00" },
  { id: "shift-21", staffId: "staff-5", day: "thu", startTime: "10:00", endTime: "18:00" },
  { id: "shift-22", staffId: "staff-5", day: "fri", startTime: "14:00", endTime: "22:00" },
  { id: "shift-23", staffId: "staff-5", day: "sat", startTime: "14:00", endTime: "22:00" },
  // Theo Park — 5 shifts
  { id: "shift-24", staffId: "staff-6", day: "mon", startTime: "17:00", endTime: "22:00" },
  { id: "shift-25", staffId: "staff-6", day: "wed", startTime: "11:00", endTime: "16:00" },
  { id: "shift-26", staffId: "staff-6", day: "thu", startTime: "17:00", endTime: "22:00" },
  { id: "shift-27", staffId: "staff-6", day: "sat", startTime: "17:00", endTime: "23:00" },
  { id: "shift-28", staffId: "staff-6", day: "sun", startTime: "17:00", endTime: "22:00" },
  // Lucia Moreno — 4 shifts
  { id: "shift-29", staffId: "staff-7", day: "mon", startTime: "09:00", endTime: "17:00" },
  { id: "shift-30", staffId: "staff-7", day: "wed", startTime: "09:00", endTime: "17:00" },
  { id: "shift-31", staffId: "staff-7", day: "fri", startTime: "09:00", endTime: "17:00" },
  { id: "shift-32", staffId: "staff-7", day: "sat", startTime: "10:00", endTime: "18:00" },
  // Alex Huang — 3 shifts
  { id: "shift-33", staffId: "staff-8", day: "tue", startTime: "14:00", endTime: "22:00" },
  { id: "shift-34", staffId: "staff-8", day: "thu", startTime: "14:00", endTime: "22:00" },
  { id: "shift-35", staffId: "staff-8", day: "sun", startTime: "14:00", endTime: "21:00" },
];

export const menuItems = [
  // Starters
  {
    id: "menu-1",
    name: "Charred Shishito Peppers",
    category: "Starters",
    price: 9,
    description: "Blistered peppers with lemon aioli and flaky salt.",
    available: true,
  },
  {
    id: "menu-2",
    name: "Burrata & Heirloom Tomatoes",
    category: "Starters",
    price: 14,
    description: "Creamy burrata with basil oil and aged balsamic.",
    available: true,
  },
  {
    id: "menu-3",
    name: "Crispy Calamari",
    category: "Starters",
    price: 13,
    description: "Lightly fried squid with spicy marinara.",
    available: false,
  },
  {
    id: "menu-4",
    name: "Soup du Jour",
    category: "Starters",
    price: 8,
    description: "Chef's daily soup — ask your server for today's selection.",
    available: true,
  },
  // Mains
  {
    id: "menu-5",
    name: "Pan-Seared Salmon",
    category: "Mains",
    price: 28,
    description: "Wild salmon with roasted fennel and dill cream.",
    available: true,
  },
  {
    id: "menu-6",
    name: "Braised Short Rib",
    category: "Mains",
    price: 32,
    description: "Slow-braised beef with parsnip purée and red wine jus.",
    available: true,
  },
  {
    id: "menu-7",
    name: "Mushroom Risotto",
    category: "Mains",
    price: 22,
    description: "Arborio rice with wild mushrooms and parmesan.",
    available: true,
  },
  {
    id: "menu-8",
    name: "Grilled Chicken",
    category: "Mains",
    price: 21,
    description: "Half chicken with herb butter and seasonal vegetables.",
    available: false,
  },
  {
    id: "menu-9",
    name: "Margherita Flatbread",
    category: "Mains",
    price: 16,
    description: "San Marzano tomatoes, fresh mozzarella, and basil.",
    available: true,
  },
  // Desserts
  {
    id: "menu-10",
    name: "Chocolate Pot de Crème",
    category: "Desserts",
    price: 10,
    description: "Rich dark chocolate custard with whipped cream.",
    available: true,
  },
  {
    id: "menu-11",
    name: "Seasonal Fruit Tart",
    category: "Desserts",
    price: 11,
    description: "Butter crust filled with pastry cream and fresh fruit.",
    available: false,
  },
  {
    id: "menu-12",
    name: "Affogato",
    category: "Desserts",
    price: 8,
    description: "Vanilla gelato drowned in a shot of hot espresso.",
    available: true,
  },
  // Drinks
  {
    id: "menu-13",
    name: "House Red",
    category: "Drinks",
    price: 10,
    description: "Glass of our rotating California pinot noir.",
    available: true,
  },
  {
    id: "menu-14",
    name: "Craft Old Fashioned",
    category: "Drinks",
    price: 14,
    description: "Bourbon, bitters, and orange peel.",
    available: true,
  },
  {
    id: "menu-15",
    name: "Sparkling Water",
    category: "Drinks",
    price: 6,
    description: "750ml bottle of San Pellegrino.",
    available: false,
  },
];

export const orders = [
  {
    id: "order-1",
    tableNumber: 3,
    items: [
      { menuItemId: "menu-2", quantity: 1 },
      { menuItemId: "menu-5", quantity: 2 },
      { menuItemId: "menu-13", quantity: 2 },
    ],
    status: "open",
    subtotal: 80,
    createdAt: "11:42",
  },
  {
    id: "order-2",
    tableNumber: 7,
    items: [
      { menuItemId: "menu-1", quantity: 1 },
      { menuItemId: "menu-9", quantity: 1 },
      { menuItemId: "menu-12", quantity: 2 },
    ],
    status: "open",
    subtotal: 41,
    createdAt: "12:05",
  },
  {
    id: "order-3",
    tableNumber: 1,
    items: [
      { menuItemId: "menu-6", quantity: 1 },
      { menuItemId: "menu-7", quantity: 1 },
      { menuItemId: "menu-14", quantity: 2 },
    ],
    status: "closed",
    subtotal: 82,
    createdAt: "12:18",
  },
  {
    id: "order-4",
    tableNumber: 5,
    items: [
      { menuItemId: "menu-4", quantity: 2 },
      { menuItemId: "menu-8", quantity: 1 },
    ],
    status: "voided",
    subtotal: 37,
    createdAt: "12:30",
  },
  {
    id: "order-5",
    tableNumber: 9,
    items: [
      { menuItemId: "menu-5", quantity: 1 },
      { menuItemId: "menu-10", quantity: 1 },
      { menuItemId: "menu-13", quantity: 1 },
    ],
    status: "open",
    subtotal: 48,
    createdAt: "13:02",
  },
  {
    id: "order-6",
    tableNumber: 2,
    items: [
      { menuItemId: "menu-2", quantity: 2 },
      { menuItemId: "menu-6", quantity: 1 },
      { menuItemId: "menu-15", quantity: 2 },
    ],
    status: "closed",
    subtotal: 68,
    createdAt: "13:45",
  },
  {
    id: "order-7",
    tableNumber: 11,
    items: [
      { menuItemId: "menu-1", quantity: 2 },
      { menuItemId: "menu-9", quantity: 2 },
    ],
    status: "open",
    subtotal: 50,
    createdAt: "14:10",
  },
  {
    id: "order-8",
    tableNumber: 4,
    items: [
      { menuItemId: "menu-7", quantity: 2 },
      { menuItemId: "menu-12", quantity: 1 },
      { menuItemId: "menu-14", quantity: 1 },
    ],
    status: "refunded",
    subtotal: 60,
    createdAt: "14:55",
  },
  {
    id: "order-9",
    tableNumber: 8,
    items: [
      { menuItemId: "menu-5", quantity: 1 },
      { menuItemId: "menu-6", quantity: 1 },
      { menuItemId: "menu-10", quantity: 2 },
    ],
    status: "closed",
    subtotal: 80,
    createdAt: "17:20",
  },
  {
    id: "order-10",
    tableNumber: 6,
    items: [
      { menuItemId: "menu-3", quantity: 1 },
      { menuItemId: "menu-9", quantity: 1 },
    ],
    status: "voided",
    subtotal: 29,
    createdAt: "18:03",
  },
  {
    id: "order-11",
    tableNumber: 10,
    items: [
      { menuItemId: "menu-2", quantity: 1 },
      { menuItemId: "menu-5", quantity: 1 },
      { menuItemId: "menu-13", quantity: 3 },
      { menuItemId: "menu-10", quantity: 1 },
    ],
    status: "open",
    subtotal: 82,
    createdAt: "18:47",
  },
  {
    id: "order-12",
    tableNumber: 12,
    items: [
      { menuItemId: "menu-6", quantity: 2 },
      { menuItemId: "menu-14", quantity: 2 },
      { menuItemId: "menu-12", quantity: 1 },
    ],
    status: "closed",
    subtotal: 94,
    createdAt: "19:05",
  },
];

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const DAY_LABELS = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

export const CATEGORIES = ["Starters", "Mains", "Desserts", "Drinks"];

export const INVENTORY_UNITS = ["lb", "each", "oz", "qt", "bottle", "case"];

export const restaurant = {
  name: "Bistro Moderne",
  address: "142 Valencia St, San Francisco, CA",
  timezone: "America/Los_Angeles",
  serviceHours: "11:00 AM – 10:00 PM",
};

export const currentWeek = {
  label: "Week of Jun 2, 2025",
  today: "sat",
  todayLabel: "Saturday, Jun 6",
};

export const currentUser = {
  name: "Lucia Moreno",
  role: "Manager",
  initials: "LM",
  email: "lucia@bistromoderne.com",
};

export const teamMembers = [
  { id: "team-1", name: "Lucia Moreno", role: "Manager", email: "lucia@bistromoderne.com", access: "Admin" },
  { id: "team-2", name: "Marcus Webb", role: "Kitchen", email: "marcus@bistromoderne.com", access: "Staff" },
  { id: "team-3", name: "Priya Nair", role: "Server", email: "priya@bistromoderne.com", access: "Staff" },
  { id: "team-4", name: "Jordan Ellis", role: "Server", email: "jordan@bistromoderne.com", access: "Staff" },
];

export const integrations = [
  { id: "int-1", name: "Square POS", description: "Sync orders and payments", status: "coming_soon" },
  { id: "int-2", name: "7shifts", description: "Import staff schedules", status: "coming_soon" },
  { id: "int-3", name: "QuickBooks", description: "Export labor costs", status: "coming_soon" },
];

export const inventoryItems = [
  {
    id: "inv-1",
    name: "Shishito peppers",
    unit: "lb",
    quantityOnHand: 14,
    reorderPoint: 8,
    reorderQuantity: 20,
    supplier: "Bay Produce Co.",
  },
  {
    id: "inv-2",
    name: "Fresh burrata",
    unit: "each",
    quantityOnHand: 3,
    reorderPoint: 6,
    reorderQuantity: 12,
    supplier: "Bay Produce Co.",
  },
  {
    id: "inv-3",
    name: "Calamari",
    unit: "lb",
    quantityOnHand: 0,
    reorderPoint: 5,
    reorderQuantity: 15,
    supplier: "Pacific Seafood",
  },
  {
    id: "inv-4",
    name: "Salmon fillets",
    unit: "each",
    quantityOnHand: 18,
    reorderPoint: 10,
    reorderQuantity: 24,
    supplier: "Pacific Seafood",
  },
  {
    id: "inv-5",
    name: "Short rib",
    unit: "lb",
    quantityOnHand: 22,
    reorderPoint: 12,
    reorderQuantity: 30,
    supplier: "Marin Meats",
  },
  {
    id: "inv-6",
    name: "Arborio rice",
    unit: "lb",
    quantityOnHand: 4,
    reorderPoint: 8,
    reorderQuantity: 25,
    supplier: "Restaurant Depot",
  },
  {
    id: "inv-7",
    name: "Chicken halves",
    unit: "each",
    quantityOnHand: 0,
    reorderPoint: 6,
    reorderQuantity: 16,
    supplier: "Marin Meats",
  },
  {
    id: "inv-8",
    name: "Fresh mozzarella",
    unit: "lb",
    quantityOnHand: 11,
    reorderPoint: 5,
    reorderQuantity: 15,
    supplier: "Bay Produce Co.",
  },
  {
    id: "inv-9",
    name: "Dark chocolate",
    unit: "lb",
    quantityOnHand: 9,
    reorderPoint: 4,
    reorderQuantity: 10,
    supplier: "Restaurant Depot",
  },
  {
    id: "inv-10",
    name: "Seasonal fruit",
    unit: "lb",
    quantityOnHand: 0,
    reorderPoint: 4,
    reorderQuantity: 8,
    supplier: "Bay Produce Co.",
  },
  {
    id: "inv-11",
    name: "Vanilla gelato",
    unit: "qt",
    quantityOnHand: 6,
    reorderPoint: 3,
    reorderQuantity: 8,
    supplier: "Restaurant Depot",
  },
  {
    id: "inv-12",
    name: "House red wine",
    unit: "bottle",
    quantityOnHand: 5,
    reorderPoint: 8,
    reorderQuantity: 24,
    supplier: "North Beach Wines",
  },
  {
    id: "inv-13",
    name: "Bourbon",
    unit: "bottle",
    quantityOnHand: 14,
    reorderPoint: 6,
    reorderQuantity: 12,
    supplier: "North Beach Wines",
  },
  {
    id: "inv-14",
    name: "Sparkling water",
    unit: "case",
    quantityOnHand: 0,
    reorderPoint: 3,
    reorderQuantity: 10,
    supplier: "Restaurant Depot",
  },
];

/** Maps menu items to inventory usage per serving */
export const menuRecipes = [
  { menuItemId: "menu-1", inventoryItemId: "inv-1", quantity: 0.5 },
  { menuItemId: "menu-2", inventoryItemId: "inv-2", quantity: 1 },
  { menuItemId: "menu-3", inventoryItemId: "inv-3", quantity: 0.75 },
  { menuItemId: "menu-5", inventoryItemId: "inv-4", quantity: 1 },
  { menuItemId: "menu-6", inventoryItemId: "inv-5", quantity: 0.5 },
  { menuItemId: "menu-7", inventoryItemId: "inv-6", quantity: 0.4 },
  { menuItemId: "menu-8", inventoryItemId: "inv-7", quantity: 1 },
  { menuItemId: "menu-9", inventoryItemId: "inv-8", quantity: 0.3 },
  { menuItemId: "menu-10", inventoryItemId: "inv-9", quantity: 0.2 },
  { menuItemId: "menu-11", inventoryItemId: "inv-10", quantity: 0.25 },
  { menuItemId: "menu-12", inventoryItemId: "inv-11", quantity: 0.5 },
  { menuItemId: "menu-13", inventoryItemId: "inv-12", quantity: 0.25 },
  { menuItemId: "menu-14", inventoryItemId: "inv-13", quantity: 0.1 },
  { menuItemId: "menu-15", inventoryItemId: "inv-14", quantity: 0.1 },
];

/** Submitted supplier orders — not guest dine-in checks */
export const supplierOrders = [
  {
    id: "so-1",
    supplier: "Pacific Seafood",
    items: [{ inventoryItemId: "inv-3", quantity: 15 }],
    status: "pending",
    createdAt: "10:15",
  },
];
