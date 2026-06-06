"use client";

import SectionNav from "@/components/nav/SectionNav";
import RosterView from "@/components/team/RosterView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function TeamRosterPage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={`${pageTitleClass} mb-2`}>Weekly Roster</h1>
      <SectionNav items={sectionNav.team} />
      <RosterView />
    </div>
  );
}
