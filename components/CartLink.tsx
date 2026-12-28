"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartLink() {
  const { totals, ready } = useCart();
  const count = totals.count;

  return (
    <Link
      href="/cart"
      aria-label={`Cart${ready && count > 0 ? `, ${count} items` : ""}`}
      className="relative flex h-10 items-center gap-2 rounded-full border border-white/10 px-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/5"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={1.6}>
        <path d="M3 4h2l2.200 10.500h10.600L20 7H6.300" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="19" r="1.300" />
        <circle cx="17" cy="19" r="1.300" />
      </svg>
      <span className="hidden sm:inline">Cart</span>
      {ready && count > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-400 px-1.5 text-[11px] font-bold text-black">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
