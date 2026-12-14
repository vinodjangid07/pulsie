"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  ApiClientError,
  fetchOwnerTag,
  removeOwnerTag,
} from "@/lib/api/tag-client";
import type { TagProfile } from "@/lib/types/tag";

export function ProfileSkeleton() {
  return (
    <div
      className="bg-white rounded-2xl p-6 sm:p-8 divide-y divide-[rgba(14,14,14,0.08)] animate-pulse"
      aria-busy="true"
      aria-label="Loading account details"
    >
      <div className="pb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-full bg-[#ECECE8]" />
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-[#ECECE8]" />
            <div className="h-3.5 w-48 rounded bg-[#F2F2EE]" />
          </div>
        </div>
        <div className="h-10 w-24 rounded-full bg-[#ECECE8]" />
      </div>

      <div className="py-5 space-y-3">
        <div className="grid sm:grid-cols-3 gap-2 items-center">
          <div className="h-3.5 w-20 rounded bg-[#F2F2EE]" />
          <div className="h-4 w-48 rounded bg-[#ECECE8] sm:col-span-2" />
        </div>
      </div>

      <div className="pt-6 flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-[#ECECE8]" />
          <div className="h-3.5 w-64 rounded bg-[#F2F2EE]" />
        </div>
        <div className="h-10 w-32 rounded-full bg-[#ECECE8]" />
      </div>
    </div>
  );
}

export function ProfileClient() {
  const router = useRouter();
  const { user, signOutUser } = useAuth();

  const [tag, setTag] = useState<TagProfile | null>(null);
  const [loadingTag, setLoadingTag] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      setLoadingTag(true);
      try {
        const existing = await fetchOwnerTag(user!);
        if (active) setTag(existing);
      } catch (err) {
        if (active && err instanceof ApiClientError && err.status === 401) {
          void signOutUser();
        }
      } finally {
        if (active) setLoadingTag(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user, signOutUser]);

  async function handleSignOut() {
    setSigningOut(true);
    setStatusMessage(null);
    try {
      await signOutUser();
      router.replace("/");
    } catch {
      setStatusMessage({
        type: "error",
        text: "Could not sign out. Check your connection and try again.",
      });
    } finally {
      setSigningOut(false);
    }
  }

  async function handleDelete() {
    if (!user) return;
    setDeleting(true);
    setStatusMessage(null);

    try {
      await removeOwnerTag(user);
      setTag(null);
      setConfirmDelete(false);
      setStatusMessage({
        type: "success",
        text: "Your SOS tag and all emergency records have been permanently erased.",
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        void signOutUser();
        return;
      }
      setStatusMessage({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to delete your data.",
      });
    } finally {
      setDeleting(false);
    }
  }

  if (!user) return null;

  if (loadingTag) {
    return <ProfileSkeleton />;
  }

  const resolvedName =
    user.displayName?.trim() ||
    tag?.displayName?.trim() ||
    "Not set";

  const initial =
    (resolvedName !== "Not set" ? resolvedName[0] : user.email?.[0] || "P").toUpperCase();

  return (
    <div className="space-y-4">
      {statusMessage && (
        <div
          role="status"
          className="rounded-xl bg-white px-5 py-3.5 flex items-center gap-2.5 text-[13px] font-medium"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full shrink-0 ${
              statusMessage.type === "error" ? "bg-[#D61F1F]" : "bg-[#0E0E0E]"
            }`}
          />
          <span className={statusMessage.type === "error" ? "text-[#9E1414]" : "text-[#0E0E0E]"}>
            {statusMessage.text}
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 sm:p-8 divide-y divide-[rgba(14,14,14,0.08)]">
        <div className="pb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0E0E0E] text-[13px] font-semibold text-white"
            >
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold tracking-[-0.01em] text-[#0E0E0E] truncate">
                {resolvedName}
              </p>
              <p className="text-[13px] text-[#575752] truncate">
                {user.email ?? "No email address"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="min-h-10 rounded-full bg-[#ECECE8] px-5 text-[13px] font-semibold text-[#0E0E0E] transition-colors hover:bg-[#DFDFDA] disabled:opacity-50 cursor-pointer"
          >
            {signingOut ? "Signing Out…" : "Sign Out"}
          </button>
        </div>

        <dl className="py-5 text-[13px]">
          <div className="grid gap-1 sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="font-medium text-[#575752]">SOS Tag</dt>
            <dd className="flex flex-wrap items-center gap-3 sm:col-span-2">
              {tag ? (
                <>
                  <span className="font-semibold text-[#0E0E0E] tabular">
                    /t/{tag.shortId}
                  </span>
                  <Link
                    href="/dashboard"
                    className="inline-link text-xs font-medium text-[#575752] hover:text-[#0E0E0E]"
                  >
                    Edit Profile
                  </Link>
                  <Link
                    href={`/t/${tag.shortId}`}
                    target="_blank"
                    data-no-transition=""
                    className="inline-link text-xs font-medium text-[#575752] hover:text-[#0E0E0E]"
                  >
                    View Scan Page
                  </Link>
                </>
              ) : (
                <Link
                  href="/dashboard"
                  className="inline-link text-[13px] font-semibold text-[#0E0E0E]"
                >
                  Create your SOS tag
                </Link>
              )}
            </dd>
          </div>
        </dl>

        <div className="pt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-semibold tracking-[-0.01em] text-[#0E0E0E]">
              Delete My Data
            </h2>
            <p className="text-[13px] leading-relaxed text-[#575752]">
              {tag
                ? `Permanently deletes your medical profile and deactivates /t/${tag.shortId}.`
                : "No active SOS tag record is currently stored on your account."}
            </p>
          </div>

          {tag && (
            <div className="shrink-0">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-10 rounded-full bg-[#ECECE8] px-4 text-[13px] font-semibold text-[#0E0E0E] transition-colors hover:bg-[#DFDFDA] cursor-pointer"
                >
                  Delete My Data
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="min-h-10 rounded-full bg-[#0E0E0E] px-4 text-[13px] font-semibold text-white hover:bg-[#262624] disabled:opacity-50 cursor-pointer"
                  >
                    {deleting ? "Deleting…" : "Confirm Delete"}
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-10 rounded-full bg-[#ECECE8] px-4 text-[13px] font-medium text-[#0E0E0E] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
