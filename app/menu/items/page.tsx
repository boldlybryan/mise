"use client";

import SectionNav from "@/components/nav/SectionNav";
import MenuEditorView from "@/components/menu/MenuEditorView";
import { pageContainerClass } from "@/components/ui";
import { sectionNav } from "@/lib/nav";

export default function MenuItemsPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.menu} />
      <MenuEditorView />
    </div>
  );
}
