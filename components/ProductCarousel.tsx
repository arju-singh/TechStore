"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

const arrowCls =
  "flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/70 transition hover:border-white/30 hover:text-white";

export default function ProductCarousel({
  title,
  href,
  products,
}: {
  title: string;
  href?: string;
  products: Product[];
}) {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollBy(dir: 1 | -1) {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" });
  }

  if (products.length === 0) return null;

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="section-title">{title}</h2>
        <div className="flex items-center gap-2">
          {href && (
            <Link href={href} className="mr-2 text-sm font-medium text-white/50 transition hover:text-white">
              See all →
            </Link>
          )}
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll left" className={`hidden sm:flex ${arrowCls}`}>
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth={2}>
              <path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll right" className={`hidden sm:flex ${arrowCls}`}>
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth={2}>
              <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* overflow-x-clip stops the scroll rail leaking its width to the page. */}
      <div className="overflow-x-clip">
        <div ref={railRef} className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-smooth">
          {products.map((p) => (
            <div key={p.slug} className="flex w-44 shrink-0 snap-start sm:w-56">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
