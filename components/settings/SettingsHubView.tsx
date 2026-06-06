"use client";

import Link from "next/link";
import { cardClass, sectionTitleClass } from "@/components/ui";

const settingsLinks = [
  {
    href: "/settings/business",
    label: "Business profile",
    desc: "Restaurant name, address, hours, and timezone",
  },
  {
    href: "/settings/integrations",
    label: "Integrations",
    desc: "Connect POS, accounting, and delivery platforms",
  },
  {
    href: "/settings/demo",
    label: "Demo data",
    desc: "Reset local storage and restore seed data",
  },
];

export default function SettingsHubView() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {settingsLinks.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`${cardClass} transition-colors hover:border-blue-200 hover:bg-blue-50/50`}
        >
          <h2 className={sectionTitleClass}>{item.label}</h2>
          <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
        </Link>
      ))}
    </div>
  );
}
