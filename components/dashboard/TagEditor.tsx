"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { TriageCardView } from "@/components/triage/TriageCardView";
import { FloodButton } from "@/components/ui/FloodAction";
import {
  ApiClientError,
  fetchOwnerTag,
  saveOwnerTag,
} from "@/lib/api/tag-client";
import { RESPONDER_DICTIONARIES } from "@/lib/i18n/dictionaries";
import { LOCALE_NAMES, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/types";
import {
  ALLERGY_CODES,
  BLOOD_GROUPS,
  CONDITION_CODES,
  ORGAN_DONOR_STATUSES,
  RELATION_CODES,
  type AllergyCode,
  type BloodGroup,
  type ConditionCode,
  type EmergencyContact,
  type OrganDonorStatus,
  type TagInput,
  type TagProfile,
} from "@/lib/types/tag";

const EN = RESPONDER_DICTIONARIES.en;

const EMPTY_CONTACT: EmergencyContact = {
  name: "",
  relation: "SPOUSE",
  phone: "",
};

function createDefaultInput(): TagInput {
  return {
    displayName: "",
    bloodGroup: "UNKNOWN",
    onBloodThinners: false,
    allergies: [],
    customAllergies: [],
    conditions: [],
    medications: "",
    contacts: [{ ...EMPTY_CONTACT }],
    organDonor: "unspecified",
    visibility: "full",
    notes: "",
  };
}

function tagToInput(tag: TagProfile): TagInput {
  return {
    displayName: tag.displayName,
    bloodGroup: tag.bloodGroup,
    onBloodThinners: tag.onBloodThinners,
    allergies: tag.allergies,
    customAllergies: tag.customAllergies ?? [],
    conditions: tag.conditions,
    medications: tag.medications,
    contacts: tag.contacts.length > 0 ? tag.contacts : [{ ...EMPTY_CONTACT }],
    organDonor: tag.organDonor,
    visibility: tag.visibility,
    notes: tag.notes,
  };
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "Never";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function TagEditor() {
  const { user, signOutUser } = useAuth();

  const [tag, setTag] = useState<TagProfile | null>(null);
  const [form, setForm] = useState<TagInput>(createDefaultInput);
  const [savedSnapshot, setSavedSnapshot] = useState<TagInput>(createDefaultInput);
  const [previewLocale, setPreviewLocale] = useState<Locale>("en");
  const [loadingTag, setLoadingTag] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const [customAllergyDraft, setCustomAllergyDraft] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
    issues?: string[];
  } | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      setLoadingTag(true);
      setStatusMessage(null);
      try {
        const existing = await fetchOwnerTag(user!);
        if (!active) return;
        const initial = existing ? tagToInput(existing) : createDefaultInput();
        setTag(existing);
        setForm(initial);
        setSavedSnapshot(initial);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 401) {
          void signOutUser();
          return;
        }
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Could not load your SOS tag. Check your Firebase Admin configuration.";
        setStatusMessage({ type: "error", text: message });
      } finally {
        if (active) setLoadingTag(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user, signOutUser]);

  function toggleAllergy(code: AllergyCode) {
    setForm((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(code)
        ? prev.allergies.filter((c) => c !== code)
        : [...prev.allergies, code],
    }));
  }

  function addCustomAllergy() {
    const trimmed = customAllergyDraft.trim();
    if (!trimmed) return;
    const normalized = trimmed.slice(0, 40);
    setForm((prev) => {
      if (prev.customAllergies.length >= 10) return prev;
      const exists = prev.customAllergies.some(
        (item) => item.toLowerCase() === normalized.toLowerCase()
      );
      if (exists) return prev;
      return {
        ...prev,
        customAllergies: [...prev.customAllergies, normalized],
      };
    });
    setCustomAllergyDraft("");
  }

  function removeCustomAllergy(label: string) {
    setForm((prev) => ({
      ...prev,
      customAllergies: prev.customAllergies.filter((item) => item !== label),
    }));
  }

  function toggleCondition(code: ConditionCode) {
    setForm((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(code)
        ? prev.conditions.filter((c) => c !== code)
        : [...prev.conditions, code],
    }));
  }

  function updateContact(index: number, patch: Partial<EmergencyContact>) {
    setForm((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c, idx) =>
        idx === index ? { ...c, ...patch } : c
      ),
    }));
  }

  function addContact() {
    if (form.contacts.length >= 2) return;
    setForm((prev) => ({
      ...prev,
      contacts: [...prev.contacts, { name: "", relation: "PARENT", phone: "" }],
    }));
  }

  function removeContact(index: number) {
    if (form.contacts.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((_, idx) => idx !== index),
    }));
  }

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(savedSnapshot),
    [form, savedSnapshot]
  );

  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    const handleAnchorNavigation = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as Element | null)?.closest("a");
      if (
        !anchor ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download")
      ) {
        return;
      }
      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname
      ) {
        return;
      }
      if (!window.confirm("You have unsaved changes. Leave without saving?")) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("click", handleAnchorNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("click", handleAnchorNavigation, true);
    };
  }, [isDirty]);

  function handleDiscard() {
    setForm(savedSnapshot);
    setCustomAllergyDraft("");
    setStatusMessage(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setStatusMessage(null);

    try {
      const saved = await saveOwnerTag(user, form);
      const nextSnapshot = tagToInput(saved);
      setTag(saved);
      setForm(nextSnapshot);
      setSavedSnapshot(nextSnapshot);
      setStatusMessage({
        type: "success",
        text: "Saved. Existing QR stickers are updated.",
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          void signOutUser();
          return;
        }
        setStatusMessage({
          type: "error",
          text: err.message,
          issues: err.issues?.map((i) => i.message),
        });
      } else {
        setStatusMessage({
          type: "error",
          text: "Failed to save tag. Please try again.",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyLink() {
    if (!tag) return;
    const url = `${window.location.origin}/t/${tag.shortId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setStatusMessage({
        type: "error",
        text: `Could not copy automatically. Your tag URL is ${url}`,
      });
    }
  }

  if (!user) return null;

  if (loadingTag) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-5">
      {statusMessage && (
        <div
          role="status"
          className="rounded-xl bg-white px-5 py-3.5 text-[13px] font-medium"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full shrink-0 ${
                  statusMessage.type === "error" ? "bg-[#D61F1F]" : "bg-[#0E0E0E]"
                }`}
              />
              <span
                className={
                  statusMessage.type === "error" ? "text-[#9E1414]" : "text-[#0E0E0E]"
                }
              >
                {statusMessage.text}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-xs font-medium text-[#575752] hover:text-[#0E0E0E] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          {statusMessage.issues && statusMessage.issues.length > 0 && (
            <ul className="mt-2 list-disc pl-6 text-xs text-[#9E1414] space-y-0.5">
              {statusMessage.issues.map((issue, idx) => (
                <li key={idx}>{issue}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tag && (
        <div className="rounded-xl bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tabular">
            <span className="inline-flex items-center rounded-full bg-[#0E0E0E] px-3 py-1 font-semibold text-white">
              /t/{tag.shortId}
            </span>
            <span className="text-[#575752]">
              Scans <strong className="text-[#0E0E0E] ml-1">{tag.scanCount}</strong>
            </span>
            <span className="text-[#575752]">
              Last scanned <strong className="text-[#0E0E0E] ml-1">{formatDateTime(tag.lastScannedAt)}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-9 rounded-full bg-[#F7F7F5] px-4 text-[13px] font-medium text-[#0E0E0E] transition-colors hover:bg-[#ECECE8] cursor-pointer"
            >
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <Link
              href={`/t/${tag.shortId}`}
              target="_blank"
              data-no-transition=""
              className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#F7F7F5] px-4 text-[13px] font-medium text-[#0E0E0E] transition-colors hover:bg-[#ECECE8]"
            >
              Preview Scan
            </Link>
            <Link
              href="/dashboard/print"
              className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#0E0E0E] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#262624]"
            >
              Print Kit
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12 items-start">
        <form
          id="sos-tag-form"
          onSubmit={handleSubmit}
          className="xl:col-span-7 2xl:col-span-8 bg-white rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid gap-3 sm:grid-cols-[164px_1fr] sm:items-center sm:gap-6">
            <span className="text-[13px] font-medium text-[#575752]">
              Visibility
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F7F7F5] p-1 w-full sm:inline-flex sm:w-fit sm:rounded-full sm:gap-0">
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, visibility: "full" }))}
                className={`min-h-9 sm:min-h-8 rounded-lg sm:rounded-full px-3 sm:px-4 text-xs sm:text-[13px] font-medium text-center transition-colors cursor-pointer ${
                  form.visibility === "full"
                    ? "bg-[#0E0E0E] text-white"
                    : "text-[#575752] hover:text-[#0E0E0E]"
                }`}
              >
                Show everything
              </button>
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, visibility: "minimal" }))}
                className={`min-h-9 sm:min-h-8 rounded-lg sm:rounded-full px-3 sm:px-4 text-xs sm:text-[13px] font-medium text-center transition-colors cursor-pointer ${
                  form.visibility === "minimal"
                    ? "bg-[#0E0E0E] text-white"
                    : "text-[#575752] hover:text-[#0E0E0E]"
                }`}
              >
                Blood group &amp; contacts
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[164px_1fr] sm:items-start sm:gap-6">
            <label
              htmlFor="displayName"
              className="text-[13px] font-medium text-[#575752] sm:pt-2.5"
            >
              Identity
            </label>
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_144px]">
                <input
                  id="displayName"
                  type="text"
                  required
                  maxLength={40}
                  value={form.displayName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, displayName: e.target.value }))
                  }
                  placeholder="First name or nickname"
                  className="w-full min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] font-medium text-[#0E0E0E] placeholder:text-[#8E8E88] placeholder:font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                />

                <select
                  id="bloodGroup"
                  aria-label="Blood Group"
                  value={form.bloodGroup}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      bloodGroup: e.target.value as BloodGroup,
                    }))
                  }
                  className="w-full min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] font-medium tabular text-[#0E0E0E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {EN.bloodGroups[bg]}
                    </option>
                  ))}
                </select>
              </div>

              <label className="inline-flex items-center gap-2.5 text-[#0E0E0E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.onBloodThinners}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, onBloodThinners: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0E0E0E]"
                />
                <span className="text-[13px] font-medium">
                  Taking blood thinners (anticoagulants)
                </span>
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[164px_1fr] sm:items-start sm:gap-6">
            <span className="text-[13px] font-medium text-[#575752] sm:pt-1.5">
              Allergies
            </span>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {ALLERGY_CODES.map((code) => {
                  const active = form.allergies.includes(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => toggleAllergy(code)}
                      className={`min-h-8 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0E0E0E] text-white"
                          : "bg-[#F7F7F5] text-[#0E0E0E] hover:bg-[#ECECE8]"
                      }`}
                    >
                      {EN.allergies[code]}
                    </button>
                  );
                })}

                {form.customAllergies.map((item) => (
                  <button
                    key={`custom-${item}`}
                    type="button"
                    onClick={() => removeCustomAllergy(item)}
                    title="Remove custom allergy"
                    className="min-h-8 rounded-full bg-[#0E0E0E] px-3.5 text-xs font-medium text-white transition-opacity hover:opacity-85 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>{item}</span>
                    <span aria-hidden="true" className="opacity-75">
                      ×
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={customAllergyDraft}
                  onChange={(e) => setCustomAllergyDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomAllergy();
                    }
                  }}
                  placeholder="Add custom allergy (e.g. Sesame)"
                  aria-label="Add custom allergy"
                  className="flex-1 min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] text-[#0E0E0E] placeholder:text-[#767670] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                />
                <button
                  type="button"
                  onClick={addCustomAllergy}
                  disabled={!customAllergyDraft.trim() || form.customAllergies.length >= 10}
                  className="min-h-10 shrink-0 rounded-full bg-[#ECECE8] px-4 text-[13px] font-medium text-[#0E0E0E] transition-colors hover:bg-[#DFDFDA] disabled:opacity-45 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[164px_1fr] sm:items-start sm:gap-6">
            <span className="text-[13px] font-medium text-[#575752] sm:pt-1.5">
              Conditions &amp; Meds
            </span>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CONDITION_CODES.map((code) => {
                  const active = form.conditions.includes(code);
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => toggleCondition(code)}
                      className={`min-h-8 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0E0E0E] text-white"
                          : "bg-[#F7F7F5] text-[#0E0E0E] hover:bg-[#ECECE8]"
                      }`}
                    >
                      {EN.conditions[code]}
                    </button>
                  );
                })}
              </div>

              <input
                id="medications"
                type="text"
                maxLength={160}
                value={form.medications}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, medications: e.target.value }))
                }
                aria-label="Daily medications"
                placeholder="Daily medications (optional, e.g. Metformin 500mg)"
                className="w-full min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] text-[#0E0E0E] placeholder:text-[#8E8E88] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[164px_1fr] sm:items-start sm:gap-6">
            <div className="space-y-1.5 sm:pt-2">
              <span className="block text-[13px] font-medium text-[#575752]">
                Contacts
              </span>
              {form.contacts.length < 2 && (
                <button
                  type="button"
                  onClick={addContact}
                  className="inline-link text-xs font-medium text-[#0E0E0E] cursor-pointer"
                >
                  + Add 2nd contact
                </button>
              )}
            </div>

            <div className="space-y-3">
              {form.contacts.map((contact, idx) => (
                <div key={idx} className="space-y-2">
                  {form.contacts.length > 1 && (
                    <div className="flex items-center justify-between text-xs text-[#575752]">
                      <span>Contact {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeContact(idx)}
                        className="font-medium underline hover:text-[#0E0E0E] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={contact.name}
                      onChange={(e) => updateContact(idx, { name: e.target.value })}
                      aria-label={`Contact ${idx + 1} name`}
                      placeholder="Contact name *"
                      className="w-full min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                    />
                    <select
                      value={contact.relation}
                      onChange={(e) =>
                        updateContact(idx, {
                          relation: e.target.value as EmergencyContact["relation"],
                        })
                      }
                      aria-label={`Contact ${idx + 1} relationship`}
                      className="w-full min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                    >
                      {RELATION_CODES.map((rel) => (
                        <option key={rel} value={rel}>
                          {EN.relations[rel]}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      required
                      value={contact.phone}
                      onChange={(e) => updateContact(idx, { phone: e.target.value })}
                      aria-label={`Contact ${idx + 1} phone`}
                      placeholder="+91 9876543210 *"
                      className="w-full min-h-10 rounded-xl bg-[#F7F7F5] px-3.5 text-[13px] font-medium tabular focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[164px_1fr] sm:items-start sm:gap-6">
            <span className="text-[13px] font-medium text-[#575752] sm:pt-2">
              Organ Donor &amp; Note
            </span>
            <div className="space-y-3">
              <div className="inline-flex rounded-full bg-[#F7F7F5] p-1">
                {ORGAN_DONOR_STATUSES.map((status) => {
                  const active = form.organDonor === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          organDonor: status as OrganDonorStatus,
                        }))
                      }
                      className={`min-h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0E0E0E] text-white"
                          : "text-[#575752] hover:text-[#0E0E0E]"
                      }`}
                    >
                      {EN.organDonor[status]}
                    </button>
                  );
                })}
              </div>

              <textarea
                id="notes"
                rows={2}
                maxLength={200}
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
                aria-label="Responder note (untranslated)"
                placeholder="Optional note (untranslated, e.g. EpiPen in left jacket pocket)"
                className="w-full rounded-xl bg-[#F7F7F5] p-3.5 text-[13px] text-[#0E0E0E] placeholder:text-[#8E8E88] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E0E0E]"
              />
            </div>
          </div>

          {!tag && !isDirty && (
            <div className="pt-2 flex justify-end">
              <FloodButton
                type="submit"
                variant="dark"
                disabled={saving}
                className="min-h-10 px-6 text-[13px] font-semibold"
              >
                Create SOS Tag
              </FloodButton>
            </div>
          )}
        </form>

        <aside className="xl:col-span-5 2xl:col-span-4 xl:sticky xl:top-6 space-y-3">
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-xs font-medium text-[#575752]">
              Live responder view
            </span>

            <div className="inline-flex rounded-full bg-white p-1">
              {SUPPORTED_LOCALES.map((loc) => {
                const active = previewLocale === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setPreviewLocale(loc)}
                    className={`min-h-7 rounded-full px-2.5 text-xs font-medium tabular transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0E0E0E] text-white"
                        : "text-[#575752] hover:text-[#0E0E0E]"
                    }`}
                  >
                    {LOCALE_NAMES[loc]}
                  </button>
                );
              })}
            </div>
          </div>

          <TriageCardView
            compact
            locale={previewLocale}
            data={{
              displayName: form.displayName,
              bloodGroup: form.bloodGroup,
              onBloodThinners: form.onBloodThinners,
              allergies: form.allergies,
              customAllergies: form.customAllergies,
              conditions: form.conditions,
              medications: form.medications,
              contacts: form.contacts,
              organDonor: form.organDonor,
              visibility: form.visibility,
              notes: form.notes,
              updatedLabel: tag ? "Live" : "Draft",
            }}
          />
        </aside>
      </div>

      {isDirty && (
        <div className="fixed bottom-4 sm:bottom-5 inset-x-0 z-40 px-4 pointer-events-none">
          <div className="mx-auto max-w-xl rounded-2xl sm:rounded-full bg-[#0E0E0E] p-3.5 sm:px-5 sm:py-2.5 text-white flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 pointer-events-auto">
            <span className="text-xs sm:text-[13px] font-medium text-[#D4D4CE] px-0.5 sm:pl-1 whitespace-nowrap">
              Unsaved changes
            </span>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <button
                type="button"
                disabled={saving}
                onClick={handleDiscard}
                className="min-h-10 sm:min-h-9 rounded-xl sm:rounded-full bg-[#242422] px-4 text-[13px] font-medium text-[#F7F7F5] whitespace-nowrap transition-colors hover:bg-[#333330] disabled:opacity-50 cursor-pointer"
              >
                Discard
              </button>
              <FloodButton
                type="submit"
                form="sos-tag-form"
                variant="paper"
                disabled={saving}
                className="min-h-10 sm:min-h-9 px-5 text-[13px] font-semibold whitespace-nowrap rounded-xl sm:rounded-full disabled:opacity-50"
              >
                {saving ? "Saving…" : tag ? "Save Changes" : "Create Tag"}
              </FloodButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
