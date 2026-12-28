"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";

interface AvailableCoupon {
  code: string;
  description: string;
}

export default function CouponInput() {
  const { couponCode, couponError, applyCoupon, removeCoupon, totals } = useCart();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [available, setAvailable] = useState<AvailableCoupon[]>([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetch("/api/coupons")
      .then((r) => r.json())
      .then((d) => setAvailable(d.coupons ?? []))
      .catch(() => {});
  }, []);

  async function onApply(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    const ok = await applyCoupon(code);
    setBusy(false);
    if (ok) setCode("");
  }

  // Applied state
  if (couponCode && totals.couponDiscount > 0) {
    return (
      <div className="rounded-lg border border-green-400/30 bg-green-400/10 p-3">
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="font-semibold text-green-300">🏷️ {couponCode}</span>
            <span className="ml-2 text-green-300">
              −{formatINR(totals.couponDiscount)} applied
            </span>
          </div>
          <button
            onClick={removeCoupon}
            className="text-xs font-medium text-green-300 hover:text-red-400 hover:underline"
          >
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={onApply} className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Coupon code"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm uppercase outline-none transition focus:border-brand-400 focus:bg-white/[0.02] focus:ring-2 focus:ring-brand-400/20"
        />
        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="shrink-0 rounded-lg border border-brand-400 px-4 py-2 text-sm font-semibold text-brand-400 transition hover:bg-brand-400/10 disabled:opacity-50"
        >
          {busy ? "…" : "Apply"}
        </button>
      </form>

      {couponError && (
        <p className="mt-2 text-xs text-red-400">{couponError}</p>
      )}

      {available.length > 0 && (
        <div className="mt-2 text-xs text-white/50">
          {(showAll ? available : available.slice(0, 2)).map((c) => (
            <button
              key={c.code}
              onClick={() => setCode(c.code)}
              className="mr-2 mt-1 inline-flex items-center gap-1 rounded-md border border-dashed border-white/15 px-2 py-0.5 font-medium text-white/70 hover:border-brand-400 hover:text-brand-300"
              title={c.description}
            >
              {c.code}
            </button>
          ))}
          {!showAll && available.length > 2 && (
            <button
              onClick={() => setShowAll(true)}
              className="text-brand-400 hover:underline"
            >
              +{available.length - 2} more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
