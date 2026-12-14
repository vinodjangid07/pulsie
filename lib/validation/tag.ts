import { z } from "zod";
import {
  ALLERGY_CODES,
  BLOOD_GROUPS,
  CONDITION_CODES,
  ORGAN_DONOR_STATUSES,
  RELATION_CODES,
  VISIBILITY_MODES,
  type PublicTagProjection,
  type TagProfile,
} from "@/lib/types/tag";

export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

export const emergencyContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Contact name is required.")
    .max(40, "Contact name must be 40 characters or fewer."),
  relation: z.enum(RELATION_CODES),
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((val) => /^\+?[0-9]{7,15}$/.test(val), {
      message: "Enter a valid phone number (7–15 digits, optional + country code).",
    }),
});

export const tagInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Display name or nickname is required.")
    .max(40, "Display name must be 40 characters or fewer."),
  bloodGroup: z.enum(BLOOD_GROUPS),
  onBloodThinners: z.boolean(),
  allergies: z
    .array(z.enum(ALLERGY_CODES))
    .max(ALLERGY_CODES.length)
    .transform((items) => Array.from(new Set(items))),
  customAllergies: z
    .array(z.string().trim().min(1).max(40))
    .max(10, "You can add up to 10 custom allergies.")
    .optional()
    .default([])
    .transform((items) => {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const item of items) {
        const key = item.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push(item);
        }
      }
      return out;
    }),
  conditions: z
    .array(z.enum(CONDITION_CODES))
    .max(CONDITION_CODES.length)
    .transform((items) => Array.from(new Set(items))),
  medications: z
    .string()
    .trim()
    .max(160, "Medications must be 160 characters or fewer."),
  contacts: z
    .array(emergencyContactSchema)
    .min(1, "Add at least 1 emergency contact.")
    .max(2, "You can add up to 2 emergency contacts."),
  organDonor: z.enum(ORGAN_DONOR_STATUSES),
  visibility: z.enum(VISIBILITY_MODES),
  notes: z
    .string()
    .trim()
    .max(200, "Notes must be 200 characters or fewer."),
});

// Strip private owner fields and hide detailed medical info when visibility is minimal.
export function toPublicTagProjection(tag: TagProfile): PublicTagProjection {
  const isFull = tag.visibility === "full";

  return {
    shortId: tag.shortId,
    displayName: tag.displayName,
    bloodGroup: tag.bloodGroup,
    onBloodThinners: isFull ? tag.onBloodThinners : false,
    allergies: isFull ? tag.allergies : [],
    customAllergies: isFull ? (tag.customAllergies ?? []) : [],
    conditions: isFull ? tag.conditions : [],
    medications: isFull ? tag.medications : "",
    contacts: tag.contacts,
    organDonor: isFull ? tag.organDonor : "unspecified",
    visibility: tag.visibility,
    notes: isFull ? tag.notes : "",
    updatedAt: tag.updatedAt,
  };
}
