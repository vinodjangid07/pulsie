"use client";

import { useState } from "react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LOCALE_NAMES, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/types";
import type { PublicTagProjection } from "@/lib/types/tag";

interface ResponderCardProps {
  tag: PublicTagProjection;
  initialLocale: Locale;
}

function formatDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function ResponderCard({ tag, initialLocale }: ResponderCardProps) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [dark, setDark] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [locatingIndex, setLocatingIndex] = useState<number | null>(null);

  const dict = getDictionary(locale);

  const pageBg = dark ? "bg-[#0B0B0B] text-[#F7F7F5]" : "bg-[#F7F7F5] text-[#0E0E0E]";
  const cardBg = dark ? "bg-[#161615]" : "bg-white";
  const chipBg = dark ? "bg-[#242422] text-[#F7F7F5]" : "bg-[#F7F7F5] text-[#0E0E0E]";
  const divideClass = dark
    ? "divide-white/10"
    : "divide-[rgba(14,14,14,0.10)]";
  const borderTopClass = dark
    ? "border-white/10"
    : "border-[rgba(14,14,14,0.10)]";
  const mutedText = dark ? "text-[#A6A6A0]" : "text-[#575752]";

  const customAllergies = tag.customAllergies ?? [];
  const hasAnyAllergy = tag.allergies.length > 0 || customAllergies.length > 0;
  const hasMedicalHistory =
    tag.visibility === "full" &&
    (tag.conditions.length > 0 ||
      tag.medications.length > 0 ||
      tag.notes.length > 0);

  function handleSendGpsSms(phone: string, index: number) {
    setGpsStatus(null);
    const prefix = `${dict.ui.gpsSmsBodyPrefix} ${tag.displayName}.`;

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus(dict.ui.gpsUnavailable);
      window.location.assign(`sms:${phone}?body=${encodeURIComponent(prefix)}`);
      return;
    }

    setLocatingIndex(index);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingIndex(null);
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        const body = `${prefix} GPS: ${mapsUrl}`;
        window.location.assign(`sms:${phone}?body=${encodeURIComponent(body)}`);
      },
      () => {
        setLocatingIndex(null);
        setGpsStatus(dict.ui.gpsUnavailable);
        window.location.assign(`sms:${phone}?body=${encodeURIComponent(prefix)}`);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
    );
  }

  return (
    <div className={`min-h-screen ${pageBg} pb-14 transition-colors duration-200`}>
      <header className="mx-auto max-w-xl px-4 pt-5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E0E0E]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M2 13H6.5L9 5L12.5 19L15.5 9.5L17.5 13H22"
                  stroke="#D61F1F"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-semibold text-sm tracking-tight">
              {dict.ui.emergencyProfile}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`inline-flex rounded-full p-1 ${
                dark ? "bg-[#1C1C1A]" : "bg-[#ECECE8]"
              }`}
            >
              {SUPPORTED_LOCALES.map((loc) => {
                const active = locale === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocale(loc)}
                    className={`min-h-9 rounded-full px-2.5 text-xs font-semibold tabular transition-colors cursor-pointer ${
                      active
                        ? dark
                          ? "bg-[#F7F7F5] text-[#0E0E0E]"
                          : "bg-[#0E0E0E] text-white"
                        : dark
                          ? "text-[#A6A6A0] hover:text-white"
                          : "text-[#575752] hover:text-[#0E0E0E]"
                    }`}
                  >
                    {LOCALE_NAMES[loc]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              className={`min-h-10 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                dark
                  ? "bg-[#1C1C1A] text-white hover:bg-[#2A2A27]"
                  : "bg-[#0E0E0E] text-white hover:bg-[#262624]"
              }`}
            >
              {dark ? dict.ui.highContrastLight : dict.ui.highContrastDark}
            </button>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 pt-2">
        <article className={`rounded-2xl p-6 sm:p-8 ${cardBg} divide-y ${divideClass}`}>
          <section className="pb-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className={`text-xs font-medium ${mutedText}`}>
                  {dict.ui.lastUpdated}: {formatDate(tag.updatedAt, locale)}
                </p>
                <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] break-words">
                  {tag.displayName}
                </h1>
              </div>

              <div className="shrink-0 rounded-xl bg-[#D61F1F] px-4 py-3 text-center text-white">
                <span className="block text-[11px] font-medium leading-tight opacity-90">
                  {dict.ui.bloodGroup}
                </span>
                <span className="mt-1 block text-3xl font-bold leading-none tabular">
                  {dict.bloodGroups[tag.bloodGroup]}
                </span>
              </div>
            </div>

            {tag.onBloodThinners && (
              <div
                role="alert"
                className="inline-flex items-center gap-2.5 pt-1 text-sm font-semibold"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded-full bg-[#D61F1F] shrink-0"
                />
                <span>{dict.ui.onBloodThinners}</span>
              </div>
            )}
          </section>

          {tag.visibility === "minimal" ? (
            <section className="py-5">
              <p className={`text-sm font-medium ${mutedText}`}>
                {dict.ui.minimalViewNotice}
              </p>
            </section>
          ) : (
            <section className="py-6 space-y-3">
              <h2 className="text-sm font-semibold">{dict.ui.severeAllergies}</h2>
              {hasAnyAllergy ? (
                <ul className="flex flex-wrap gap-2">
                  {tag.allergies.map((code) => (
                    <li
                      key={code}
                      className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${chipBg}`}
                    >
                      {dict.allergies[code]}
                    </li>
                  ))}
                  {customAllergies.map((label) => (
                    <li
                      key={`custom-${label}`}
                      className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${chipBg}`}
                    >
                      {label}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`text-sm font-medium ${mutedText}`}>
                  {dict.ui.noKnownAllergies}
                </p>
              )}
            </section>
          )}

          <section className="py-6 space-y-4">
            <h2 className="text-sm font-semibold">{dict.ui.emergencyContacts}</h2>

            {gpsStatus && (
              <p className={`text-xs font-medium ${mutedText}`}>{gpsStatus}</p>
            )}

            <div className="space-y-6">
              {tag.contacts.map((contact, idx) => (
                <div
                  key={`${contact.phone}-${idx}`}
                  className={idx > 0 ? `pt-6 border-t ${borderTopClass}` : ""}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-lg font-semibold tracking-tight">{contact.name}</p>
                    <span className={`text-xs font-medium ${mutedText}`}>
                      {dict.relations[contact.relation]}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-semibold tabular">
                    {contact.phone}
                  </p>

                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    <a
                      href={`tel:${contact.phone}`}
                      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${
                        dark
                          ? "bg-[#F7F7F5] text-[#0E0E0E] hover:bg-white"
                          : "bg-[#0E0E0E] text-white hover:bg-[#262624]"
                      }`}
                    >
                      <svg
                        width="15"
                        height="15"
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
                      <span>{dict.ui.callNow} {contact.name}</span>
                    </a>

                    <button
                      type="button"
                      disabled={locatingIndex === idx}
                      onClick={() => handleSendGpsSms(contact.phone, idx)}
                      className={`inline-flex min-h-12 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                        dark
                          ? "bg-[#242422] text-[#F7F7F5] hover:bg-[#32322E]"
                          : "bg-[#ECECE8] text-[#0E0E0E] hover:bg-[#DFDFDA]"
                      }`}
                    >
                      {locatingIndex === idx ? "Locating…" : dict.ui.sendGpsSms}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {hasMedicalHistory && (
            <section className="py-6 space-y-4">
              <h2 className="text-sm font-semibold">{dict.ui.conditionsAndMeds}</h2>

              {tag.conditions.length > 0 && (
                <div>
                  <p className={`text-xs font-medium mb-2 ${mutedText}`}>
                    {dict.ui.conditions}
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {tag.conditions.map((code) => (
                      <li
                        key={code}
                        className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${chipBg}`}
                      >
                        {dict.conditions[code]}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tag.medications.length > 0 && (
                <div>
                  <p className={`text-xs font-medium mb-1 ${mutedText}`}>
                    {dict.ui.medications}
                  </p>
                  <p className="text-base font-medium">{tag.medications}</p>
                </div>
              )}

              {tag.notes.length > 0 && (
                <div className="pt-1">
                  <p className={`text-xs font-medium mb-1 ${mutedText}`}>
                    {dict.ui.ownerNoteUntranslated}
                  </p>
                  <p className="text-sm leading-relaxed font-medium">{tag.notes}</p>
                </div>
              )}
            </section>
          )}

          <footer className="pt-5 space-y-2">
            {tag.visibility === "full" && tag.organDonor !== "unspecified" && (
              <p className="text-sm font-semibold">
                {dict.ui.organDonor}: {dict.organDonor[tag.organDonor]}
              </p>
            )}
            <p className={`text-xs leading-relaxed ${mutedText}`}>
              {dict.ui.safetyDisclaimer}
            </p>
          </footer>
        </article>
      </main>
    </div>
  );
}
