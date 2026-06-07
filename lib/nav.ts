export type NavItem = {
  href: string;
  label: string;
};

export const sectionNav = {
  checks: [
    { href: "/orders", label: "Floor" },
    { href: "/orders/history", label: "History" },
  ],
  menu: [
    { href: "/menu", label: "Service" },
    { href: "/menu/items", label: "Items" },
  ],
  inventory: [
    { href: "/inventory", label: "Stock" },
    { href: "/inventory/reorder", label: "Reorder" },
    { href: "/inventory/orders", label: "Supplier orders" },
  ],
  team: [
    { href: "/team", label: "Directory" },
    { href: "/team/schedule", label: "Schedule" },
    { href: "/team/labor", label: "Labor" },
  ],
  settings: [
    { href: "/settings", label: "Overview" },
    { href: "/settings/business", label: "Business" },
    { href: "/settings/integrations", label: "Integrations" },
    { href: "/settings/demo", label: "Demo" },
  ],
} satisfies Record<string, NavItem[]>;

export type SidebarNavLink = {
  type: "link";
  href: string;
  label: string;
};

export type SidebarNavGroup = {
  type: "group";
  id: string;
  label: string;
  prefix: string;
  href?: string;
  children: NavItem[];
};

export type SidebarNavEntry = SidebarNavLink | SidebarNavGroup;

export const sidebarNav: SidebarNavEntry[] = [
  { type: "link", href: "/dashboard", label: "Dashboard" },
  {
    type: "group",
    id: "checks",
    label: "Checks",
    prefix: "/orders",
    href: "/orders",
    children: sectionNav.checks,
  },
  {
    type: "group",
    id: "menu",
    label: "Menu",
    prefix: "/menu",
    href: "/menu",
    children: sectionNav.menu,
  },
  {
    type: "group",
    id: "inventory",
    label: "Inventory",
    prefix: "/inventory",
    href: "/inventory",
    children: sectionNav.inventory,
  },
  {
    type: "group",
    id: "team",
    label: "Team",
    prefix: "/team",
    href: "/team",
    children: sectionNav.team,
  },
  {
    type: "group",
    id: "settings",
    label: "Settings",
    prefix: "/settings",
    href: "/settings",
    children: sectionNav.settings,
  },
];

export function isSidebarGroupActive(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isSidebarLinkActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  return isSectionNavActive(pathname, href);
}

export function isSectionNavActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;

  if (href === "/orders") {
    return (
      pathname.startsWith("/orders/") &&
      !pathname.startsWith("/orders/history")
    );
  }

  if (href === "/orders/history") {
    return pathname.startsWith("/orders/history");
  }

  if (href === "/menu") {
    return pathname === "/menu";
  }

  if (href === "/menu/items") {
    return pathname.startsWith("/menu/items");
  }

  if (href === "/team" || href === "/settings" || href === "/inventory") {
    return false;
  }

  return pathname.startsWith(`${href}/`);
}
