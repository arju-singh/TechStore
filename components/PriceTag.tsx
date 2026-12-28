import { formatINR } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";

export default function PriceTag({
  mrp,
  price,
  size = "md",
}: {
  mrp: number;
  price: number;
  size?: "sm" | "md" | "lg";
}) {
  const off = discountPercent({ mrp, price });
  const priceCls =
    size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-2xl";

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={`font-semibold tracking-tight text-white ${priceCls}`}>
          ₹{price.toLocaleString("en-IN")}
        </span>
        {off > 0 && (
          <span className="text-xs font-semibold text-brand-400">{off}% off</span>
        )}
      </div>
      {off > 0 && (
        <span className="text-xs text-white/40">
          MRP <span className="line-through">{formatINR(mrp)}</span>
        </span>
      )}
    </div>
  );
}
