"use client";

import SectionNav from "@/components/nav/SectionNav";
import LaborView from "@/components/team/LaborView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass, pageTitleClass } from "@/components/ui";

export default function TeamLaborPage() {
  return (
    <div className={pageContainerClass}>
      <h1 className={pageTitleClass}>Labor Costs</h1>
      <SectionNav items={sectionNav.team} className="mt-4" />
      <LaborView />
    </div>
  );
}
