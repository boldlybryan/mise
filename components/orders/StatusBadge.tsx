import type { Order } from "@/context/MiseContext";

const statusStyles: Record<Order["status"], string> = {
  open: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
  voided: "bg-red-100 text-red-800",
  refunded: "bg-yellow-100 text-yellow-800",
};

export default function StatusBadge({ status }: { status: Order["status"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
