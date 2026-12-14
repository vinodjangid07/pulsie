"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { boot, cleanup, enter, leave, onPage, type PageFn } from "@/lib/motion";

export function MotionEngine() {
  const router = useRouter();
  const pathname = usePathname();
  const mode = useRef<"idle" | "push" | "pop">("idle");
  const leftByCurtain = useRef(false);
  const failsafeTimer = useRef<number | null>(null);
  const first = useRef(true);

  useEffect(() => {
    void boot();
  }, []);

  useEffect(() => {
    const clearFailsafe = () => {
      if (failsafeTimer.current !== null) {
        window.clearTimeout(failsafeTimer.current);
        failsafeTimer.current = null;
      }
    };

    const onClick = async (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = (e.target as Element).closest("a");
      if (
        !anchor ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition")
      ) {
        return;
      }

      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname ||
        url.pathname.startsWith("/t/")
      ) {
        return;
      }

      e.preventDefault();
      if (mode.current !== "idle") return;
      mode.current = "push";
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      await leave();
      leftByCurtain.current = true;
      cleanup();
      router.push(href, { scroll: false });

      // Recover if a redirected route stays on the same pathname or stalls.
      clearFailsafe();
      failsafeTimer.current = window.setTimeout(() => {
        failsafeTimer.current = null;
        if (mode.current === "push" && leftByCurtain.current) {
          mode.current = "idle";
          leftByCurtain.current = false;
          void enter({ transition: true, scrollTop: false });
        }
      }, 1400);
    };

    const onPop = () => {
      mode.current = "pop";
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      clearFailsafe();
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, [router]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    if (failsafeTimer.current !== null) {
      window.clearTimeout(failsafeTimer.current);
      failsafeTimer.current = null;
    }

    const pop = mode.current === "pop";
    const shouldRevealCurtain = leftByCurtain.current && !pop;
    mode.current = "idle";
    leftByCurtain.current = false;
    void enter({ transition: shouldRevealCurtain, scrollTop: !pop });
  }, [pathname]);

  return null;
}

export function usePage(fn: PageFn) {
  useEffect(() => {
    return onPage(fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
