"use client";

import SectionNav from "@/components/nav/SectionNav";
import TeamDirectoryView from "@/components/team/TeamDirectoryView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function TeamPage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={`${pageTitleClass} mb-2`}>Team</h1>
      <SectionNav items={sectionNav.team} />
      <TeamDirectoryView />
    </div>
  );
}
