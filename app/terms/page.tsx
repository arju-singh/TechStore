import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms that apply when you browse and buy on TechStore.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Terms of use"
      intro="By using TechStore you agree to these terms. Please read them before placing an order."
    >
      <InfoSection title="Your account">
        <p>
          You are responsible for keeping your password confidential and for activity on your account. Tell us straight away if you think someone else has accessed it.
        </p>
      </InfoSection>
      <InfoSection title="Prices and orders">
        <p>
          Prices are in Indian Rupees and include GST. The price charged is the one confirmed at checkout, including any coupon or limited-time offer that is valid at that moment. An order is accepted once you receive a confirmation; we may cancel and refund an order if an item is unavailable or was listed with an obvious error.
        </p>
      </InfoSection>
      <InfoSection title="Marketplace sellers">
        <p>
          Some products are sold by independent sellers. The seller&apos;s name is shown on the product page, and that seller is responsible for the product and its fulfilment.
        </p>
      </InfoSection>
      <InfoSection title="Wholesale accounts">
        <p>
          Wholesale pricing, credit terms and minimum order quantities are available only to approved business accounts and may be withdrawn if the information provided is inaccurate.
        </p>
      </InfoSection>
      <InfoSection title="Reviews">
        <p>
          Reviews must be your own honest opinion. We may hide or remove reviews that are abusive, misleading or unrelated to the product.
        </p>
      </InfoSection>
      <InfoSection title="Returns and refunds">
        <p>
          See <Link href="/shipping-returns" className="text-brand-400 hover:text-brand-300">Shipping &amp; returns</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
