"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { PulsieLogo } from "@/components/brand/PulsieLogo";
import { FloodLink } from "@/components/ui/FloodAction";

interface SiteHeaderProps {
  currentPath?:
    | "/"
    | "/safety"
    | "/privacy"
    | "/dashboard"
    | "/profile"
    | "/login"
    | "/404";
  maxWidthClass?: string;
  assumeAuthenticated?: boolean;
}

export function SiteHeader({
  currentPath = "/",
  maxWidthClass = "w-full max-w-[1440px] px-5 sm:px-8 lg:px-12",
  assumeAuthenticated = false,
}: SiteHeaderProps) {
  const { user, loading } = useAuth();
  const isSignedIn = Boolean(user) || (loading && assumeAuthenticated);
  const onDashboard = currentPath === "/dashboard";

  return (
    <header className={`mx-auto ${maxWidthClass} py-5 sm:py-6 print:hidden`}>
      <div className="flex items-center justify-between gap-4">
        <PulsieLogo />

        <nav aria-label="Primary">
          {!isSignedIn ? (
            <FloodLink
              href="/login"
              variant={currentPath === "/login" ? "dark" : "light"}
              aria-current={currentPath === "/login" ? "page" : undefined}
              className="min-h-10 px-5 text-sm font-semibold whitespace-nowrap"
            >
              Sign in
            </FloodLink>
          ) : onDashboard ? (
            <FloodLink
              href="/profile"
              variant="light"
              className="min-h-10 px-4 sm:px-5 text-sm font-semibold whitespace-nowrap"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M4.5 20C5.8 16.6 8.6 15 12 15C15.4 15 18.2 16.6 19.5 20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Profile</span>
            </FloodLink>
          ) : (
            <FloodLink
              href="/dashboard"
              variant="light"
              className="min-h-10 px-5 text-sm font-semibold whitespace-nowrap"
            >
              Dashboard
            </FloodLink>
          )}
        </nav>
      </div>
    </header>
  );
}
