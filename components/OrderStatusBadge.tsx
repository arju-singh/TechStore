import type { OrderStatus } from "@/lib/orders";

const STYLES: Record<OrderStatus, string> = {
  pending: "bg-white/10 text-white/70",
  confirmed: "bg-blue-400/10 text-blue-300",
  paid: "bg-indigo-400/10 text-indigo-300",
  shipped: "bg-amber-400/10 text-amber-300",
  delivered: "bg-green-400/10 text-green-300",
  cancelled: "bg-red-400/10 text-red-400",
  quote_requested: "bg-purple-400/10 text-purple-300",
  quoted: "bg-fuchsia-50 text-fuchsia-700",
  credit_invoiced: "bg-teal-400/10 text-teal-300",
};

const LABELS: Record<OrderStatus, string> = {
  pending: "pending",
  confirmed: "confirmed",
  paid: "paid",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
  quote_requested: "quote requested",
  quoted: "quote ready",
  credit_invoiced: "credit · invoiced",
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STYLES[status]}`}
    >
      {LABELS[status] ?? status}
    </span>
  );
}
