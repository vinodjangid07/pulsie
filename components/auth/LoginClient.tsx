"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { FloodButton } from "@/components/ui/FloodAction";

function formatAuthError(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code: unknown }).code);
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Incorrect email or password.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Try signing in.";
      case "auth/weak-password":
        return "Password must be at least 6 characters.";
      case "auth/invalid-email":
        return "Enter a valid email address.";
      case "auth/popup-closed-by-user":
        return "Google sign-in popup was closed before finishing.";
      case "auth/popup-blocked":
        return "Popups are blocked in this browser. Allow popups or sign in with email.";
      default:
        return "Authentication failed. Please try again.";
    }
  }
  return "Authentication failed. Please try again.";
}

function getSafeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail } =
    useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextPath = getSafeNextPath(searchParams.get("next"));

  useEffect(() => {
    if (!loading && user) {
      router.replace(nextPath);
    }
  }, [loading, user, nextPath, router]);

  async function handleEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password);
      }
      router.replace(nextPath);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      router.replace(nextPath);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F7F5] text-[#0E0E0E]">
      <SiteHeader currentPath="/login" />

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 my-auto"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <h1 className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl">
              Manage your emergency profile
            </h1>
            <p className="text-base leading-relaxed text-[#575752]">
              Responders never sign in or install an app to scan your tag. Sign in only to update your details or download your print kit.
            </p>
            <ul className="space-y-2.5 border-t border-[rgba(14,14,14,0.12)] pt-5 text-sm text-[#575752]">
              <li>Edit standardized blood group, allergy, and condition codes anytime</li>
              <li>Export 35 mm helmet, 45 mm phone, and 85.6 mm wallet sticker sheets</li>
              <li>Switch to minimal visibility or permanently erase your record in one click</li>
            </ul>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div className="bg-white rounded-2xl p-7 sm:p-9 space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 rounded-full bg-[#F7F7F5] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin");
                      setError(null);
                    }}
                    className={`min-h-10 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                      mode === "signin"
                        ? "bg-[#0E0E0E] text-white"
                        : "text-[#575752] hover:text-[#0E0E0E]"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setError(null);
                    }}
                    className={`min-h-10 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                      mode === "signup"
                        ? "bg-[#0E0E0E] text-white"
                        : "text-[#575752] hover:text-[#0E0E0E]"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <div className="space-y-1">
                  <h2 className="text-xl font-semibold tracking-tight">
                    {mode === "signin" ? "Welcome back" : "Create your Pulsie account"}
                  </h2>
                  <p className="text-sm text-[#575752]">
                    {mode === "signin"
                      ? "Sign in with Google or your email to edit your SOS tag."
                      : "Set up a free account to generate and print your SOS tag."}
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#F7F7F5] px-4 py-3 text-sm font-medium text-[#9E1414]"
                >
                  {error}
                </div>
              )}

              <FloodButton
                type="button"
                variant="light"
                onClick={handleGoogle}
                disabled={submitting}
                className="w-full min-h-12 px-5 text-sm font-semibold disabled:opacity-50"
              >
                Continue with Google
              </FloodButton>

              <div className="flex items-center gap-3">
                <div className="h-[1px] flex-1 bg-[rgba(14,14,14,0.12)]" />
                <span className="text-xs font-medium text-[#575752]">or with email</span>
                <div className="h-[1px] flex-1 bg-[rgba(14,14,14,0.12)]" />
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-[#575752] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rider@example.com"
                    className="w-full min-h-12 rounded-xl bg-[#F7F7F5] px-4 text-sm text-[#0E0E0E] placeholder:text-[#767670] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-[#575752] mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full min-h-12 rounded-xl bg-[#F7F7F5] px-4 text-sm text-[#0E0E0E] placeholder:text-[#767670] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                  />
                </div>

                <FloodButton
                  type="submit"
                  variant="dark"
                  disabled={submitting}
                  className="w-full min-h-12 px-5 text-sm font-semibold disabled:opacity-50"
                >
                  {submitting
                    ? "Please wait…"
                    : mode === "signin"
                      ? "Sign In"
                      : "Create Account"}
                </FloodButton>
              </form>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
