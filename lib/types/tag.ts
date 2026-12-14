export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "UNKNOWN",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const ALLERGY_CODES = [
  "PENICILLIN",
  "AMOXICILLIN",
  "SULFA",
  "NSAIDS",
  "ASPIRIN",
  "LATEX",
  "PEANUTS",
  "TREE_NUTS",
  "SHELLFISH",
  "EGGS",
  "DAIRY",
  "BEE_STINGS",
  "IODINE_CONTRAST",
] as const;

export type AllergyCode = (typeof ALLERGY_CODES)[number];

export const CONDITION_CODES = [
  "DIABETES_T1",
  "DIABETES_T2",
  "EPILEPSY",
  "ASTHMA",
  "SEVERE_ANAPHYLAXIS",
  "HEART_CONDITION",
  "HYPERTENSION",
  "PACEMAKER",
  "HEMOPHILIA",
  "KIDNEY_DISEASE",
  "STROKE_HISTORY",
] as const;

export type ConditionCode = (typeof CONDITION_CODES)[number];

export const RELATION_CODES = [
  "SPOUSE",
  "PARENT",
  "CHILD",
  "SIBLING",
  "PARTNER",
  "FRIEND",
  "DOCTOR",
  "OTHER",
] as const;

export type RelationCode = (typeof RELATION_CODES)[number];

export const ORGAN_DONOR_STATUSES = ["yes", "no", "unspecified"] as const;
export type OrganDonorStatus = (typeof ORGAN_DONOR_STATUSES)[number];

export const VISIBILITY_MODES = ["full", "minimal"] as const;
export type VisibilityMode = (typeof VISIBILITY_MODES)[number];

export interface EmergencyContact {
  name: string;
  relation: RelationCode;
  phone: string;
}

export interface TagProfile {
  shortId: string;
  ownerUid: string;
  displayName: string;
  bloodGroup: BloodGroup;
  onBloodThinners: boolean;
  allergies: AllergyCode[];
  customAllergies?: string[];
  conditions: ConditionCode[];
  medications: string;
  contacts: EmergencyContact[];
  organDonor: OrganDonorStatus;
  visibility: VisibilityMode;
  notes: string;
  createdAt: string;
  updatedAt: string;
  scanCount: number;
  lastScannedAt: string | null;
}

export interface TagInput {
  displayName: string;
  bloodGroup: BloodGroup;
  onBloodThinners: boolean;
  allergies: AllergyCode[];
  customAllergies: string[];
  conditions: ConditionCode[];
  medications: string;
  contacts: EmergencyContact[];
  organDonor: OrganDonorStatus;
  visibility: VisibilityMode;
  notes: string;
}

export interface PublicTagProjection {
  shortId: string;
  displayName: string;
  bloodGroup: BloodGroup;
  onBloodThinners: boolean;
  allergies: AllergyCode[];
  customAllergies: string[];
  conditions: ConditionCode[];
  medications: string;
  contacts: EmergencyContact[];
  organDonor: OrganDonorStatus;
  visibility: VisibilityMode;
  notes: string;
  updatedAt: string;
}
