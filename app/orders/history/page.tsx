"use client";

import SectionNav from "@/components/nav/SectionNav";
import OrdersHistoryView from "@/components/orders/OrdersHistoryView";
import { pageContainerClass } from "@/components/ui";
import { sectionNav } from "@/lib/nav";

export default function OrdersHistoryPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.checks} />
      <OrdersHistoryView />
    </div>
  );
}
