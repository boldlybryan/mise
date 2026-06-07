"use client";

import SectionNav from "@/components/nav/SectionNav";
import ScheduleView from "@/components/team/ScheduleView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function TeamSchedulePage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={`${pageTitleClass} mb-2`}>Weekly Schedule</h1>
      <SectionNav items={sectionNav.team} />
      <ScheduleView />
    </div>
  );
}
