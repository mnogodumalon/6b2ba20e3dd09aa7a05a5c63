import type { Auftraege, Ersatzteile, Fahrraeder } from './app';

export type EnrichedFahrraeder = Fahrraeder & {
  kundeName: string;
};

export type EnrichedAuftraege = Auftraege & {
  fahrradName: string;
  mechanikerName: string;
};

export type EnrichedErsatzteile = Ersatzteile & {
  auftragName: string;
};
