import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Safety & Medical Disclaimer",
  description:
    "Important safety limitations for Pulsie SOS Tag: not a medical device or official medical ID.",
};

export default function SafetyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader currentPath="/safety" />

      <main id="main" tabIndex={-1} className="flex-1 mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid gap-8 lg:gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <h1 className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl">
              Safety &amp; Medical Disclaimer
            </h1>
            <p className="text-base leading-relaxed text-[#9E1414] font-medium">
              Pulsie is not a certified medical device or a replacement for an official medical ID.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 divide-y divide-[rgba(14,14,14,0.12)] border-t border-[rgba(14,14,14,0.12)]">
            <section className="py-5 sm:py-6 space-y-1.5">
              <h2 className="text-xl font-medium tracking-[-0.02em]">First responders may not scan QR tags</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                Paramedics and trauma teams follow emergency clinical protocols and may not search for or scan a QR sticker or lock-screen wallpaper in every incident. Always carry official identification as well.
              </p>
            </section>

            <section className="py-5 sm:py-6 space-y-1.5">
              <h2 className="text-xl font-medium tracking-[-0.02em]">Verify your details and printed sticker</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                After printing a sticker sheet, scan the physical sticker with your phone camera to confirm readability and check that your blood group, allergies, and contacts are accurate.
              </p>
            </section>

            <section className="py-5 sm:py-6 space-y-1.5">
              <h2 className="text-xl font-medium tracking-[-0.02em]">Free-text notes are not auto-translated</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                Only standardized picklist codes (blood group, allergies, conditions, contact relationships) translate automatically across EN, HI, ES, FR, and DE. Custom medication names and owner notes appear cleanly as written.
              </p>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
