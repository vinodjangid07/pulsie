"use client";

import { getDictionary } from "@/lib/i18n/dictionaries";
import { LOCALE_NAMES, type Locale } from "@/lib/i18n/types";
import type {
  AllergyCode,
  BloodGroup,
  ConditionCode,
  EmergencyContact,
  OrganDonorStatus,
  VisibilityMode,
} from "@/lib/types/tag";

export interface TriageCardPreviewData {
  displayName: string;
  bloodGroup: BloodGroup;
  onBloodThinners: boolean;
  allergies: AllergyCode[];
  customAllergies?: string[];
  conditions?: ConditionCode[];
  medications?: string;
  contacts: EmergencyContact[];
  organDonor?: OrganDonorStatus;
  visibility: VisibilityMode;
  notes?: string;
  updatedLabel?: string;
}

interface TriageCardViewProps {
  data: TriageCardPreviewData;
  locale: Locale;
  compact?: boolean;
}

export function TriageCardView({
  data,
  locale,
  compact = false,
}: TriageCardViewProps) {
  const dict = getDictionary(locale);
  const customAllergies = data.customAllergies ?? [];
  const hasAnyAllergy = data.allergies.length > 0 || customAllergies.length > 0;
  const conditions = data.conditions ?? [];
  const contacts =
    data.contacts.length > 0
      ? data.contacts
      : [{ name: "Emergency Contact", relation: "SPOUSE" as const, phone: "+91 00000 00000" }];
  const displayName = data.displayName.trim() || "Your Name";

  return (
    <div
      className={`w-full rounded-2xl bg-white text-[#0E0E0E] divide-y divide-[rgba(14,14,14,0.08)] ${
        compact ? "p-5 sm:p-6" : "p-6 sm:p-7"
      }`}
    >
      <div className="pb-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-[#575752]">
          <span className="font-semibold text-[#0E0E0E]">
            {dict.ui.emergencyProfile}
          </span>
          <span className="font-semibold tabular">{LOCALE_NAMES[locale]}</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#575752]">
              {dict.ui.lastUpdated}: {data.updatedLabel ?? "Dec 2026"}
            </p>
            <p
              className={`mt-0.5 font-semibold tracking-tight truncate ${
                compact ? "text-xl" : "text-2xl"
              }`}
            >
              {displayName}
            </p>
          </div>
          <div className="rounded-xl bg-[#D61F1F] px-3.5 py-2 text-center text-white shrink-0">
            <span className="block text-[10px] font-medium opacity-90">
              {dict.ui.bloodGroup}
            </span>
            <span
              className={`block font-bold leading-none tabular ${
                compact ? "text-xl" : "text-2xl"
              }`}
            >
              {dict.bloodGroups[data.bloodGroup]}
            </span>
          </div>
        </div>

        {data.onBloodThinners && (
          <p className="pt-1 inline-flex items-center gap-2 text-xs font-semibold text-[#0E0E0E]">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-[#D61F1F] shrink-0"
            />
            <span>{dict.ui.onBloodThinners}</span>
          </p>
        )}
      </div>

      <div className="py-4">
        {data.visibility === "minimal" ? (
          <p className="text-xs font-medium text-[#575752]">
            {dict.ui.minimalViewNotice}
          </p>
        ) : hasAnyAllergy ? (
          <div>
            <p className="text-xs font-semibold text-[#0E0E0E] mb-2">
              {dict.ui.severeAllergies}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {data.allergies.map((code) => (
                <span
                  key={code}
                  className="rounded-full bg-[#F7F7F5] px-3 py-1 text-xs font-semibold text-[#0E0E0E]"
                >
                  {dict.allergies[code]}
                </span>
              ))}
              {customAllergies.map((label) => (
                <span
                  key={`custom-${label}`}
                  className="rounded-full bg-[#F7F7F5] px-3 py-1 text-xs font-semibold text-[#0E0E0E]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs font-medium text-[#575752]">
            {dict.ui.noKnownAllergies}
          </p>
        )}
      </div>

      <div className="py-4 space-y-4">
        {contacts.map((contact, idx) => (
          <div
            key={idx}
            className={
              idx > 0
                ? "pt-4 border-t border-[rgba(14,14,14,0.08)] space-y-2.5"
                : "space-y-2.5"
            }
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-sm truncate">
                {contact.name.trim() || `Contact ${idx + 1}`}
              </span>
              <span className="font-medium text-[#575752] tabular shrink-0">
                {contact.phone.trim() || "+91 00000 00000"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <span className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[#0E0E0E] px-3 text-xs font-semibold text-white">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M22 16.92V19.92C22 20.99 21.11 21.88 20.04 21.84C10.97 21.39 3.61 14.03 3.16 4.96C3.12 3.89 4.01 3 5.08 3H8.08C8.98 3 9.75 3.65 9.91 4.54C10.11 5.65 10.42 6.73 10.84 7.75C11.09 8.36 10.92 9.07 10.44 9.53L9.06 10.91C10.35 13.34 12.33 15.32 14.76 16.61L16.14 15.23C16.6 14.75 17.31 14.58 17.92 14.83C18.94 15.25 20.02 15.56 21.13 15.76C22.02 15.92 22.67 16.69 22 16.92Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="truncate">
                  {dict.ui.callNow} {contact.name.trim() || "ICE"}
                </span>
              </span>
              <span className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#ECECE8] px-3 text-xs font-semibold text-[#0E0E0E]">
                {dict.ui.sendGpsSms}
              </span>
            </div>
          </div>
        ))}
      </div>

      {data.visibility === "full" &&
        (conditions.length > 0 ||
          Boolean(data.medications?.trim()) ||
          Boolean(data.notes?.trim()) ||
          (data.organDonor && data.organDonor !== "unspecified")) && (
          <div className="pt-4 space-y-2.5 text-xs">
            {conditions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {conditions.map((code) => (
                  <span
                    key={code}
                    className="rounded-full bg-[#F7F7F5] px-2.5 py-1 font-medium text-[#0E0E0E]"
                  >
                    {dict.conditions[code]}
                  </span>
                ))}
              </div>
            )}
            {data.medications?.trim() && (
              <p className="text-[#575752]">
                <strong className="text-[#0E0E0E]">{dict.ui.medications}:</strong>{" "}
                {data.medications}
              </p>
            )}
            {data.notes?.trim() && (
              <p className="text-[#575752]">{data.notes}</p>
            )}
            {data.organDonor && data.organDonor !== "unspecified" && (
              <p className="font-semibold text-[#0E0E0E]">
                {dict.ui.organDonor}: {dict.organDonor[data.organDonor]}
              </p>
            )}
          </div>
        )}
    </div>
  );
}
