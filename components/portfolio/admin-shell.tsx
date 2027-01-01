"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { portfolioApi } from "@/lib/portfolio-client";

const navItems = [
  { href: "/admin", icon: "folder_open", label: "Projects" },
  { href: "/admin/experience", icon: "work", label: "Experience" },
  { href: "/admin/skills", icon: "layers", label: "Tech Stack" },
  { href: "/admin/certificates", icon: "verified", label: "Certificates" },
  { href: "/admin/profile", icon: "person", label: "Profile & CV" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");

  useEffect(() => {
    portfolioApi<{ user: { email: string } }>("/api/admin/me")
      .then((response) => {
        setEmail(response.user.email);
        setChecking(false);
      })
      .catch(() => {
        router.replace("/admin/login");
      });
  }, [router]);

  async function handleLogout() {
    try {
      await portfolioApi<{ ok: boolean }>("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
    }
  }

  if (checking) {
    return (
      <div className="portfolio-root flex min-h-screen items-center justify-center">
        <div className="liquid-glass-sakura rounded-[24px] px-6 py-4 text-sm text-muted">
          Checking session…
        </div>
      </div>
    );
  }

  return (
    <div className="portfolio-root relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="ambient-orb-sakura absolute -left-32 -top-24 h-[480px] w-[480px] rounded-full" />
        <div className="ambient-orb-plum absolute -bottom-28 -right-20 h-[520px] w-[520px] rounded-full" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col gap-4 p-4 lg:flex-row lg:p-6">
        <aside className="liquid-glass-sakura flex w-full shrink-0 flex-col justify-between gap-8 rounded-[24px] p-6 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-64">
          <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
              <a href="/" className="inline-flex items-center gap-2 text-base font-semibold text-mist">
                <img
                  src="/assets/logo-as.png"
                  alt="AS Sakura Neural logo"
                  width={28}
                  height={28}
                  className="neon-glow-subtle h-7 w-7 rounded-lg object-cover"
                />
                <span>Alsyabella CMS</span>
              </a>
            </div>

            <nav aria-label="Admin navigation" className="flex flex-row flex-wrap gap-1 lg:flex-col">
              {navItems.map((item) => {
                const active =
                  item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "sakura-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-ink"
                        : "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:text-pink-soft"
                    }
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t border-line pt-4">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-pink-soft hover:text-pink-light"
            >
              View Live Site ↗
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-left text-sm font-medium text-muted transition-colors hover:text-mist"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                logout
              </span>
              <span>Log Out</span>
            </button>
            {email ? <span className="px-4 text-[11px] text-muted/70">{email}</span> : null}
          </div>
        </aside>

        <main className="flex max-w-6xl flex-1 flex-col gap-6 p-2 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
