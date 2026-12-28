import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description: "Delivery timelines, charges, Cash on Delivery and the TechStore returns policy.",
  alternates: { canonical: "/shipping-returns" },
};

export default function ShippingReturnsPage() {
  return (
    <InfoPage
      eyebrow="Help"
      title="Shipping & returns"
      intro="How your order reaches you, what it costs, and what to do if something isn't right."
    >
      <InfoSection title="Delivery">
        <p>
          We deliver across India. Enter your pincode on any product page to see
          whether we serve your area and the estimated delivery time — metro
          pincodes are fastest, remote areas take a little longer.
        </p>
        <p>Delivery is free on orders over ₹499. A delivery charge is shown in your cart for smaller orders.</p>
      </InfoSection>
      <InfoSection title="Cash on Delivery">
        <p>
          Cash on Delivery is available for most pincodes. Where it isn&apos;t,
          checkout will tell you before you place the order and you can pay online instead.
        </p>
      </InfoSection>
      <InfoSection title="Returns">
        <p>
          You can request a return within 7 days of delivery if the product is
          damaged, defective or not what you ordered. Items must be unused and in
          their original packaging with all accessories.
        </p>
        <p>
          Refunds go back to the original payment method once the returned item
          has been checked. For Cash on Delivery orders we&apos;ll ask for bank details.
        </p>
      </InfoSection>
      <InfoSection title="Need a hand?">
        <p>
          Track an order from{" "}
          <Link href="/account/orders" className="text-brand-400 hover:text-brand-300">Your orders</Link>, or{" "}
          <Link href="/contact" className="text-brand-400 hover:text-brand-300">contact us</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
