import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthGate } from "@/components/auth/AuthGate";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PrintKitClient } from "@/components/print/PrintKitClient";

export const metadata: Metadata = {
  title: "Print Kit & Wallpaper",
  description: "Generate printable helmet, phone, and wallet SOS stickers plus lock-screen wallpaper.",
};

export default function PrintKitPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader
        currentPath="/dashboard"
        maxWidthClass="w-full px-5 sm:px-8 lg:px-10"
        assumeAuthenticated
      />

      <main
        id="main"
        tabIndex={-1}
        className="flex-1 w-full px-5 sm:px-8 lg:px-10 pb-20 space-y-8 print:p-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 print:hidden">
          <div className="space-y-1.5">
            <Link
              href="/dashboard"
              className="inline-link text-xs font-semibold text-[#575752]"
            >
              Back to Emergency Profile
            </Link>
            <h1 className="text-2xl font-semibold tracking-[-0.025em] leading-[1.2]">
              Print Kit &amp; Lock Screen
            </h1>
          </div>
        </div>

        <Suspense fallback={<DashboardSkeleton />}>
          <AuthGate fallback={<DashboardSkeleton />}>
            <PrintKitClient />
          </AuthGate>
        </Suspense>
      </main>
    </div>
  );
}
