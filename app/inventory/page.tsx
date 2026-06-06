import SectionNav from "@/components/nav/SectionNav";
import InventoryStockView from "@/components/inventory/InventoryStockView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass } from "@/components/ui";

export default function InventoryPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.inventory} />
      <InventoryStockView />
    </div>
  );
}
