import type { Mechaniker, Auftraege } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface MechanikerDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Mechaniker;
  /** 1:N „Aufträge" (mechaniker): VOLLE Liste — der Block filtert auf diesen Record. */
  auftraegeList: Auftraege[];
  /** Zeilen-Klick → overlay.push auf das Auftraege-Detail (nie der Edit-Dialog). */
  onOpenAuftraege: (record: Auftraege) => void;
  /** Kontextuelles „+": öffnet den Auftraege-Dialog mit diesem Record vorgesetzt. */
  onAddAuftraege?: () => void;
}

export function MechanikerDetails({
  record,
  auftraegeList,
  onOpenAuftraege,
  onAddAuftraege,
}: MechanikerDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('mechaniker', 'mechaniker_vorname')} value={record.fields.mechaniker_vorname} format="text" />
        <RecordField label={fieldLabel('mechaniker', 'mechaniker_nachname')} value={record.fields.mechaniker_nachname} format="text" />
        <RecordField label={fieldLabel('mechaniker', 'kuerzel')} value={record.fields.kuerzel} format="text" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('auftraege')}
        items={auftraegeList.filter(r => extractRecordId(r.fields.mechaniker) === record.record_id)}
        map={r => ({ name: displayNameOf('auftraege', r.fields as Record<string, unknown>) || appLabel('auftraege'), meta: displayPart(r.fields.annahmedatum) })}
        onOpen={onOpenAuftraege}
        onAdd={onAddAuftraege}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.MECHANIKER} recordId={record.record_id} readOnly={!perms.canWrite('mechaniker')} />
    </>
  );
}
