import Link from "next/link";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#08080a]">
      <div className="mx-auto max-w-[1500px] px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-400 text-sm font-bold text-black">T</span>
              <span>Tech<span className="text-brand-400">Store</span></span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/45">
              Genuine electronics at honest prices, delivered fast across India —
              with GST invoices and wholesale pricing for businesses.
            </p>
          </div>
          <FooterCol
            title="Shop"
            links={[
              ["All products", "/products"],
              ["Deals", "/deals"],
              ["Smartphones", "/products?category=smartphones"],
              ["Laptops", "/products?category=laptops"],
              ["Audio", "/products?category=audio"],
              ["Stores", "/stores"],
            ]}
          />
          <FooterCol
            title="Account"
            links={[
              ["Your account", "/account"],
              ["Your orders", "/account/orders"],
              ["Wishlist", "/wishlist"],
              ["Cart", "/cart"],
            ]}
          />
          <FooterCol
            title="Business"
            links={[
              ["Wholesale", "/become-a-wholesaler"],
              ["Sell on TechStore", "/vendor/apply"],
            ]}
          />
          <FooterCol
            title="Help"
            links={[
              ["Contact us", "/contact"],
              ["Shipping & returns", "/shipping-returns"],
              ["Privacy policy", "/privacy"],
              ["Terms of use", "/terms"],
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/35 sm:flex-row">
          <span>© {YEAR} TechStore. All rights reserved.</span>
          <span>Secure payments · Cash on Delivery · GST invoice on every order</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm text-white/60">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="transition hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
