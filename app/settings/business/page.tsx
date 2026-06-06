"use client";

import SectionNav from "@/components/nav/SectionNav";
import SettingsBusinessView from "@/components/settings/SettingsBusinessView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function SettingsBusinessPage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={pageTitleClass}>Business profile</h1>
      <SectionNav items={sectionNav.settings} className="mt-4" />
      <SettingsBusinessView />
    </div>
  );
}
