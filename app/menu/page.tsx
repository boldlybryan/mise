"use client";

import SectionNav from "@/components/nav/SectionNav";
import MenuServiceView from "@/components/menu/MenuServiceView";
import { pageContainerClass } from "@/components/ui";
import { sectionNav } from "@/lib/nav";

export default function MenuPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.menu} />
      <MenuServiceView />
    </div>
  );
}
