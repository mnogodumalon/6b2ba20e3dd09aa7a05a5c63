import type { Auftraege, Fahrraeder, Mechaniker, Ersatzteile } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface AuftraegeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Auftraege;
  /** N:1-Ziel „Fahrraeder": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  fahrraederList: Fahrraeder[];
  /** Klick auf die Fahrraeder-Relation → overlay.push auf dessen Detail. */
  onOpenFahrraeder?: (record: Fahrraeder) => void;
  /** N:1-Ziel „Mechaniker": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  mechanikerList: Mechaniker[];
  /** Klick auf die Mechaniker-Relation → overlay.push auf dessen Detail. */
  onOpenMechaniker?: (record: Mechaniker) => void;
  /** 1:N „Ersatzteile" (auftrag): VOLLE Liste — der Block filtert auf diesen Record. */
  ersatzteileList: Ersatzteile[];
  /** Zeilen-Klick → overlay.push auf das Ersatzteile-Detail (nie der Edit-Dialog). */
  onOpenErsatzteile: (record: Ersatzteile) => void;
  /** Kontextuelles „+": öffnet den Ersatzteile-Dialog mit diesem Record vorgesetzt. */
  onAddErsatzteile?: () => void;
}

export function AuftraegeDetails({
  record,
  fahrraederList,
  onOpenFahrraeder,
  mechanikerList,
  onOpenMechaniker,
  ersatzteileList,
  onOpenErsatzteile,
  onAddErsatzteile,
}: AuftraegeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const fahrradTarget = fahrraederList.find(r => r.record_id === extractRecordId(record.fields.fahrrad));
  const mechanikerTarget = mechanikerList.find(r => r.record_id === extractRecordId(record.fields.mechaniker));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('auftraege', 'annahmedatum')} value={record.fields.annahmedatum} format="date" />
        <RecordField label={fieldLabel('auftraege', 'abholtermin')} value={record.fields.abholtermin} format="date" />
        <RecordField label={fieldLabel('auftraege', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('auftraege', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('auftraege', 'fahrrad')}
          name={fahrradTarget ? (displayNameOf('fahrraeder', fahrradTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[fahrradTarget?.fields.modell, fahrradTarget?.fields.rahmennummer].filter(Boolean).join(' · ') || undefined}
          onClick={fahrradTarget && onOpenFahrraeder ? () => onOpenFahrraeder!(fahrradTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('auftraege', 'mechaniker')}
          name={mechanikerTarget ? (displayNameOf('mechaniker', mechanikerTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[mechanikerTarget?.fields.mechaniker_nachname, mechanikerTarget?.fields.kuerzel].filter(Boolean).join(' · ') || undefined}
          onClick={mechanikerTarget && onOpenMechaniker ? () => onOpenMechaniker!(mechanikerTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('ersatzteile')}
        items={ersatzteileList.filter(r => extractRecordId(r.fields.auftrag) === record.record_id)}
        map={r => ({ name: displayNameOf('ersatzteile', r.fields as Record<string, unknown>) || appLabel('ersatzteile'), meta: undefined })}
        onOpen={onOpenErsatzteile}
        onAdd={onAddErsatzteile}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.AUFTRAEGE} recordId={record.record_id} readOnly={!perms.canWrite('auftraege')} />
    </>
  );
}
