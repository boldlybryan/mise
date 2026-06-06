"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isSectionNavActive, type NavItem } from "@/lib/nav";

type SectionNavProps = {
  items: NavItem[];
  className?: string;
};

export default function SectionNav({ items, className = "" }: SectionNavProps) {
  const pathname = usePathname();

  return (
    <nav
      className={`mb-6 flex flex-wrap gap-1 border-b border-gray-200 ${className}`}
    >
      {items.map((item) => {
        const active = isSectionNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
