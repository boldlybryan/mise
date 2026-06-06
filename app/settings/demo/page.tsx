"use client";

import SectionNav from "@/components/nav/SectionNav";
import SettingsDemoView from "@/components/settings/SettingsDemoView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function SettingsDemoPage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={pageTitleClass}>Demo data</h1>
      <SectionNav items={sectionNav.settings} className="mt-4" />
      <SettingsDemoView />
    </div>
  );
}
