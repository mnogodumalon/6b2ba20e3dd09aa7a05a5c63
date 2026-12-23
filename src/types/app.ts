import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Kunden {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    kunde_nachname?: string;
    telefon?: string;
    email?: string;
    kunde_vorname?: string;
  };
}

export interface Mechaniker {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    mechaniker_vorname?: string;
    mechaniker_nachname?: string;
    kuerzel?: string;
  };
}

export interface Fahrraeder {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    marke?: string;
    modell?: string;
    rahmennummer?: string;
    kunde?: RecordUrl; // applookup -> URL zu 'Kunden' Record
  };
}

export interface Auftraege {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    fahrrad?: RecordUrl; // applookup -> URL zu 'Fahrraeder' Record
    mechaniker?: RecordUrl; // applookup -> URL zu 'Mechaniker' Record
    annahmedatum?: string; // Format: YYYY-MM-DD oder ISO String
    abholtermin?: string; // Format: YYYY-MM-DD oder ISO String
    status?: LookupValue;
    beschreibung?: string;
  };
}

export interface Ersatzteile {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    auftrag?: RecordUrl; // applookup -> URL zu 'Auftraege' Record
    bezeichnung?: string;
    menge?: number;
    einzelpreis?: number;
  };
}

export const APP_IDS = {
  KUNDEN: '6b2ba1eeb082da5dfce7c81a',
  MECHANIKER: '6b2ba1f218f5ffd670b419c1',
  FAHRRAEDER: '6b2ba1f3b3faf685313a5f7e',
  AUFTRAEGE: '6b2ba1f4a3055996b9033b62',
  ERSATZTEILE: '6b2ba1f5a31b60172b08583f',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'auftraege': {
    status: [{ key: "angenommen", get label() { return lookupLabel('auftraege', 'status', "angenommen") ?? "Angenommen"; } }, { key: "in_arbeit", get label() { return lookupLabel('auftraege', 'status', "in_arbeit") ?? "In Arbeit"; } }, { key: "fertig", get label() { return lookupLabel('auftraege', 'status', "fertig") ?? "Fertig"; } }, { key: "abgeholt", get label() { return lookupLabel('auftraege', 'status', "abgeholt") ?? "Abgeholt"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'kunden': {
    'kunde_nachname': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
    'kunde_vorname': 'string/text',
  },
  'mechaniker': {
    'mechaniker_vorname': 'string/text',
    'mechaniker_nachname': 'string/text',
    'kuerzel': 'string/text',
  },
  'fahrraeder': {
    'marke': 'string/text',
    'modell': 'string/text',
    'rahmennummer': 'string/text',
    'kunde': 'applookup/select',
  },
  'auftraege': {
    'fahrrad': 'applookup/select',
    'mechaniker': 'applookup/select',
    'annahmedatum': 'date/date',
    'abholtermin': 'date/date',
    'status': 'lookup/select',
    'beschreibung': 'string/textarea',
  },
  'ersatzteile': {
    'auftrag': 'applookup/select',
    'bezeichnung': 'string/text',
    'menge': 'number',
    'einzelpreis': 'number',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKunden = StripLookup<Kunden['fields']>;
export type CreateMechaniker = StripLookup<Mechaniker['fields']>;
export type CreateFahrraeder = StripLookup<Fahrraeder['fields']>;
export type CreateAuftraege = StripLookup<Auftraege['fields']>;
export type CreateErsatzteile = StripLookup<Ersatzteile['fields']>;