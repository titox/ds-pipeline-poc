// Mock data (PRD section 7): invented sample values, never a real customer or installation.

export const INSTALLATION = {
  id: "123344324",
  name: "Main home",
  address: "Calle Ejemplo 1, 2º A",
  owner: "Ana García López",
  language: "English",
};

export const USER = { initials: "AG", name: "Ana García" };

export const DETECTORS = ["Living room", "Kitchen"] as const;

export const PET_TYPES = ["Dog", "Cat", "Bird", "Other", "No pets"] as const;
export type PetType = (typeof PET_TYPES)[number];

/** Saved Pet Mode set-up: null until the flow is completed (M-5) */
export type PetMode = { name: string; types: PetType[]; detectors: string[] } | null;

export type Step1Values = { name: string; types: PetType[] };

/** P-7: "No pets" cannot be combined with the other options */
export function nextTypes(before: PetType[], after: PetType[]): PetType[] {
  const added = after.filter((type) => !before.includes(type));
  if (added.includes("No pets")) return ["No pets"];
  if (added.length > 0) return after.filter((type) => type !== "No pets");
  return after;
}

/** P-8: a name and a pet type, or "No pets" alone */
export const canContinue = ({ name, types }: Step1Values) =>
  types.includes("No pets") || (name.trim() !== "" && types.length > 0);

