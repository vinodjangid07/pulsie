import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthGate } from "@/components/auth/AuthGate";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProfileClient, ProfileSkeleton } from "@/components/profile/ProfileClient";

export const metadata: Metadata = {
  title: "Account",
  description: "View your signed-in account details, sign out, or permanently erase your SOS tag.",
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader
        currentPath="/profile"
        maxWidthClass="w-full px-5 sm:px-8 lg:px-10"
        assumeAuthenticated
      />

      <main
        id="main"
        tabIndex={-1}
        className="flex-1 mx-auto w-full max-w-3xl px-5 sm:px-8 pt-2 pb-20 space-y-6"
      >
        <div className="space-y-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#575752] hover:text-[#0E0E0E] transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span>Emergency Profile</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] leading-[1.2]">
            Account
          </h1>
        </div>

        <Suspense fallback={<ProfileSkeleton />}>
          <AuthGate fallback={<ProfileSkeleton />}>
            <ProfileClient />
          </AuthGate>
        </Suspense>
      </main>
    </div>
  );
}
