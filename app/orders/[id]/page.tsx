"use client";

import SectionNav from "@/components/nav/SectionNav";
import OrderDetailView from "@/components/orders/OrderDetailView";
import { pageContainerClass } from "@/components/ui";
import { sectionNav } from "@/lib/nav";

export default function OrderDetailPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.checks} />
      <OrderDetailView />
    </div>
  );
}
