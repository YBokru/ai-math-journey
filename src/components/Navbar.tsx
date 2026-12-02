"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("activeStudentId");
    localStorage.removeItem("activeStudentName");
    router.push("/login");
  };

  const linkClass = (path: string) =>
    `px-3 py-1.5 rounded-full text-sm font-semibold transition ${
      pathname === path
        ? "bg-indigo-600 text-white"
        : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
    }`;

  return (
    <nav className="w-full bg-white/90 backdrop-blur border-b border-sky-100 sticky top-0 z-20">
      <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="text-lg font-extrabold text-indigo-700 flex items-center gap-1.5"
        >
          <span>🚀</span>
          <span>AI Math Journey</span>
        </Link>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link href="/" className={linkClass("/")}>
            Practice
          </Link>
          <Link href="/diagnostic" className={linkClass("/diagnostic")}>
            Check-In
          </Link>
          <span className="text-slate-300 mx-1">|</span>
          <Link href="/parent" className={linkClass("/parent")}>
            Parent Area
          </Link>
          <Link href="/setup" className={linkClass("/setup")}>
            Setup
          </Link>

          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="ml-1 px-3 py-1.5 rounded-full text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <Link
              href="/login"
              className="ml-1 px-3 py-1.5 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
