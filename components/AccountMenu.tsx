"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/authClient";

const itemCls =
  "block w-full px-4 py-2.5 text-left text-sm text-white/70 transition hover:bg-white/5 hover:text-white";

export default function AccountMenu() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (loading) {
    return <div className="h-9 w-24 animate-pulse rounded-full bg-white/5" />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-white/80 transition hover:bg-white/5 hover:text-white"
      >
        <UserIcon />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-sm font-medium text-white/80 transition hover:bg-white/5 hover:text-white"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-400 text-xs font-bold text-black">
          {initial}
        </span>
        <span className="hidden max-w-[8rem] truncate sm:inline">
          {user.name.split(" ")[0]}
        </span>
      </button>

      {open && (
        <div role="menu" className="surface absolute right-0 z-50 mt-2 w-60 overflow-hidden">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/50">{user.email}</p>
            {user.isWholesaler && (
              <span className="mt-2 inline-block rounded-full bg-brand-400/10 px-2 py-0.5 text-[11px] font-semibold text-brand-300">
                Wholesale account
              </span>
            )}
          </div>
          <Link href="/account" onClick={() => setOpen(false)} className={itemCls} role="menuitem">
            My account
          </Link>
          <Link href="/account/orders" onClick={() => setOpen(false)} className={itemCls} role="menuitem">
            Orders
          </Link>
          <Link href="/wishlist" onClick={() => setOpen(false)} className={itemCls} role="menuitem">
            Wishlist
          </Link>
          {user.isWholesaler && (
            <Link href="/wholesale" onClick={() => setOpen(false)} className={itemCls} role="menuitem">
              Wholesale portal
            </Link>
          )}
          {user.role === "admin" && (
            <Link href="/admin" onClick={() => setOpen(false)} className={itemCls} role="menuitem">
              Admin panel
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="block w-full border-t border-white/10 px-4 py-2.5 text-left text-sm text-red-400 transition hover:bg-red-500/10"
            role="menuitem"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c1.2-3.4 4-5 7.5-5s6.300 1.600 7.500 5" strokeLinecap="round" />
    </svg>
  );
}
