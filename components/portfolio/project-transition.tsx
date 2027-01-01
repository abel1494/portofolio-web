"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";

const TRANSITION_EVENT = "portfolio:project-transition";

interface RectSnapshot {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TransitionDetail {
  href: string;
  title: string;
  imageUrl?: string | null;
  mode: "open" | "close";
  rect?: RectSnapshot;
}

interface ActiveTransition extends TransitionDetail {
  key: number;
  viewport: { width: number; height: number };
}

function pathnameOf(href: string) {
  return href.split(/[?#]/)[0] || "/";
}

function emitTransition(detail: TransitionDetail) {
  window.dispatchEvent(new CustomEvent<TransitionDetail>(TRANSITION_EVENT, { detail }));
}

interface ProjectTransitionLinkProps {
  href: string;
  title: string;
  imageUrl?: string | null;
  mode?: "open" | "close";
  className?: string;
  children: ReactNode;
}

export function ProjectTransitionLink({
  href,
  title,
  imageUrl,
  mode = "open",
  className,
  children,
}: ProjectTransitionLinkProps) {
  const prefersReducedMotion = useReducedMotion();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      prefersReducedMotion ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    emitTransition({
      href,
      title,
      imageUrl,
      mode,
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
    });
  }

  return (
    <Link href={href} className={className} onClick={handleClick} prefetch={mode === "open"}>
      {children}
    </Link>
  );
}

export function ProjectTransitionOverlay() {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [active, setActive] = useState<ActiveTransition | null>(null);
  const [visible, setVisible] = useState(false);
  const timersRef = useRef<number[]>([]);
  const closingShellRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function clearTimers() {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    }

    function handleTransition(event: Event) {
      const detail = (event as CustomEvent<TransitionDetail>).detail;
      clearTimers();

      const shell = closingShellRef.current;
      if (shell) {
        shell.classList.remove("is-closing");
        closingShellRef.current = null;
      }

      setActive({
        ...detail,
        key: Date.now(),
        viewport: { width: window.innerWidth, height: window.innerHeight },
      });
      setVisible(true);

      const pushTimer = window.setTimeout(
        () => router.push(detail.href),
        detail.mode === "open" ? 240 : 210,
      );
      const failSafeTimer = window.setTimeout(() => {
        setVisible(false);
        closingShellRef.current?.classList.remove("is-closing");
        closingShellRef.current = null;
      }, 1800);
      timersRef.current.push(pushTimer, failSafeTimer);

      if (detail.mode === "close") {
        const projectShell = document.querySelector<HTMLElement>("[data-project-shell]");
        if (projectShell) {
          closingShellRef.current = projectShell;
          projectShell.classList.add("is-closing");
        }
      }
    }

    window.addEventListener(TRANSITION_EVENT, handleTransition);
    return () => {
      window.removeEventListener(TRANSITION_EVENT, handleTransition);
      clearTimers();
      closingShellRef.current?.classList.remove("is-closing");
    };
  }, [router]);

  useEffect(() => {
    if (!active || !visible) return;
    if (pathname !== pathnameOf(active.href)) return;

    const timer = window.setTimeout(() => setVisible(false), 150);
    return () => window.clearTimeout(timer);
  }, [active, pathname, visible]);

  const panelStart = active
    ? (active.rect ?? {
        top: active.viewport.height / 2 - 170,
        left: active.viewport.width / 2 - 270,
        width: 540,
        height: 340,
      })
    : null;

  const isMobile = active ? active.viewport.width < 768 : false;
  const panelEnd = active
    ? isMobile
      ? { top: 0, left: 0, width: active.viewport.width, height: active.viewport.height }
      : {
          top: 18,
          left: 18,
          width: active.viewport.width - 36,
          height: active.viewport.height - 36,
        }
    : null;

  return (
    <AnimatePresence onExitComplete={() => setActive(null)}>
      {visible && active && panelStart && panelEnd ? (
        <motion.div
          key={active.key}
          className="fixed inset-0 z-[100]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }}
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-[rgba(8,11,19,0.55)] backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.28, ease: "easeOut" } }}
          />

          {active.mode === "open" ? (
            <motion.div
              aria-hidden="true"
              className="fixed z-10 overflow-hidden border border-[rgba(255,45,117,0.45)] bg-ink-low shadow-[0_28px_90px_rgba(0,0,0,0.58),0_0_60px_rgba(255,45,117,0.18)]"
              initial={{
                top: panelStart.top,
                left: panelStart.left,
                width: panelStart.width,
                height: panelStart.height,
                borderRadius: 24,
                opacity: 0.96,
              }}
              animate={{
                top: panelEnd.top,
                left: panelEnd.left,
                width: panelEnd.width,
                height: panelEnd.height,
                borderRadius: isMobile ? 0 : 28,
                opacity: 1,
                transition: { type: "spring", stiffness: 270, damping: 28, mass: 0.8 },
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-ink-high to-ink-low">
                <img
                  src="/assets/logo-as.png"
                  alt=""
                  className="neon-glow-subtle h-20 w-20 rounded-2xl object-contain"
                />
              </div>
              {active.imageUrl ? (
                <img
                  src={active.imageUrl}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                  className="relative h-full w-full object-cover"
                  draggable={false}
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 md:inset-x-8 md:bottom-8">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-pink-soft">
                    Opening project
                  </span>
                  <span className="text-balance text-lg font-semibold leading-tight text-mist md:text-2xl">
                    {active.title}
                  </span>
                </div>
              </div>
            </motion.div>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
