"use client";

import SectionNav from "@/components/nav/SectionNav";
import OrdersFloorView from "@/components/orders/OrdersFloorView";
import { pageContainerClass } from "@/components/ui";
import { sectionNav } from "@/lib/nav";

export default function OrdersPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.checks} />
      <OrdersFloorView />
    </div>
  );
}
