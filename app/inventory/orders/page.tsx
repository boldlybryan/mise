import SectionNav from "@/components/nav/SectionNav";
import InventorySupplierOrdersView from "@/components/inventory/InventorySupplierOrdersView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass } from "@/components/ui";

export default function InventoryOrdersPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.inventory} />
      <InventorySupplierOrdersView />
    </div>
  );
}
