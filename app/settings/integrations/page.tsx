"use client";

import SectionNav from "@/components/nav/SectionNav";
import SettingsIntegrationsView from "@/components/settings/SettingsIntegrationsView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function SettingsIntegrationsPage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={pageTitleClass}>Integrations</h1>
      <SectionNav items={sectionNav.settings} className="mt-4" />
      <SettingsIntegrationsView />
    </div>
  );
}
