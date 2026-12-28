"use client";

import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";

export default function WishlistLink() {
  const { count, ready } = useWishlist();

  return (
    <Link
      href="/wishlist"
      aria-label={`Wishlist${ready && count > 0 ? `, ${count} items` : ""}`}
      className="relative hidden h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/5 hover:text-white sm:flex"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={1.6}>
        <path d="M12 20.5s-7.500-4.700-9.300-9.200C1.300 7.900 3.300 4.500 6.600 4.500c2.100 0 3.700 1.200 5.400 3.200 1.700-2 3.300-3.200 5.400-3.200 3.300 0 5.300 3.400 3.900 6.800C19.500 15.800 12 20.500 12 20.500Z" strokeLinejoin="round" />
      </svg>
      {ready && count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-400 px-1 text-[10px] font-bold text-black">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
