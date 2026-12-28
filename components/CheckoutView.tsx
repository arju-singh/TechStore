"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/authClient";
import { formatINR } from "@/lib/format";
import type { DeliveryEstimate } from "@/lib/delivery";

const INITIAL_ADDRESS = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

const RAZORPAY_SRC = "https://checkout.razorpay.com/v1/checkout.js";

/** Load the Razorpay checkout script once, resolving when it's ready. */
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).Razorpay) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SRC}"]`
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("script failed")));
      return;
    }
    const s = document.createElement("script");
    s.src = RAZORPAY_SRC;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay."));
    document.body.appendChild(s);
  });
}

export default function CheckoutView({
  gateways,
}: {
  gateways: { razorpay: boolean; stripe: boolean };
}) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, pricedItems, totals, ready, clear, couponCode, hasBlockingIssue } =
    useCart();

  const isWholesaler = Boolean(user?.isWholesaler);
  const [address, setAddress] = useState(INITIAL_ADDRESS);
  const [payment, setPayment] = useState<"cod" | "razorpay" | "stripe" | "credit">(
    "cod"
  );
  const [poNumber, setPoNumber] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<DeliveryEstimate | null>(null);

  // Require login to check out.
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/checkout");
    }
  }, [authLoading, user, router]);

  // Look up delivery serviceability whenever a full pincode is entered.
  useEffect(() => {
    const pin = address.pincode.trim();
    if (!/^\d{6}$/.test(pin)) {
      setDelivery(null);
      return;
    }
    let active = true;
    fetch(`/api/delivery?pincode=${pin}`)
      .then((r) => r.json())
      .then((d: DeliveryEstimate) => active && setDelivery(d))
      .catch(() => active && setDelivery(null));
    return () => {
      active = false;
    };
  }, [address.pincode]);

  // If the pincode is COD-unavailable, fall back to whichever online gateway is
  // configured (Razorpay preferred for India, else Stripe).
  useEffect(() => {
    if (delivery && !delivery.codAvailable && payment === "cod") {
      const fallback = gateways.razorpay
        ? "razorpay"
        : gateways.stripe
        ? "stripe"
        : null;
      if (fallback) setPayment(fallback);
    }
  }, [delivery, payment, gateways]);

  // Prefill the recipient name from the account.
  useEffect(() => {
    if (user) setAddress((a) => (a.fullName ? a : { ...a, fullName: user.name }));
  }, [user]);

  if (authLoading || !ready || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-white/40 sm:px-6">
        Loading checkout…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-white">Your cart is empty</h1>
        <p className="mt-2 text-sm text-white/50">
          Add something to your cart before checking out.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-brand-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-brand-300"
        >
          Browse products
        </Link>
      </div>
    );
  }

  function set(field: keyof typeof INITIAL_ADDRESS) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setAddress((a) => ({ ...a, [field]: e.target.value }));
  }

  async function submitOrder(
    method: "cod" | "razorpay" | "stripe" | "credit" | "quote"
  ) {
    setError(null);
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
          address,
          paymentMethod: method,
          couponCode: couponCode ?? "",
          poNumber: poNumber.trim(),
          // Guards against a duplicate order if the request is retried.
          idempotencyKey:
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `${user?.id ?? "u"}-${totals.grandTotal}-${totals.count}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Could not place order.");

      // Stripe hosted Checkout: the order is pending; hand off to Stripe's page.
      // It's marked paid by the webhook, and the shopper returns to the order.
      if (method === "stripe") {
        if (!data.stripe?.checkoutUrl) {
          throw new Error("Could not start card payment. Please try again.");
        }
        clear();
        window.location.href = data.stripe.checkoutUrl;
        return;
      }
      // COD / credit / quote all complete server-side; only razorpay needs the modal.
      if (method !== "razorpay") {
        clear();
        router.push(`/order/${data.order.id}?placed=1`);
        return;
      }
      await payWithRazorpay(data.order, data.razorpay);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place order.");
      setPlacing(false);
    }
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    await submitOrder(payment);
  }

  async function payWithRazorpay(
    order: { id: string },
    rzp: { orderId: string; keyId: string; amount: number; currency: string }
  ) {
    await loadRazorpayScript();
    const RazorpayCtor = (window as any).Razorpay;
    if (!RazorpayCtor) throw new Error("Could not load the payment gateway.");

    const rz = new RazorpayCtor({
      key: rzp.keyId,
      amount: rzp.amount,
      currency: rzp.currency,
      name: "TechStore",
      description: `Order ${order.id.slice(-8)}`,
      order_id: rzp.orderId,
      prefill: {
        name: address.fullName,
        contact: address.phone,
        email: user?.email,
      },
      theme: { color: "#1f47f5" },
      handler: async (resp: any) => {
        try {
          const vres = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: order.id,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            }),
          });
          const vdata = await vres.json().catch(() => ({}));
          if (!vres.ok) throw new Error(vdata?.error || "Payment verification failed.");
          clear();
          router.push(`/order/${order.id}?placed=1`);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Payment verification failed.");
          setPlacing(false);
        }
      },
      modal: {
        ondismiss: () => {
          setError("Payment cancelled. Your order is saved as pending — you can retry from your orders.");
          setPlacing(false);
        },
      },
    });
    rz.on("payment.failed", (resp: any) => {
      setError(resp?.error?.description || "Payment failed. Please try again.");
      setPlacing(false);
    });
    rz.open();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-white sm:text-3xl">Checkout</h1>

      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-3">
        {/* Address + payment */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
            <h2 className="text-lg font-bold text-white">Delivery address</h2>
            {error && (
              <div className="mt-4 rounded-lg bg-red-400/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={address.fullName} onChange={set("fullName")} autoComplete="name" />
              <Field label="Mobile number" value={address.phone} onChange={set("phone")} autoComplete="tel" placeholder="10-digit number" inputMode="numeric" />
              <Field label="Address (house, street)" value={address.line1} onChange={set("line1")} autoComplete="address-line1" className="sm:col-span-2" />
              <Field label="Apartment, landmark (optional)" value={address.line2} onChange={set("line2")} autoComplete="address-line2" required={false} className="sm:col-span-2" />
              <Field label="City" value={address.city} onChange={set("city")} autoComplete="address-level2" />
              <Field label="State" value={address.state} onChange={set("state")} autoComplete="address-level1" />
              <Field label="Pincode" value={address.pincode} onChange={set("pincode")} autoComplete="postal-code" placeholder="6-digit pincode" inputMode="numeric" />
            </div>

            {delivery && (
              <div
                className={`mt-4 rounded-lg px-3 py-2 text-sm ${
                  delivery.serviceable
                    ? "bg-green-400/10 text-green-300"
                    : "bg-red-400/10 text-red-400"
                }`}
              >
                {delivery.serviceable ? (
                  <>
                    ✓ Delivers in {delivery.etaDays}–{delivery.etaDays + 1} business days
                    {delivery.codAvailable ? "." : " · Prepaid only (no COD here)."}
                  </>
                ) : (
                  delivery.message
                )}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
            <h2 className="text-lg font-bold text-white">Payment method</h2>
            <div className="mt-4 space-y-3">
              {gateways.razorpay && (
                <PaymentOption
                  value="razorpay"
                  checked={payment === "razorpay"}
                  onSelect={() => setPayment("razorpay")}
                  title="Pay online — UPI & more"
                  subtitle="UPI, cards, netbanking & wallets via Razorpay."
                />
              )}
              {gateways.stripe && (
                <PaymentOption
                  value="stripe"
                  checked={payment === "stripe"}
                  onSelect={() => setPayment("stripe")}
                  title="Pay by card"
                  subtitle="Credit or debit card via Stripe's secure checkout."
                />
              )}
              <PaymentOption
                value="cod"
                checked={payment === "cod"}
                onSelect={() => setPayment("cod")}
                title="Cash on Delivery"
                subtitle="Pay in cash when your order arrives."
                disabled={Boolean(delivery && !delivery.codAvailable)}
                disabledNote="Not available for this pincode"
              />
              {isWholesaler && (
                <PaymentOption
                  value="credit"
                  checked={payment === "credit"}
                  onSelect={() => setPayment("credit")}
                  title="Credit — Net 30"
                  subtitle="Approved wholesale accounts: pay within 30 days against an invoice."
                />
              )}
            </div>

            {isWholesaler && (
              <div className="mt-4">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-white/70">
                    PO number <span className="font-normal text-white/40">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    placeholder="Your purchase-order reference"
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:bg-white/[0.02] focus:ring-2 focus:ring-blue-400/20"
                  />
                </label>
              </div>
            )}
          </section>
        </div>

        {/* Summary */}
        <aside>
          <div className="sticky top-40 rounded-xl border border-white/10 bg-white/[0.02] p-5">
            <h2 className="text-lg font-bold text-white">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {pricedItems.map((i) => (
                <li key={i.slug} className="flex justify-between gap-3 text-sm">
                  <span className="text-white/60">
                    {i.name} <span className="text-white/40">× {i.qty}</span>
                    {i.unitSavings > 0 && (
                      <span className="ml-1 rounded bg-emerald-400/10 px-1 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {formatINR(i.unitPrice)}/unit
                      </span>
                    )}
                  </span>
                  <span className="whitespace-nowrap font-medium text-white/80">
                    {formatINR(i.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            {hasBlockingIssue && (
              <p className="mt-3 rounded-md bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-300">
                Some items are below their wholesale minimum. Adjust quantities in
                your cart to continue.
              </p>
            )}
            <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
              <Row label={`Subtotal (${totals.count} items)`} value={formatINR(totals.subtotal)} />
              {totals.savings > 0 && (
                <Row label="Discount" value={`− ${formatINR(totals.savings)}`} valueClass="text-green-300" />
              )}
              {totals.couponDiscount > 0 && (
                <Row
                  label={`Coupon (${couponCode})`}
                  value={`− ${formatINR(totals.couponDiscount)}`}
                  valueClass="text-green-300"
                />
              )}
              <Row
                label="Delivery"
                value={totals.deliveryFee === 0 ? "FREE" : formatINR(totals.deliveryFee)}
                valueClass={totals.deliveryFee === 0 ? "text-green-300" : ""}
              />
            </dl>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-base font-semibold text-white">Total</span>
              <span className="text-xl font-bold text-white">
                {formatINR(totals.grandTotal)}
              </span>
            </div>
            <button
              type="submit"
              disabled={placing || hasBlockingIssue}
              className="mt-5 w-full rounded-lg bg-brand-400 px-6 py-3 text-sm font-semibold text-black hover:bg-brand-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {placing
                ? "Processing…"
                : payment === "razorpay" || payment === "stripe"
                ? `Pay ${formatINR(totals.grandTotal)}`
                : payment === "credit"
                ? "Place order on credit"
                : "Place order"}
            </button>

            {isWholesaler && (
              <button
                type="button"
                onClick={() => submitOrder("quote")}
                disabled={placing || hasBlockingIssue}
                className="mt-2 w-full rounded-lg border border-blue-400/30 bg-blue-400/10 px-6 py-2.5 text-sm font-semibold text-blue-300 hover:bg-blue-400/10 disabled:opacity-60"
              >
                Request a quote instead
              </button>
            )}

            <Link
              href="/cart"
              className="mt-2 block text-center text-sm font-medium text-brand-400 hover:underline"
            >
              Back to cart
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  className = "",
  required = true,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  inputMode?: "numeric" | "text";
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-medium text-white/70">{label}</span>
      <input
        type="text"
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:bg-white/[0.02] focus:ring-2 focus:ring-brand-400/20"
      />
    </label>
  );
}

function PaymentOption({
  value,
  checked,
  onSelect,
  title,
  subtitle,
  disabled = false,
  disabledNote,
}: {
  value: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
  disabled?: boolean;
  disabledNote?: string;
}) {
  return (
    <label
      className={`flex items-center gap-3 rounded-lg border p-4 transition ${
        disabled
          ? "cursor-not-allowed border-white/10 bg-white/5 opacity-60"
          : checked
          ? "cursor-pointer border-brand-400/40 bg-brand-400/10"
          : "cursor-pointer border-white/10 hover:bg-white/5"
      }`}
    >
      <input
        type="radio"
        name="payment"
        value={value}
        checked={checked}
        onChange={onSelect}
        disabled={disabled}
        className="h-4 w-4 accent-brand-400"
      />
      <span>
        <span className="block text-sm font-semibold text-white/80">{title}</span>
        <span className="block text-xs text-white/50">
          {disabled && disabledNote ? disabledNote : subtitle}
        </span>
      </span>
    </label>
  );
}

function Row({
  label,
  value,
  valueClass = "",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-white/50">{label}</dt>
      <dd className={`font-medium text-white/80 ${valueClass}`}>{value}</dd>
    </div>
  );
}
