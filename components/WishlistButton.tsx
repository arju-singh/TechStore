"use client";

import type { Product } from "@/lib/types";
import { useWishlist } from "@/lib/wishlist";

export default function WishlistButton({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  const { has, toggle, ready } = useWishlist();
  const active = ready && has(product.slug);

  function onClick(e: React.MouseEvent) {
    // The card is a <Link>; don't navigate when toggling the heart.
    e.preventDefault();
    e.stopPropagation();
    toggle(product);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-black/5 backdrop-blur transition hover:scale-110 hover:bg-black/10 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-4 w-4 transition ${active ? "fill-red-500 text-red-500" : "fill-none text-zinc-500"}`}
        stroke="currentColor"
        strokeWidth={2}
      >
        <path d="M12 20.500s-7.500-4.700-9.300-9.200C1.300 7.900 3.300 4.500 6.600 4.500c2.100 0 3.700 1.200 5.400 3.200 1.700-2 3.300-3.200 5.400-3.200 3.300 0 5.300 3.400 3.900 6.800C19.500 15.800 12 20.500 12 20.500Z" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
