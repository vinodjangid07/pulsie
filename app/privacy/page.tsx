import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Pulsie collects minimal emergency fields, protects scan counts, and lets you delete your data anytime.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader currentPath="/privacy" />

      <main id="main" tabIndex={-1} className="flex-1 mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h1 className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl">
              Privacy &amp; Minimal Data
            </h1>
            <p className="text-base leading-relaxed text-[#575752]">
              Responders cannot sign in during an emergency. Every active field on your tag is intentionally public to whoever scans the QR sticker.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 divide-y divide-[rgba(14,14,14,0.12)] border-t border-[rgba(14,14,14,0.12)]">
            <section className="py-6 space-y-2">
              <h2 className="text-xl font-medium tracking-[-0.02em]">What to include and what to leave out</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                Store only a first name or nickname, blood group, severe allergies, critical conditions, medications, and 1 or 2 emergency phone numbers.
              </p>
            </section>

            <section className="py-6 space-y-2">
              <h2 className="text-xl font-medium tracking-[-0.02em]">Never store personal ID numbers or addresses</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                Do not add home addresses, Aadhaar/SSN, passport numbers, license numbers, or financial details anywhere in your profile or free-text notes.
              </p>
            </section>

            <section className="py-6 space-y-2">
              <h2 className="text-xl font-medium tracking-[-0.02em]">Visibility toggle &amp; instant deletion</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                Switch to Blood Group &amp; Contacts Only anytime to redact medical history from the scan page, or click Delete My Data to permanently wipe your Firestore record and invalidate your QR code immediately.
              </p>
            </section>

            <section className="py-6 space-y-2">
              <h2 className="text-xl font-medium tracking-[-0.02em]">Abuse &amp; scan-count rate limiting</h2>
              <p className="text-sm sm:text-base leading-[1.6] text-[#575752]">
                Scan totals use a short-lived SHA-256 IP+tag cooldown in memory so refresh spam cannot inflate counts, and raw IP addresses are never saved to the database.
              </p>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
