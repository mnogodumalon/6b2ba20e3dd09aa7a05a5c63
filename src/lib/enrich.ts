import type { EnrichedAuftraege, EnrichedErsatzteile, EnrichedFahrraeder } from '@/types/enriched';
import type { Auftraege, Ersatzteile, Fahrraeder, Kunden, Mechaniker } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface FahrraederMaps {
  kundenMap: Map<string, Kunden>;
}

export function enrichFahrraeder(
  fahrraeder: Fahrraeder[],
  maps: FahrraederMaps
): EnrichedFahrraeder[] {
  return fahrraeder.map(r => ({
    ...r,
    kundeName: resolveDisplay(r.fields.kunde, maps.kundenMap, 'kunde_nachname'),
  }));
}

interface AuftraegeMaps {
  fahrraederMap: Map<string, Fahrraeder>;
  mechanikerMap: Map<string, Mechaniker>;
}

export function enrichAuftraege(
  auftraege: Auftraege[],
  maps: AuftraegeMaps
): EnrichedAuftraege[] {
  return auftraege.map(r => ({
    ...r,
    fahrradName: resolveDisplay(r.fields.fahrrad, maps.fahrraederMap, 'marke'),
    mechanikerName: resolveDisplay(r.fields.mechaniker, maps.mechanikerMap, 'mechaniker_vorname'),
  }));
}

interface ErsatzteileMaps {
  auftraegeMap: Map<string, Auftraege>;
}

export function enrichErsatzteile(
  ersatzteile: Ersatzteile[],
  maps: ErsatzteileMaps
): EnrichedErsatzteile[] {
  return ersatzteile.map(r => ({
    ...r,
    auftragName: resolveDisplay(r.fields.auftrag, maps.auftraegeMap, 'beschreibung'),
  }));
}
