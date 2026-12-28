import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <span className="eyebrow">Error 404</span>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        We can&apos;t find that page
      </h1>
      <p className="mt-4 text-sm text-white/50">
        The page or product you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/products" className="btn-ghost">Browse products</Link>
      </div>
    </div>
  );
}
