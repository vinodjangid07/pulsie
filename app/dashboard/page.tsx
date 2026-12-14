import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthGate } from "@/components/auth/AuthGate";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { TagEditor } from "@/components/dashboard/TagEditor";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Owner Dashboard",
  description: "Configure your Pulsie SOS emergency tag and preview the responder triage screen.",
};

export default function DashboardPage() {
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
        className="flex-1 w-full px-5 sm:px-8 lg:px-10 pb-36 sm:pb-28 space-y-5"
      >
        <div className="pt-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] leading-[1.2]">
            Emergency Profile
          </h1>
        </div>

        <Suspense fallback={<DashboardSkeleton />}>
          <AuthGate fallback={<DashboardSkeleton />}>
            <TagEditor />
          </AuthGate>
        </Suspense>
      </main>
    </div>
  );
}
