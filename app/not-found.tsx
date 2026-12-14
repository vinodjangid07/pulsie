import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FloodLink } from "@/components/ui/FloodAction";

export const metadata: Metadata = {
  title: "Route Not Found",
  description: "The requested Pulsie SOS page or tag route could not be found.",
};

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader currentPath="/404" />

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-6 my-auto py-16"
      >
        <p className="text-sm font-medium text-[#9E1414] tabular">404: Signal lost</p>
        <h1 className="max-w-3xl text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl">
          This route carries no vital record.
        </h1>
        <p className="max-w-lg text-base text-[#575752]">
          The page you requested does not exist. If you scanned an SOS sticker, check the 7-character code printed beneath the QR.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <FloodLink
            href="/"
            variant="dark"
            className="min-h-12 px-7 text-sm font-semibold"
          >
            Return Home
          </FloodLink>
          <FloodLink
            href="/dashboard"
            variant="light"
            className="min-h-12 px-7 text-sm font-semibold"
          >
            Open Dashboard
          </FloodLink>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
