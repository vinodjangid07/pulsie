"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { useAuth } from "@/components/auth/AuthProvider";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { FloodButton, FloodLink } from "@/components/ui/FloodAction";
import { ApiClientError, fetchOwnerTag } from "@/lib/api/tag-client";
import { RESPONDER_DICTIONARIES } from "@/lib/i18n/dictionaries";
import {
  renderLockScreenWallpaper,
  type WallpaperTheme,
} from "@/lib/print/wallpaper";
import type { TagProfile } from "@/lib/types/tag";

const EN = RESPONDER_DICTIONARIES.en;

export function PrintKitClient() {
  const { user } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [tag, setTag] = useState<TagProfile | null>(null);
  const [tagUrl, setTagUrl] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [wallpaperTheme, setWallpaperTheme] = useState<WallpaperTheme>("dark");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const loaded = await fetchOwnerTag(user!);
        if (!active) return;
        setTag(loaded);
        if (loaded) {
          const url = `${window.location.origin}/t/${loaded.shortId}`;
          setTagUrl(url);
          const dataUrl = await QRCode.toDataURL(url, {
            width: 400,
            margin: 1,
            errorCorrectionLevel: "H",
            color: { dark: "#000000", light: "#FFFFFF" },
          });
          if (active) setQrDataUrl(dataUrl);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load your SOS tag for printing."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!tag || !tagUrl || !canvasRef.current) return;
    void renderLockScreenWallpaper(canvasRef.current, tag, tagUrl, wallpaperTheme);
  }, [tag, tagUrl, wallpaperTheme]);

  function handleDownloadWallpaper() {
    if (!canvasRef.current || !tag) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `pulsie-lockscreen-${tag.shortId}-${wallpaperTheme}.png`;
    link.href = dataUrl;
    link.click();
  }

  if (!user) return null;

  return (
    <div className="space-y-8 print:space-y-0">
      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <div className="rounded-2xl bg-white p-6 text-sm font-semibold text-[#9E1414]">
          {error}
        </div>
      ) : !tag ? (
        <div className="bg-white rounded-2xl p-8 space-y-4">
          <h2 className="text-base font-semibold tracking-[-0.01em]">No SOS Tag Found</h2>
          <p className="text-[13px] text-[#575752]">
            Create and save your emergency profile first before generating stickers and lock-screen wallpapers.
          </p>
          <FloodLink
            href="/dashboard"
            variant="dark"
            className="min-h-10 px-6 text-[13px] font-semibold"
          >
            Create SOS Tag
          </FloodLink>
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-[rgba(14,14,14,0.12)] pb-6 print:hidden">
            <p className="max-w-2xl text-[13px] leading-relaxed text-[#575752]">
              Encodes only{" "}
              <span className="font-semibold text-[#0E0E0E] tabular">{tagUrl}</span>{" "}
              with 30% scratch-recovery QR error correction. Print at{" "}
              <strong className="text-[#0E0E0E]">100% scale</strong> (disable fit-to-page) for exact millimeter cut lines.
            </p>
            <FloodButton
              type="button"
              variant="dark"
              onClick={() => window.print()}
              className="min-h-10 shrink-0 px-6 text-[13px] font-semibold"
            >
              Print Sticker Sheet
            </FloodButton>
          </section>

            <section className="rounded-2xl bg-white p-6 sm:p-10 print:rounded-none print:p-0">
              <div className="mb-4 hidden print:block">
                <p className="text-xs font-bold text-black tabular">
                  PULSIE SOS PRINT KIT — {tagUrl}
                </p>
              </div>

              <div className="flex flex-wrap items-start gap-8">
                {[1, 2].map((n) => (
                  <div key={`helmet-${n}`} className="space-y-2">
                    <p className="text-xs font-medium text-[#5F5F5A] print:hidden tabular">
                      Helmet Sticker #{n} (35 × 35 mm)
                    </p>
                    <div className="flex h-[35mm] w-[35mm] flex-col items-center justify-between border border-black bg-white p-[2mm] text-black">
                      <span className="w-full bg-black py-[0.5mm] text-center text-[8pt] font-bold leading-none text-white">
                        SOS MEDICAL
                      </span>
                      {qrDataUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={qrDataUrl}
                          alt="Pulsie SOS QR"
                          className="h-[21mm] w-[21mm] object-contain"
                        />
                      )}
                      <span className="text-[7pt] font-bold leading-none tabular">
                        {tag.shortId}
                      </span>
                    </div>
                  </div>
                ))}

                {[1, 2].map((n) => (
                  <div key={`phone-${n}`} className="space-y-2">
                    <p className="text-xs font-medium text-[#5F5F5A] print:hidden tabular">
                      Phone Case Sticker #{n} (45 × 45 mm)
                    </p>
                    <div className="flex h-[45mm] w-[45mm] flex-col items-center justify-between border border-black bg-white p-[2.5mm] text-black">
                      <span className="w-full bg-black py-[1mm] text-center text-[8pt] font-bold leading-none text-white">
                        SCAN IN EMERGENCY
                      </span>
                      {qrDataUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={qrDataUrl}
                          alt="Pulsie SOS QR"
                          className="h-[28mm] w-[28mm] object-contain"
                        />
                      )}
                      <span className="text-[7.5pt] font-bold leading-none tabular">
                        BLOOD: {EN.bloodGroups[tag.bloodGroup]} · {tag.shortId}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#5F5F5A] print:hidden tabular">
                    Wallet Card (85.6 × 54 mm)
                  </p>
                  <div className="flex h-[54mm] w-[85.6mm] items-center gap-[3.5mm] border border-black bg-white p-[3.5mm] text-black">
                    <div className="flex shrink-0 flex-col items-center justify-between">
                      {qrDataUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={qrDataUrl}
                          alt="Pulsie SOS QR"
                          className="h-[34mm] w-[34mm] object-contain"
                        />
                      )}
                      <span className="mt-[1mm] text-[7pt] font-bold tabular">
                        /t/{tag.shortId}
                      </span>
                    </div>

                    <div className="flex h-full min-w-0 flex-1 flex-col justify-between border-l border-black pl-[3mm]">
                      <div>
                        <span className="inline-block bg-black px-1.5 py-0.5 text-[7.5pt] font-bold text-white">
                          EMERGENCY SOS CARD
                        </span>
                        <p className="mt-1 truncate text-[11pt] font-bold leading-tight">
                          {tag.displayName}
                        </p>
                        <p className="mt-0.5 text-[10pt] font-bold tabular">
                          BLOOD: {EN.bloodGroups[tag.bloodGroup]}
                        </p>
                      </div>

                      <div className="space-y-0.5 text-[7.5pt] leading-tight">
                        {tag.visibility === "full" && tag.onBloodThinners && (
                          <p className="font-bold">ALERT: ON BLOOD THINNERS</p>
                        )}
                        {tag.visibility === "full" &&
                          (tag.allergies.length > 0 ||
                            (tag.customAllergies?.length ?? 0) > 0) && (
                            <p className="truncate font-semibold">
                              Allergy:{" "}
                              {[
                                ...tag.allergies.map((code) => EN.allergies[code]),
                                ...(tag.customAllergies ?? []),
                              ].join(", ")}
                            </p>
                          )}
                        {tag.contacts[0] && (
                          <p className="truncate font-bold tabular">
                            ICE: {tag.contacts[0].phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-[#0E0E0E] p-7 sm:p-10 text-[#F7F7F5] print:hidden">
              <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-[#1F1F1D] px-3 py-1 text-xs text-[#EAEAE6] tabular">
                      1170 × 2532 PNG
                    </span>
                    <h2 className="text-base font-semibold tracking-[-0.01em]">
                      Lock-Screen Wallpaper
                    </h2>
                    <p className="max-w-lg text-[13px] leading-relaxed text-[#A0A09A]">
                      Positions your QR code and a readable blood group + ICE line in the lower-middle safe zone below your lock-screen clock.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#A0A09A]">Wallpaper Theme</p>
                    <div className="inline-flex rounded-full bg-[#1F1F1D] p-1">
                      {(["dark", "light"] as const).map((theme) => {
                        const active = wallpaperTheme === theme;
                        return (
                          <button
                            key={theme}
                            type="button"
                            onClick={() => setWallpaperTheme(theme)}
                            className={`min-h-9 rounded-full px-4 text-[13px] font-medium capitalize transition-colors cursor-pointer ${
                              active
                                ? "bg-[#F7F7F5] text-[#0E0E0E]"
                                : "text-[#A0A09A] hover:text-white"
                            }`}
                          >
                            {theme} Mode
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <FloodButton
                    type="button"
                    variant="paper"
                    onClick={handleDownloadWallpaper}
                    className="min-h-10 px-6 text-[13px] font-semibold"
                  >
                    Download Wallpaper PNG
                  </FloodButton>
                </div>

                <div className="flex justify-center">
                  <canvas
                    ref={canvasRef}
                    className="w-[220px] rounded-xl bg-[#0B0B0B]"
                    aria-label="Lock-screen wallpaper preview"
                  />
                </div>
              </div>
            </section>
        </>
      )}
    </div>
  );
}
