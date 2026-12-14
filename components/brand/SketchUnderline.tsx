"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { usePage } from "@/components/motion/MotionEngine";
import { ease, prefersReducedMotion } from "@/lib/motion";

interface SketchUnderlineProps {
  children: ReactNode;
  className?: string;
}

export function SketchUnderline({ children, className = "" }: SketchUnderlineProps) {
  const pathMainRef = useRef<SVGPathElement>(null);
  const pathAccentRef = useRef<SVGPathElement>(null);

  usePage(({ intro }) => {
    const p1 = pathMainRef.current;
    const p2 = pathAccentRef.current;
    if (!p1 || !p2) return;

    const len1 = p1.getTotalLength();
    const len2 = p2.getTotalLength();

    if (prefersReducedMotion()) {
      gsap.set([p1, p2], { strokeDasharray: "none", strokeDashoffset: 0 });
      return;
    }

    gsap.set(p1, { strokeDasharray: len1, strokeDashoffset: len1 });
    gsap.set(p2, { strokeDasharray: len2, strokeDashoffset: len2 });

    intro.to(
      p1,
      { strokeDashoffset: 0, duration: 0.75, ease: ease.out },
      0.22
    );
    intro.to(
      p2,
      { strokeDashoffset: 0, duration: 0.55, ease: ease.out },
      0.42
    );
  });

  return (
    <span className={`relative inline-block whitespace-nowrap ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 240 24"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.16em] left-[-2%] h-[0.24em] w-[104%]"
      >
        <path
          ref={pathMainRef}
          d="M4 13.5C58 7.5 138 6.5 236 11"
          stroke="#D61F1F"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          ref={pathAccentRef}
          d="M28 19.5C92 14.5 162 14 218 16.5"
          stroke="#D61F1F"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
      </svg>
    </span>
  );
}
