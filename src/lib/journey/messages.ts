/**
 * Required-field messages — WRITTEN BY THE BUILD AGENT, never by a heuristic.
 *
 * The layer knows two things about an empty required field: that it is
 * required and what its label is. Out of that it can only say „„Anreise" ist
 * ein Pflichtfeld". What the person should do instead („Bitte einen Gast
 * auswählen.") is meaning, and meaning is the agent's: the Phase-2 orchestrator
 * writes one short instruction per required field — what is needed, not why — to
 * `.intents-staging/messages.json`, the integration step validates it against
 * the app metadata and renders it into the block below. Scaffold updates keep
 * the block. Do not edit outside the markers.
 *
 * Every door reads this and nothing else: `useStepForm` (flows and public
 * pages), the generated {Entity}Dialog and the public form's server-error line.
 * A field without a sentence falls back to the label sentence — never to a
 * bare „Dieses Feld ist erforderlich".
 *
 * Required fields per entity (from the base view):
 *   - kunden: kunde_nachname (Nachname), kunde_vorname (Vorname)
 *   - mechaniker: mechaniker_vorname (Vorname), mechaniker_nachname (Nachname), kuerzel (Kürzel)
 *   - fahrraeder: marke (Marke), modell (Modell), kunde (Kunde)
 *   - auftraege: fahrrad (Fahrrad), annahmedatum (Annahmedatum), status (Status)
 *   - ersatzteile: auftrag (Auftrag), bezeichnung (Bezeichnung), menge (Menge), einzelpreis (Einzelpreis (€))
 */
import { t, tx } from '@/i18n';
import { labelOf, type EntityKey } from './rules';

/** The writable fields of each entity — the keys a message may address (generated). */
export interface MessageFields {
  "kunden": "kunde_nachname" | "telefon" | "email" | "kunde_vorname";
  "mechaniker": "mechaniker_vorname" | "mechaniker_nachname" | "kuerzel";
  "fahrraeder": "marke" | "modell" | "rahmennummer" | "kunde";
  "auftraege": "fahrrad" | "mechaniker" | "annahmedatum" | "abholtermin" | "status" | "beschreibung";
  "ersatzteile": "auftrag" | "bezeichnung" | "menge" | "einzelpreis";
}
export type MessageFieldKey<E extends EntityKey> = E extends keyof MessageFields ? MessageFields[E] : never;

export const REQUIRED_MESSAGES: { [E in EntityKey]?: Partial<Record<MessageFieldKey<E>, string>> } = {
  // <custom:messages>
  kunden: { kunde_nachname: "Bitte den Nachnamen eingeben.", kunde_vorname: "Bitte den Vornamen eingeben." },
  mechaniker: { mechaniker_vorname: "Bitte den Vornamen eingeben.", mechaniker_nachname: "Bitte den Nachnamen eingeben.", kuerzel: "Bitte das Kürzel eingeben." },
  fahrraeder: { marke: "Bitte die Marke eingeben.", modell: "Bitte das Modell eingeben.", kunde: "Bitte einen Kunden auswählen." },
  auftraege: { fahrrad: "Bitte ein Fahrrad auswählen.", annahmedatum: "Bitte das Annahmedatum wählen.", status: "Bitte einen Status wählen." },
  ersatzteile: { auftrag: "Bitte einen Auftrag auswählen.", bezeichnung: "Bitte die Bezeichnung des Teils eingeben.", menge: "Bitte die Menge eingeben.", einzelpreis: "Bitte den Einzelpreis eingeben." },
  // </custom:messages>
};

/** The sentence shown when `key` of `entity` is required and empty — the
 *  agent's own text (translated at runtime like every page string), else the
 *  label sentence. Call it while rendering, not at module scope. */
export function requiredMessage(entity: EntityKey, key: string): string {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  if (own && own.trim()) return tx(own);
  return t('v_required', { label: labelOf(entity, key) });
}

/** True when the agent wrote a sentence for the field. */
export function hasOwnMessage(entity: EntityKey, key: string): boolean {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  return Boolean(own && own.trim());
}
