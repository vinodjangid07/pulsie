import type {
  AllergyCode,
  BloodGroup,
  ConditionCode,
  OrganDonorStatus,
  RelationCode,
} from "@/lib/types/tag";

export const SUPPORTED_LOCALES = ["en", "hi", "es", "fr", "de"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "EN",
  hi: "HI",
  es: "ES",
  fr: "FR",
  de: "DE",
};

export interface ResponderDictionary {
  ui: {
    emergencyProfile: string;
    bloodGroup: string;
    onBloodThinners: string;
    severeAllergies: string;
    noKnownAllergies: string;
    emergencyContacts: string;
    callNow: string;
    sendGpsSms: string;
    gpsSmsBodyPrefix: string;
    gpsUnavailable: string;
    conditionsAndMeds: string;
    conditions: string;
    medications: string;
    ownerNoteUntranslated: string;
    organDonor: string;
    lastUpdated: string;
    minimalViewNotice: string;
    safetyDisclaimer: string;
    highContrastDark: string;
    highContrastLight: string;
    tagNotFoundTitle: string;
    tagNotFoundBody: string;
  };
  bloodGroups: Record<BloodGroup, string>;
  allergies: Record<AllergyCode, string>;
  conditions: Record<ConditionCode, string>;
  relations: Record<RelationCode, string>;
  organDonor: Record<OrganDonorStatus, string>;
}
