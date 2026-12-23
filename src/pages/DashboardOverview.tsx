import { useMemo, useState } from 'react';
import { format, addDays, parseISO } from 'date-fns';
import { IconAlertTriangle, IconPlus, IconTool, IconTruckDelivery } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { EnrichedAuftraege } from '@/types/enriched';
import { LOOKUP_OPTIONS } from '@/types/app';
import { formatDate, lookupKey } from '@/lib/formatters';
import { tx, appLabel } from '@/i18n';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { KanbanWidget, type KanbanCard } from '@/components/widgets/KanbanWidget';
import { ChartWidget, type ChartRow, type ChartSegment } from '@/components/widgets/ChartWidget';

const NEXT_STATUS: Record<string, string> = { angenommen: 'in_arbeit', in_arbeit: 'fertig', fertig: 'abgeholt' };

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'auftraege') return undefined;
      const rec = top.record as EnrichedAuftraege;
      return advanceAction(rec) ?? undefined;
    },
  });
  const clock = useClock();
  const todayKey = format(clock, 'yyyy-MM-dd');
  const weekKey = format(addDays(clock, 7), 'yyyy-MM-dd');
  const [filter, setFilter] = useState<'all' | 'today' | 'nomech' | 'overdue'>('all');
  const [sel, setSel] = useState<ChartSegment<EnrichedAuftraege> | null>(null);

  const alle: EnrichedAuftraege[] = crud.enriched.auftraege;
  // Abgeholte Aufträge sind ausgeblendet
  const offen = useMemo(() => alle.filter(a => lookupKey(a.fields.status) !== 'abgeholt'), [alle]);
  const dueKey = (a: EnrichedAuftraege) => (a.fields.abholtermin ?? '').slice(0, 10);
  const ueberfaellig = useMemo(
    () => offen.filter(a => dueKey(a) && dueKey(a) < todayKey).sort((a, b) => dueKey(a).localeCompare(dueKey(b))),
    [offen, todayKey],
  );
  const heute = offen.filter(a => dueKey(a) === todayKey);
  const ohneMech = offen.filter(a => !a.fields.mechaniker);
  const kommend = useMemo(
    () => offen.filter(a => dueKey(a) > todayKey && dueKey(a) <= weekKey).sort((a, b) => dueKey(a).localeCompare(dueKey(b))),
    [offen, todayKey, weekKey],
  );
  const fertig = offen.filter(a => lookupKey(a.fields.status) === 'fertig');

  function advanceAction(a: EnrichedAuftraege): { label: string; onClick: () => void } | null {
    const next = NEXT_STATUS[lookupKey(a.fields.status) ?? ''];
    if (!next) return null;
    const go = flowActionFor('auftraege', 'status', a.record_id, next);
    if (!go) return null;
    const label = next === 'in_arbeit' ? tx('In Arbeit nehmen') : next === 'fertig' ? tx('Fertig melden') : tx('Als abgeholt buchen');
    return { label, onClick: go };
  }

  const title = (a: EnrichedAuftraege) => a.fahrradName || tx('Fahrrad');
  const open = (a: EnrichedAuftraege) => crud.auftraege.openDetail(a);

  const visible = useMemo(() => offen.filter(a => {
    if (filter === 'today' && dueKey(a) !== todayKey) return false;
    if (filter === 'nomech' && a.fields.mechaniker) return false;
    if (filter === 'overdue' && !(dueKey(a) && dueKey(a) < todayKey)) return false;
    if (sel && !sel.test({ id: `auftraege:${a.record_id}`, data: a })) return false;
    return true;
  }), [offen, filter, sel, todayKey]);

  const columns = (LOOKUP_OPTIONS['auftraege']?.['status'] ?? [])
    .filter(o => o.key !== 'abgeholt')
    .map(o => ({ key: o.key, label: o.label, tone: o.key === 'fertig' ? ('success' as const) : o.key === 'in_arbeit' ? ('primary' as const) : ('default' as const) }));

  const cards: KanbanCard[] = [...visible]
    .sort((a, b) => (dueKey(a) || '9').localeCompare(dueKey(b) || '9'))
    .map(a => ({
      id: `auftraege:${a.record_id}`,
      column: lookupKey(a.fields.status) ?? 'angenommen',
      title: title(a),
      subtitle: [a.mechanikerName, a.fields.abholtermin ? tx`Abholung ${formatDate(a.fields.abholtermin)}` : ''].filter(Boolean).join(' · '),
    }));

  const chartRows: ChartRow<EnrichedAuftraege>[] = offen.map(a => ({ id: `auftraege:${a.record_id}`, data: a }));

  const onCardMove = (id: string, col: string) => {
    const rid = id.split(':')[1];
    const go = flowActionFor('auftraege', 'status', rid, col);
    if (!go) return tx('Status bitte im Ablauf „Auftrag weiterschalten“ ändern.');
    go();
    undoToast(tx('Status wird geändert'));
    return undefined;
  };

  const rowAction = (a: EnrichedAuftraege) => advanceAction(a) ?? undefined;
  const mkItems = (list: EnrichedAuftraege[]) => list.map(a => ({
    id: a.record_id,
    title: title(a),
    secondLine: (
      <>
        <span className="font-medium">{a.fields.status?.label}</span>
        <span className="text-muted-foreground"> · {a.mechanikerName || tx('ohne Mechaniker')} · {formatDate(a.fields.abholtermin)}</span>
      </>
    ),
    action: rowAction(a),
  }));
  const clickById = (list: EnrichedAuftraege[]) => (id: string) => {
    const r = list.find(x => x.record_id === id);
    if (r) open(r);
  };

  const heroAction = ueberfaellig[0] ? advanceAction(ueberfaellig[0]) : null;

  let context: string;
  if (alle.length === 0) context = tx('Noch keine Aufträge — nimm den ersten Auftrag an.');
  else if (ueberfaellig.length > 0) context = tx`${namen(ueberfaellig.map(a => title(a)))} wartet schon auf Abholung oder Bearbeitung.`;
  else if (heute.length > 0) context = tx`Heute fällig: ${namen(heute.map(a => title(a)))}.`;
  else if (fertig.length > 0) context = tx`Abholbereit: ${namen(fertig.map(a => title(a)))}.`;
  else if (offen.length > 0) context = tx`In der Werkstatt: ${namen(offen.map(a => title(a)))}.`;
  else context = tx('Alle Fahrräder sind abgeholt — die Werkstatt ist leer.');

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="#/intents/auftrag-annehmen" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <IconPlus size={16} className="shrink-0" />{tx('Auftrag annehmen')}
          </a>
          <a href="#/intents/ersatzteile-erfassen" className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium shadow-sm">
            <IconTool size={16} className="shrink-0" />{tx('Ersatzteile erfassen')}
          </a>
        </div>
      </div>

      <DashboardGrid
        variant="wide"
        hero={ueberfaellig.length > 0 && (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={heroAction ?? { label: tx('Anzeigen'), onClick: () => setFilter('overdue') }}
          >
            <b>{namen(ueberfaellig.map(a => title(a)))}</b>{' '}
            {tx`${countOf('auftraege', ueberfaellig.length, appLabel('auftraege'))} mit überfälligem Abholtermin — zuerst fällig war ${formatDate(ueberfaellig[0].fields.abholtermin)}.`}
          </HeroBanner>
        )}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Heute fällig')}
              value={heute.length}
              icon={<IconTruckDelivery size={18} className="text-muted-foreground" />}
              tone={heute.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'today' ? 'all' : 'today'))}
              active={filter === 'today'}
            />
            <StatStripItem
              title={tx('Ohne Mechaniker')}
              value={ohneMech.length}
              tone={ohneMech.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'nomech' ? 'all' : 'nomech'))}
              active={filter === 'nomech'}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={columns}
            onCardClick={c => { const r = offen.find(a => `auftraege:${a.record_id}` === c.id); if (r) open(r); }}
            onCardMove={onCardMove}
            onAddCard={crud.auftraege.canWrite ? (col) => crud.auftraege.openCreate({ status: col }) : undefined}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Diese Woche fällig')}
              items={mkItems(kommend)}
              onItemClick={clickById(kommend)}
              empty={{ text: tx('Keine Abholtermine in den nächsten 7 Tagen.') }}
            />
            <ChartWidget<EnrichedAuftraege>
              title={tx('Aufträge je Mechaniker')}
              rows={chartRows}
              dimension={{ kind: 'category', accessor: r => r.data.mechanikerName, label: tx('Mechaniker') }}
              interaction={{ mode: 'filter', selectedKey: sel?.key ?? null, onSelect: setSel }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
