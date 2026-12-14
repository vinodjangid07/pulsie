"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePage } from "@/components/motion/MotionEngine";
import { ease, isTouch, onScroll, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

interface HeroQrSpecimenProps {
  bits: string;
  size: number;
}

function isFinderCell(row: number, col: number, size: number): boolean {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= size - 7) ||
    (row >= size - 7 && col < 7)
  );
}

export function HeroQrSpecimen({ bits, size }: HeroQrSpecimenProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pingLabel, setPingLabel] = useState(false);

  const stateRef = useRef({
    introProgress: 0,
    scanProgress: 0,
    scanActive: false,
    pointerX: -1,
    pointerY: -1,
    targetX: -1,
    targetY: -1,
    hoverStrength: 0,
    targetHover: 0,
    scrollVelocity: 0,
    width: 0,
    dpr: 1,
  });

  const scanTweenRef = useRef<gsap.core.Tween | null>(null);
  const pingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      scanTweenRef.current?.kill();
      if (pingTimeoutRef.current) clearTimeout(pingTimeoutRef.current);
    };
  }, []);

  const triggerScanPing = () => {
    setPingLabel(true);
    if (pingTimeoutRef.current) clearTimeout(pingTimeoutRef.current);
    pingTimeoutRef.current = setTimeout(() => setPingLabel(false), 2100);

    if (prefersReducedMotion()) return;

    const st = stateRef.current;
    scanTweenRef.current?.kill();
    st.scanProgress = 0;
    st.scanActive = true;
    scanTweenRef.current = gsap.to(st, {
      scanProgress: 1,
      duration: 0.78,
      ease: ease.out,
      onComplete: () => {
        st.scanActive = false;
        st.scanProgress = 0;
      },
    });
  };

  usePage(({ intro }) => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const st = stateRef.current;
    const reduced = prefersReducedMotion();
    const touchDevice = isTouch();
    const centerIndex = (size - 1) / 2;
    const alignCoord = size - 7;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(120, Math.round(rect.width));
      if (st.width !== w || st.dpr !== dpr) {
        st.width = w;
        st.dpr = dpr;
        canvas.width = w * dpr;
        canvas.height = w * dpr;
      }
    };

    const drawFrame = (timeSec: number) => {
      if (!st.width) syncCanvasSize();
      const W = st.width;
      const dpr = st.dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, W);

      const pad = Math.round(W * 0.085);
      const gridSpan = W - pad * 2;
      const cell = gridSpan / size;

      // Corner registration crop marks around the quiet zone
      const apertureExpand = reduced ? 0 : st.hoverStrength * 3.5;
      const cropPad = Math.max(4, pad - 5 - apertureExpand);
      const cropLen = Math.max(7, Math.round(cell * 1.25));
      const cMin = cropPad;
      const cMax = W - cropPad;

      ctx.strokeStyle = `rgba(14, 14, 14, ${0.22 + st.hoverStrength * 0.24})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(cMin, cMin + cropLen);
      ctx.lineTo(cMin, cMin);
      ctx.lineTo(cMin + cropLen, cMin);
      ctx.moveTo(cMax - cropLen, cMin);
      ctx.lineTo(cMax, cMin);
      ctx.lineTo(cMax, cMin + cropLen);
      ctx.moveTo(cMax, cMax - cropLen);
      ctx.lineTo(cMax, cMax);
      ctx.lineTo(cMax - cropLen, cMax);
      ctx.moveTo(cMin + cropLen, cMax);
      ctx.lineTo(cMin, cMax);
      ctx.lineTo(cMin, cMax - cropLen);
      ctx.stroke();

      // Double-beat heartbeat rhythm (~2.35s cycle)
      const cycle = timeSec % 2.35;
      const beat1 = cycle < 0.28 ? Math.sin((cycle / 0.28) * Math.PI) : 0;
      const beat2 =
        cycle >= 0.34 && cycle < 0.62
          ? Math.sin(((cycle - 0.34) / 0.28) * Math.PI) * 0.62
          : 0;
      const beatEnergy = reduced ? 0 : Math.max(beat1, beat2);
      const waveRadius = reduced ? -1 : cycle * 1.35;

      const focalR = cell * 3.8;
      const scanY = pad + st.scanProgress * gridSpan;

      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const active = bits.charCodeAt(row * size + col) === 49;
          const baseX = pad + (col + 0.5) * cell;
          const baseY = pad + (row + 0.5) * cell;

          const diagNorm = (row + col) / ((size - 1) * 2);
          const cellIntro = reduced
            ? 1
            : Math.min(1, Math.max(0, (st.introProgress - diagNorm * 0.42) / 0.58));

          if (!active) {
            if (cellIntro > 0.25) {
              ctx.fillStyle = `rgba(14, 14, 14, ${0.065 * cellIntro})`;
              ctx.beginPath();
              ctx.arc(baseX, baseY, Math.max(0.75, cell * 0.11), 0, Math.PI * 2);
              ctx.fill();
            }
            continue;
          }

          const finder = isFinderCell(row, col, size);
          const isHeartCore = row === alignCoord && col === alignCoord;

          let drawX = baseX;
          let drawY = baseY;
          let scale = finder ? 0.94 : 0.84;
          let crimsonMix = isHeartCore ? 0.35 + beatEnergy * 0.65 : 0;

          if (!reduced) {
            scale *= 0.25 + 0.75 * cellIntro;

            if (!finder) {
              const normDist =
                Math.hypot(col - centerIndex, row - centerIndex) / (size * 0.71);
              const waveDist = Math.abs(normDist - waveRadius * 0.55);
              if (waveDist < 0.2 && cycle < 1.25) {
                const crest = (1 - waveDist / 0.2) * (1 - cycle / 1.25);
                scale += crest * 0.14;
              }
            }

            if (st.hoverStrength > 0.01 && st.pointerX >= 0) {
              const dx = baseX - st.pointerX;
              const dy = baseY - st.pointerY;
              const dist = Math.hypot(dx, dy);
              if (dist < focalR) {
                const influence = (1 - dist / focalR) * st.hoverStrength;
                scale = Math.min(1.02, scale + influence * 0.16);
                if (!finder && dist > 1) {
                  const push = influence * cell * 0.16;
                  drawX += (dx / dist) * push;
                  drawY += (dy / dist) * push;
                }
              }
            }

            if (st.scrollVelocity > 0.01 && !finder) {
              const phase = Math.sin(row * 0.35 - timeSec * 7);
              scale = Math.min(1.0, scale + phase * st.scrollVelocity * 0.07);
            }

            if (st.scanActive) {
              const bandDist = Math.abs(baseY - scanY);
              if (bandDist < cell * 2.2) {
                const focus = 1 - bandDist / (cell * 2.2);
                scale = Math.min(1.04, scale + focus * 0.18);
                if (!finder) {
                  crimsonMix = Math.max(crimsonMix, focus * 0.85);
                }
              }
            }
          }

          const side = cell * scale;
          const r = side * (finder ? 0.16 : 0.22);

          if (crimsonMix > 0.08 && !reduced) {
            const rCh = Math.round(14 + (214 - 14) * crimsonMix);
            const gCh = Math.round(14 + (31 - 14) * crimsonMix);
            const bCh = Math.round(14 + (31 - 14) * crimsonMix);
            ctx.fillStyle = `rgb(${rCh}, ${gCh}, ${bCh})`;
          } else {
            ctx.fillStyle = isHeartCore && reduced ? "#D61F1F" : "#0E0E0E";
          }

          ctx.beginPath();
          ctx.roundRect(drawX - side / 2, drawY - side / 2, side, side, r);
          ctx.fill();
        }
      }

      if (!reduced && st.scanActive) {
        ctx.strokeStyle = "rgba(214, 31, 31, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad - 2, scanY - 4);
        ctx.lineTo(pad + gridSpan + 2, scanY - 4);
        ctx.stroke();

        ctx.strokeStyle = "rgba(214, 31, 31, 0.85)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pad - 4, scanY);
        ctx.lineTo(pad + gridSpan + 4, scanY);
        ctx.stroke();
      }
    };

    const ro = new ResizeObserver(() => {
      syncCanvasSize();
      if (reduced) drawFrame(0);
    });
    ro.observe(canvas);
    syncCanvasSize();

    if (reduced) {
      st.introProgress = 1;
      drawFrame(0);
      return () => ro.disconnect();
    }

    st.introProgress = 0;
    intro.to(
      st,
      {
        introProgress: 1,
        duration: 0.95,
        ease: ease.out,
      },
      0.06
    );

    const onPointerMove = (e: PointerEvent) => {
      if (touchDevice) return;
      const r = canvas.getBoundingClientRect();
      st.targetX = e.clientX - r.left;
      st.targetY = e.clientY - r.top;
      if (st.pointerX < 0) {
        st.pointerX = st.targetX;
        st.pointerY = st.targetY;
      }
      st.targetHover = 1;
    };

    const onPointerLeave = () => {
      st.targetHover = 0;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const offScroll = onScroll(({ velocity }) => {
      st.scrollVelocity = Math.min(1, Math.abs(velocity) * 0.08);
    });

    const tick = (timeSec: number) => {
      const r = gsap.ticker.deltaRatio();
      const lerpK = 1 - Math.pow(0.84, r);
      st.hoverStrength += (st.targetHover - st.hoverStrength) * lerpK;
      if (st.targetX >= 0) {
        st.pointerX += (st.targetX - st.pointerX) * lerpK;
        st.pointerY += (st.targetY - st.pointerY) * lerpK;
      }
      st.scrollVelocity *= Math.pow(0.9, r);
      drawFrame(timeSec);
    };

    const trig = ScrollTrigger.create({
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

    if (trig.isActive) {
      gsap.ticker.add(tick);
    }
    drawFrame(0);

    return () => {
      gsap.ticker.remove(tick);
      trig.kill();
      offScroll();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      ro.disconnect();
    };
  });

  return (
    <div ref={wrapRef} className="w-full select-none">
      <button
        type="button"
        onClick={triggerScanPing}
        aria-label="Interactive Pulsie Level H QR specimen. Activate to run a simulated optical scan sweep."
        className="group block w-full cursor-pointer rounded-xl text-left focus-visible:outline-2 focus-visible:outline-[#D61F1F] focus-visible:outline-offset-4"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block aspect-square w-full transition-transform duration-300 ease-out group-active:scale-[0.985]"
        />
      </button>

      <div className="mt-2.5 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 text-[11px] sm:text-xs text-[#575752] tabular">
        <span>35 mm Level H matrix</span>
        <span>{pingLabel ? "Short link resolved" : "30% scratch recovery"}</span>
      </div>
    </div>
  );
}
