import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get help with an order, a return, or a wholesale or seller account.",
  alternates: { canonical: "/contact" },
};

const TOPICS: { title: string; body: string; href: string; cta: string }[] = [
  {
    title: "Track or manage an order",
    body: "See status, download your GST invoice and review past purchases.",
    href: "/account/orders",
    cta: "Your orders",
  },
  {
    title: "Delivery and returns",
    body: "Delivery times, charges, Cash on Delivery and the 7-day returns policy.",
    href: "/shipping-returns",
    cta: "Shipping & returns",
  },
  {
    title: "Buying for a business",
    body: "Tiered wholesale pricing, credit terms and quotes for approved businesses.",
    href: "/become-a-wholesaler",
    cta: "Wholesale",
  },
  {
    title: "Selling on TechStore",
    body: "Open a store, list your products and reach shoppers across India.",
    href: "/vendor/apply",
    cta: "Become a seller",
  },
];

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Help"
      title="Contact us"
      intro="Most questions can be sorted in a couple of clicks. Pick what you need help with."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {TOPICS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-white/25 hover:bg-white/[0.04]"
          >
            <h2 className="text-base font-semibold text-white">{t.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/50">{t.body}</p>
            <span className="mt-4 inline-block text-sm font-medium text-brand-400 transition group-hover:text-brand-300">
              {t.cta} →
            </span>
          </Link>
        ))}
      </div>

      {SUPPORT_EMAIL && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
          <h2 className="text-lg font-semibold text-white">Still need help?</h2>
          <p className="mt-2 text-sm text-white/60">
            Email us at{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-brand-400 hover:text-brand-300">
              {SUPPORT_EMAIL}
            </a>{" "}
            with your order number and we&apos;ll get back to you.
          </p>
        </section>
      )}
    </InfoPage>
  );
}
