"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { portfolioApi } from "@/lib/portfolio-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("alsyaabellaaa@gmail.com");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    portfolioApi<{ user: { email: string } }>("/api/admin/me")
      .then(() => router.replace("/admin"))
      .catch(() => undefined);
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await portfolioApi<{ user: { email: string } }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="portfolio-root relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="ambient-orb-sakura absolute -top-24 left-[15%] h-[480px] w-[480px] rounded-full" />
        <div className="ambient-orb-plum absolute -bottom-24 right-[15%] h-[520px] w-[520px] rounded-full" />
      </div>

      <main className="flex w-full max-w-md flex-col items-center gap-6">
        <section className="liquid-glass-sakura flex w-full flex-col gap-6 rounded-[24px] p-8">
          <header className="flex flex-col items-center gap-2 text-center">
            <div className="inline-flex items-center gap-2">
              <img
                src="/assets/logo-as.png"
                alt="AS Sakura Neural logo"
                width={56}
                height={56}
                className="neon-glow-subtle h-14 w-14 rounded-2xl object-cover"
              />
              <h1 className="text-2xl font-semibold leading-8 text-mist">Alsyabella CMS</h1>
            </div>
            <p className="text-[13px] leading-5 text-muted">
              Sign in to manage portfolio projects and media
            </p>
          </header>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {error ? (
              <div
                role="alert"
                className="rounded-[12px] border border-sakura/40 bg-sakura/10 px-3 py-2.5 text-[13px] leading-5 text-pink-soft"
              >
                {error}
              </div>
            ) : null}

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Email</span>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="alsyaabellaaa@gmail.com"
                required
                autoComplete="username"
                className="glass-input w-full rounded-[12px] px-4 py-3 text-[15px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Password</span>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                required
                autoComplete="current-password"
                className="glass-input w-full rounded-[12px] px-4 py-3 text-[15px]"
              />
            </label>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="sakura-pill-btn inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-medium text-ink transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing in…" : "Sign In"}
              </button>
            </div>
          </form>
        </section>

        <a href="/" className="text-sm font-medium text-pink-soft hover:text-pink-light hover:underline">
          ← Back to Portfolio
        </a>
      </main>
    </div>
  );
}
