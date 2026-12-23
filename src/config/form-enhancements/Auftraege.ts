// Auto-generated. Per-entity form-enhancements config for "Aufträge".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["fahrrad", "status", {"row": ["annahmedatum", "abholtermin"], "cols": "1fr 1fr"}, "mechaniker", "beschreibung"],
  defaults: {
    'annahmedatum': { kind: 'today' },
    'abholtermin': { kind: 'todayOffset', days: 3 },
    'status': { kind: 'lookup', key: 'angenommen', label: 'Angenommen' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
