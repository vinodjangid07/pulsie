"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePage } from "@/components/motion/MotionEngine";
import { onScroll, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function VitalPulseStrip() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pulsePathRef = useRef<SVGPathElement>(null);

  usePage(() => {
    const wrap = wrapRef.current;
    const pulsePath = pulsePathRef.current;
    if (!wrap || !pulsePath) return;

    if (prefersReducedMotion()) {
      gsap.set(pulsePath, { strokeDasharray: "none", strokeDashoffset: 0, opacity: 0.9 });
      return;
    }

    const totalLen = pulsePath.getTotalLength();
    const dashLen = 260;
    gsap.set(pulsePath, {
      strokeDasharray: `${dashLen} ${totalLen}`,
      strokeDashoffset: totalLen,
    });

    let offset = totalLen;
    const speed = 2.8;
    let velocityBoost = 0;

    const unsubScroll = onScroll(({ velocity }) => {
      velocityBoost = Math.min(Math.abs(velocity) * 0.14, 5.5);
    });

    const tick = () => {
      const r = gsap.ticker.deltaRatio();
      velocityBoost *= Math.pow(0.92, r);
      offset -= (speed + velocityBoost) * r;
      if (offset < -dashLen) {
        offset = totalLen;
      }
      pulsePath.style.strokeDashoffset = `${offset}`;
    };

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        if (self.isActive) {
          gsap.ticker.add(tick);
        } else {
          gsap.ticker.remove(tick);
        }
      },
    });

    if (st.isActive) {
      gsap.ticker.add(tick);
    }

    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      unsubScroll();
    };
  });

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="w-full overflow-hidden py-2 select-none"
    >
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="h-9 w-full"
        fill="none"
      >
        <path
          d="M0 24H440L464 24L480 6L498 40L514 12L528 24H1200"
          stroke="rgba(14,14,14,0.14)"
          strokeWidth="1.75"
        />
        <path
          ref={pulsePathRef}
          d="M0 24H440L464 24L480 6L498 40L514 12L528 24H1200"
          stroke="#D61F1F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
