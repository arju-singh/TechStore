import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import {
  getFeaturedProducts,
  getProducts,
  getProductsBySlugs,
  getCategories,
  getCategoryCounts,
  PRICE_RANGES,
} from "@/lib/products";
import {
  getActiveFlashSale,
  getFlashPriceMap,
  applyFlashToProducts,
} from "@/lib/flashSales";
import { getApprovedVendors } from "@/lib/vendors";
import { discountPercent } from "@/lib/pricing";
import ProductCard from "@/components/ProductCard";
import ProductCarousel from "@/components/ProductCarousel";
import Countdown from "@/components/Countdown";
import RecentlyViewed from "@/components/RecentlyViewed";

/** Tints the product photography sits on; cycled so no two neighbours match. */
const PLATES = ["bg-plate-paper", "bg-plate-mist", "bg-plate-sand", "bg-plate-sage"];

const PROMISES = [
  "Free delivery over ₹499",
  "Cash on Delivery",
  "7-day returns",
  "GST invoice on every order",
  "Sold by verified stores",
  "Wholesale pricing for businesses",
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const pad = (n: number) => String(n).padStart(2, "0");

export default async function HomePage() {
  const [flashMap, sale, featuredRaw, categories, counts, vendors, audioRaw, premiumRaw] =
    await Promise.all([
      getFlashPriceMap(),
      getActiveFlashSale(),
      getFeaturedProducts(12),
      getCategories(),
      getCategoryCounts(),
      getApprovedVendors(),
      getProducts({ category: "audio", sort: "rating" }),
      getProducts({ minPrice: 50000, sort: "rating" }),
    ]);

  // Flash-sale pricing is applied to every product shown, so the page never
  // quotes a price that checkout wouldn't honour.
  const apply = (list: Product[]) => applyFlashToProducts(list, flashMap);
  const featured = apply(featuredRaw).filter((p) => p.stock > 0);
  const audio = apply(audioRaw);
  const premium = apply(premiumRaw);
  const flashProducts = sale
    ? apply(await getProductsBySlugs(sale.items.map((i) => i.slug))).slice(0, 6)
    : [];

  // Editor's picks first, topped up with the best-rated items so the shortlist
  // grid is always full (one large plate + four small).
  const picks = [...featured, ...premium, ...audio].filter(
    (p, i, all) => p.stock > 0 && all.findIndex((x) => x.slug === p.slug) === i
  );
  const lead = picks[0];
  const shortlist = picks.slice(1, 6);
  const totalProducts = Object.values(counts).reduce((a, b) => a + b, 0);
  const issue = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    new Date()
  );

  return (
    <div>
      {/* ───────── Masthead ───────── */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-white/40">
            <span>The TechStore catalogue</span>
            <span className="hidden md:inline">
              {totalProducts} products · {categories.length} departments · {vendors.length} stores
            </span>
            <span>{issue}</span>
          </div>

          <div className="grid gap-10 py-10 lg:grid-cols-12 lg:gap-8 lg:py-14">
            <div className="flex flex-col justify-between gap-10 lg:col-span-7">
              <h1 className="animate-fade-up font-display text-[clamp(2.9rem,7.1vw,7.25rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-white">
                Good tech.
                <br />
                <span className="sm:whitespace-nowrap">
                  <span className="text-brand-400">Straight</span> prices.
                </span>
              </h1>

              <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
                <p className="max-w-md text-base leading-relaxed text-white/60">
                  Phones, laptops, audio and wearables from brands you already
                  trust — priced plainly, delivered fast, and invoiced properly.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/products" className="btn-primary !px-6 !py-3">
                    Browse the catalogue
                  </Link>
                  <Link href="/deals" className="btn-ghost !px-6 !py-3">
                    Deals
                  </Link>
                </div>
              </div>
            </div>

            {lead && (
              <Link
                href={`/product/${lead.slug}`}
                className="group relative flex min-h-[22rem] animate-fade-in flex-col overflow-hidden rounded-[1.75rem] bg-plate-lime text-black lg:col-span-5 lg:min-h-[27rem]"
              >
                <div className="flex items-center justify-between px-5 pt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-black/60">
                  <span>No. 01 — Pick of the month</span>
                  <span>{lead.brand}</span>
                </div>
                <div className="relative flex-1">
                  <Image
                    src={lead.image}
                    alt={lead.name}
                    fill
                    priority
                    sizes="(max-width:1024px) 92vw, 560px"
                    className="object-contain p-8 mix-blend-multiply transition duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-end justify-between gap-4 border-t border-black/15 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xl font-semibold tracking-tight sm:text-2xl">
                      {lead.name}
                    </p>
                    <p className="mt-0.5 font-mono text-sm">
                      {inr(lead.price)}
                      {discountPercent(lead) > 0 && (
                        <span className="ml-2 text-black/50 line-through">{inr(lead.mrp)}</span>
                      )}
                    </p>
                  </div>
                  <Arrow className="h-11 w-11 shrink-0 rounded-full bg-black p-3 text-plate-lime transition duration-300 group-hover:-rotate-45" />
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ───────── Ticker ───────── */}
      <section aria-label="What you get with every order" className="overflow-hidden border-b border-white/10 py-3.5">
        <div className="flex w-max animate-marquee font-mono text-xs uppercase tracking-[0.18em] text-white/50">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
              {PROMISES.map((p) => (
                <li key={p} className="flex items-center whitespace-nowrap">
                  <span className="px-6">{p}</span>
                  <span className="text-brand-400">✳</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* ───────── Departments index ───────── */}
      <section className="mx-auto max-w-[1500px] px-4 pt-16 sm:px-6 lg:pt-24">
        <SectionHead index="01" title="Departments" href="/products" cta="Everything" />
        <ul className="border-t border-white/10">
          {categories.map((c, i) => (
            <li key={c.slug} className="border-b border-white/10">
              <Link
                href={`/products?category=${c.slug}`}
                className="group grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 py-4 transition-colors hover:bg-white/[0.025] sm:grid-cols-[3.5rem_1fr_1fr_auto_auto] sm:gap-6 sm:px-3 sm:py-5"
              >
                <span className="font-mono text-xs text-white/35">{pad(i + 1)}</span>
                <span className="font-display text-3xl font-medium tracking-[-0.03em] text-white transition duration-300 group-hover:translate-x-2 group-hover:text-brand-400 sm:text-5xl">
                  {c.name}
                </span>
                <span className="hidden text-sm text-white/45 sm:block">{c.tagline}</span>
                <span className="hidden font-mono text-xs text-white/35 sm:block">
                  {pad(counts[c.slug] ?? 0)} items
                </span>
                <span
                  className={`relative h-14 w-14 overflow-hidden rounded-2xl transition duration-300 group-hover:rotate-3 group-hover:scale-110 sm:h-16 sm:w-16 ${PLATES[i % PLATES.length]}`}
                >
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain p-1.5 mix-blend-multiply"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────── Flash sale (only when one is genuinely running) ───────── */}
      {sale && flashProducts.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-4 pt-16 sm:px-6 lg:pt-24">
          <div className="flex flex-wrap items-end justify-between gap-6 border-t-2 border-brand-400 pt-5">
            <div>
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-brand-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
                On now
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-[-0.035em] text-white sm:text-6xl">
                {sale.title}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/40">
                Ends in
              </span>
              <Countdown endsAt={sale.endsAt} />
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {flashProducts.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
          <Link
            href="/deals"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/60 transition hover:text-white"
          >
            All deals <Arrow className="h-4 w-4" />
          </Link>
        </section>
      )}

      {/* ───────── The shortlist ───────── */}
      {shortlist.length === 5 && (
        <section className="mx-auto max-w-[1500px] px-4 pt-16 sm:px-6 lg:pt-24">
          <SectionHead index="02" title="The shortlist" href="/products" cta="All products" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
            {shortlist.map((p, i) => (
              <Plate
                key={p.slug}
                product={p}
                tone={PLATES[i % PLATES.length]}
                large={i === 0}
                className={i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}
              />
            ))}
          </div>
        </section>
      )}

      {/* ───────── Budget ───────── */}
      <section className="mx-auto max-w-[1500px] px-4 pt-16 sm:px-6 lg:pt-24">
        <SectionHead index="03" title="Start with a number" />
        <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-white/10 sm:grid-cols-3 lg:grid-cols-5">
          {PRICE_RANGES.map((r) => {
            const params = new URLSearchParams();
            if (r.minPrice) params.set("minPrice", String(r.minPrice));
            if (r.maxPrice) params.set("maxPrice", String(r.maxPrice));
            const amount = inr(r.maxPrice ?? r.minPrice ?? 0);
            return (
              <Link
                key={r.key}
                href={`/products?${params.toString()}`}
                className="group -mb-px -mr-px flex flex-col justify-between gap-8 border-b border-r border-white/10 p-5 transition-colors hover:bg-brand-400 sm:p-6"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/40 transition-colors group-hover:text-black/60">
                  {r.maxPrice ? "Under" : "Over"}
                </span>
                <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-white transition-colors group-hover:text-black sm:text-4xl">
                  {amount}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ───────── Rails ───────── */}
      <div className="mx-auto max-w-[1500px] space-y-16 px-4 pt-16 sm:px-6 lg:space-y-24 lg:pt-24">
        <ProductCarousel title="Best-rated audio" href="/products?category=audio" products={audio} />
        <ProductCarousel title="Flagships" href="/products?minPrice=50000" products={premium} />
      </div>

      {/* ───────── For business ───────── */}
      <section className="mx-auto max-w-[1500px] px-4 pt-16 sm:px-6 lg:pt-24">
        <SectionHead index="04" title="Buying or selling at scale" />
        <div className="grid gap-3 md:grid-cols-2">
          <BusinessCard
            label="For businesses"
            title="Wholesale pricing that drops as you order more."
            body="Tiered prices, credit terms, quotes on request and a GST invoice with your business details."
            href="/become-a-wholesaler"
            cta="Apply for wholesale"
          />
          <BusinessCard
            label="For sellers"
            title="Open a store and sell to shoppers across India."
            body="List your products, manage orders and payouts from one dashboard. We handle checkout and payments."
            href="/vendor/apply"
            cta="Sell on TechStore"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] px-4 pt-16 sm:px-6 lg:pt-24">
        <RecentlyViewed />
      </div>
    </div>
  );
}

function SectionHead({
  index,
  title,
  href,
  cta,
}: {
  index: string;
  title: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="flex items-baseline gap-3 font-display text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
        <span className="font-mono text-xs font-normal tracking-normal text-brand-400">{index}</span>
        {title}
      </h2>
      {href && cta && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-white/50 transition hover:text-white"
        >
          {cta}
          <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/** A product on a tinted photographic plate — the landing page's signature tile. */
function Plate({
  product,
  tone,
  large = false,
  className = "",
}: {
  product: Product;
  tone: string;
  large?: boolean;
  className?: string;
}) {
  const off = discountPercent(product);
  return (
    <Link
      href={`/product/${product.slug}`}
      className={`group relative flex flex-col overflow-hidden rounded-3xl text-black ${tone} ${
        large ? "min-h-[24rem] lg:min-h-[34rem]" : "min-h-[16.5rem]"
      } ${className}`}
    >
      <div className="flex items-center justify-between px-4 pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">
        <span>{product.brand}</span>
        {off > 0 && <span className="rounded-full bg-black px-2 py-0.5 text-white">−{off}%</span>}
      </div>
      <div className="relative flex-1">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes={large ? "(max-width:1024px) 92vw, 720px" : "(max-width:640px) 92vw, 360px"}
          className={`object-contain mix-blend-multiply transition duration-700 ease-out group-hover:scale-[1.05] ${
            large ? "p-10" : "p-5"
          }`}
        />
      </div>
      <div className="flex items-end justify-between gap-3 px-4 pb-4">
        <div className="min-w-0">
          <p
            className={`truncate font-display font-semibold tracking-tight ${
              large ? "text-2xl sm:text-3xl" : "text-base"
            }`}
          >
            {product.name}
          </p>
          <p className="font-mono text-sm text-black/70">{inr(product.price)}</p>
        </div>
        <Arrow className="h-9 w-9 shrink-0 rounded-full border border-black/20 p-2.5 transition duration-300 group-hover:bg-black group-hover:text-white" />
      </div>
    </Link>
  );
}

function BusinessCard({
  label,
  title,
  body,
  href,
  cta,
}: {
  label: string;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between gap-10 rounded-3xl border border-white/10 p-6 transition-colors hover:border-white/25 hover:bg-white/[0.025] sm:p-8"
    >
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/40">{label}</p>
        <h3 className="mt-4 max-w-md font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-[2rem]">
          {title}
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-white/50">{body}</p>
      </div>
      <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-400">
        {cta}
        <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
