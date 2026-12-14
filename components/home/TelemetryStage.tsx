"use client";

import { useState } from "react";
import { TriageCardView } from "@/components/triage/TriageCardView";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LOCALE_NAMES, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/types";
import type { AllergyCode, BloodGroup, RelationCode, VisibilityMode } from "@/lib/types/tag";

interface PresetScenario {
  id: string;
  label: string;
  subtitle: string;
  name: string;
  bloodGroup: BloodGroup;
  onBloodThinners: boolean;
  allergies: AllergyCode[];
  visibility: VisibilityMode;
  contactName: string;
  contactRelation: RelationCode;
  contactPhone: string;
}

const PRESETS: PresetScenario[] = [
  {
    id: "rider",
    label: "Bike Rider",
    subtitle: "Blood thinners + Penicillin allergy",
    name: "Aarav M.",
    bloodGroup: "O+",
    onBloodThinners: true,
    allergies: ["PENICILLIN", "NSAIDS"],
    visibility: "full",
    contactName: "Priya M.",
    contactRelation: "SPOUSE",
    contactPhone: "+91 98765 43210",
  },
  {
    id: "allergy",
    label: "Child / Allergy",
    subtitle: "Severe anaphylaxis + EpiPen",
    name: "Maya K.",
    bloodGroup: "A-",
    onBloodThinners: false,
    allergies: ["PEANUTS", "TREE_NUTS"],
    visibility: "full",
    contactName: "Rohan K.",
    contactRelation: "PARENT",
    contactPhone: "+1 415 555 0192",
  },
  {
    id: "minimal",
    label: "Minimal Mode",
    subtitle: "Blood group & contacts only",
    name: "Vikram S.",
    bloodGroup: "B+",
    onBloodThinners: false,
    allergies: [],
    visibility: "minimal",
    contactName: "Ananya S.",
    contactRelation: "SPOUSE",
    contactPhone: "+44 7700 900123",
  },
];

export function TelemetryStage() {
  const [presetIndex, setPresetIndex] = useState(0);
  const [locale, setLocale] = useState<Locale>("en");
  const [viewMode, setViewMode] = useState<"scan" | "tag">("scan");

  const scenario = PRESETS[presetIndex];
  const dict = getDictionary(locale);

  return (
    <section
      aria-label="Interactive emergency tag simulator"
      className="w-full bg-[#0E0E0E] text-[#F7F7F5] py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-4">
              <h2 className="text-3xl font-medium tracking-[-0.03em] leading-[1.06] sm:text-4xl">
                Preview what a responder sees on scan.
              </h2>
              <p className="text-base leading-[1.6] text-[#ADADA6]">
                Ordered by life-safety priority: blood group, blood thinners, severe allergies, and one-tap emergency contacts in the scanner’s language.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#ADADA6]">Profile preset</p>
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
                {PRESETS.map((p, idx) => {
                  const active = idx === presetIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPresetIndex(idx)}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-left transition-colors duration-200 cursor-pointer ${
                        active
                          ? "bg-white/[0.11] text-white"
                          : "bg-white/[0.03] text-[#ADADA6] hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      <div>
                        <span className="block text-sm font-semibold">{p.label}</span>
                        <span className="block text-xs text-[#ADADA6]">{p.subtitle}</span>
                      </div>
                      <span
                        className={`h-2 w-2 rounded-full transition-transform shrink-0 ${
                          active ? "bg-white scale-110" : "bg-white/20"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#ADADA6]">Scanner language</p>
                <div className="inline-flex rounded-full bg-[#1B1B1A] p-1">
                  {SUPPORTED_LOCALES.map((loc) => {
                    const active = locale === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setLocale(loc)}
                        className={`min-h-9 rounded-full px-3 text-xs font-semibold tabular transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F7F7F5] text-[#0E0E0E]"
                            : "text-[#ADADA6] hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {LOCALE_NAMES[loc]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#ADADA6]">View</p>
                <div className="inline-flex rounded-full bg-[#1B1B1A] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("scan")}
                    className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === "scan"
                        ? "bg-[#F7F7F5] text-[#0E0E0E]"
                        : "text-[#ADADA6] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    Scan Screen
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("tag")}
                    className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewMode === "tag"
                        ? "bg-[#F7F7F5] text-[#0E0E0E]"
                        : "text-[#ADADA6] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    Print Sizes
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 flex justify-center lg:justify-end">
            <div className="w-full max-w-md">
              {viewMode === "scan" ? (
                <TriageCardView
                  locale={locale}
                  data={{
                    displayName: scenario.name,
                    bloodGroup: scenario.bloodGroup,
                    onBloodThinners: scenario.onBloodThinners,
                    allergies: scenario.allergies,
                    visibility: scenario.visibility,
                    contacts: [
                      {
                        name: scenario.contactName,
                        relation: scenario.contactRelation,
                        phone: scenario.contactPhone,
                      },
                    ],
                  }}
                />
              ) : (
                <div className="w-full rounded-2xl bg-white p-6 sm:p-7 text-[#0E0E0E] divide-y divide-[rgba(14,14,14,0.08)]">
                  <div className="pb-4 flex items-center justify-between">
                    <span className="text-sm font-semibold">Print &amp; Wallet Kit</span>
                    <span className="text-xs text-[#575752] tabular">
                      100% scale · 30% ECC
                    </span>
                  </div>

                  <div className="py-5 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-lg font-semibold tracking-tight">
                        {scenario.name}
                      </p>
                      <p className="text-xs text-[#575752] tabular">
                        ICE: {scenario.contactPhone}
                      </p>
                    </div>
                    <span className="rounded-xl bg-[#D61F1F] px-3.5 py-2 text-sm font-bold text-white tabular">
                      {dict.bloodGroups[scenario.bloodGroup]}
                    </span>
                  </div>

                  <div className="pt-4 grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-[#0E0E0E] tabular">35 × 35 mm</p>
                      <p className="mt-0.5 text-[#575752]">Helmet sticker</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#0E0E0E] tabular">45 × 45 mm</p>
                      <p className="mt-0.5 text-[#575752]">Phone case</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#0E0E0E] tabular">1170 × 2532</p>
                      <p className="mt-0.5 text-[#575752]">Lock screen</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
