"use client";

import SectionNav from "@/components/nav/SectionNav";
import SettingsHubView from "@/components/settings/SettingsHubView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function SettingsPage() {
  return (
    <div className={pageContainerClass}>
      <div className="mb-6">
        <h1 className={pageTitleClass}>Settings</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your restaurant profile and integrations
        </p>
      </div>
      <SectionNav items={sectionNav.settings} />
      <SettingsHubView />
    </div>
  );
}
