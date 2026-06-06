import SectionNav from "@/components/nav/SectionNav";
import InventoryReorderView from "@/components/inventory/InventoryReorderView";
import { sectionNav } from "@/lib/nav";
import { pageContainerClass } from "@/components/ui";

export default function InventoryReorderPage() {
  return (
    <div className={pageContainerClass}>
      <SectionNav items={sectionNav.inventory} />
      <InventoryReorderView />
    </div>
  );
}
