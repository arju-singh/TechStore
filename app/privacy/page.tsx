import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What information TechStore collects, why, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Privacy policy"
      intro="This page explains what information we collect when you use TechStore, how we use it, and the choices you have."
    >
      <InfoSection title="Information we collect">
        <p>
          <strong className="text-white/80">Account details</strong> — your name, email address and a securely hashed password when you sign up.
        </p>
        <p>
          <strong className="text-white/80">Order details</strong> — delivery address, phone number, the items you buy and, for business orders, your GSTIN.
        </p>
        <p>
          <strong className="text-white/80">Business documents</strong> — if you apply for a wholesale or seller account, the documents you upload for verification.
        </p>
      </InfoSection>
      <InfoSection title="How we use it">
        <p>
          To process and deliver your orders, issue tax invoices, keep your account secure, prevent fraud, and answer your support requests. We do not sell your personal information.
        </p>
      </InfoSection>
      <InfoSection title="Payments">
        <p>
          Online payments are handled by our payment partner. Your card and bank details are entered on their secure page and are never stored on our servers.
        </p>
      </InfoSection>
      <InfoSection title="Stored on your device">
        <p>
          We use one essential cookie to keep you signed in. Your cart, wishlist, recently viewed products and recent searches are kept in your browser&apos;s local storage so they persist between visits. We do not use advertising trackers.
        </p>
      </InfoSection>
      <InfoSection title="Sharing">
        <p>
          We share only what is needed with delivery partners (name, address, phone), with the seller fulfilling your order, and with authorities where the law requires it.
        </p>
      </InfoSection>
      <InfoSection title="Your choices">
        <p>
          You can ask for a copy of your data, a correction, or deletion of your account by{" "}
          <Link href="/contact" className="text-brand-400 hover:text-brand-300">contacting us</Link>. Some records, such as tax invoices, must be kept for the period the law requires.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
