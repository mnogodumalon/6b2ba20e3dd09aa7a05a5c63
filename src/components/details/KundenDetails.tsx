import type { Kunden, Fahrraeder } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface KundenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Kunden;
  /** 1:N „Fahrräder" (kunde): VOLLE Liste — der Block filtert auf diesen Record. */
  fahrraederList: Fahrraeder[];
  /** Zeilen-Klick → overlay.push auf das Fahrraeder-Detail (nie der Edit-Dialog). */
  onOpenFahrraeder: (record: Fahrraeder) => void;
  /** Kontextuelles „+": öffnet den Fahrraeder-Dialog mit diesem Record vorgesetzt. */
  onAddFahrraeder?: () => void;
}

export function KundenDetails({
  record,
  fahrraederList,
  onOpenFahrraeder,
  onAddFahrraeder,
}: KundenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('kunden', 'kunde_nachname')} value={record.fields.kunde_nachname} format="text" />
        <RecordField label={fieldLabel('kunden', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('kunden', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('kunden', 'kunde_vorname')} value={record.fields.kunde_vorname} format="text" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('fahrraeder')}
        items={fahrraederList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: displayNameOf('fahrraeder', r.fields as Record<string, unknown>) || appLabel('fahrraeder'), meta: undefined })}
        onOpen={onOpenFahrraeder}
        onAdd={onAddFahrraeder}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.KUNDEN} recordId={record.record_id} readOnly={!perms.canWrite('kunden')} />
    </>
  );
}
