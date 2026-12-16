// The fields of a new brief, taken from what the browser sent. Only these keys are kept, each
// cleaned to one short line, because they reach brief.json and from there Claude's prompt.
import { DEVICE_SIZES } from "./version-lib.mjs";

const line = (value, max) =>
  (typeof value === "string" ? value : "").replace(/\s+/g, " ").trim().slice(0, max);

/** { ok: true, fields } or { ok: false, error }; title is added by the caller */
export function briefFields(input) {
  const raw = input && typeof input === "object" ? input : {};
  const devices = [
    ...new Set(
      (Array.isArray(raw.devices) ? raw.devices : []).filter(
        (id) => typeof id === "string" && Object.hasOwn(DEVICE_SIZES, id),
      ),
    ),
  ];
  if (devices.length === 0) return { ok: false, error: "Choose at least one device." };
  const startDevice =
    typeof raw.startDevice === "string" && devices.includes(raw.startDevice) ? raw.startDevice : devices[0];
  const fields = {
    devices,
    startDevice,
    where: raw.where === "studio" ? "studio" : "claude-code",
    flows: (Array.isArray(raw.flows) ? raw.flows : [])
      .map((flow) => line(flow, 200))
      .filter(Boolean)
      .slice(0, 20),
  };
  // Empty means "read it from the PRD": the key is left out, so the first-build prompt's fallback applies
  const language = line(raw.language, 200);
  if (language) fields.language = language;
  const modelScreen = line(raw.modelScreen, 200);
  fields.modelScreen = modelScreen;
  return { ok: true, fields };
}

export const titleLine = (title) => line(title, 80);
