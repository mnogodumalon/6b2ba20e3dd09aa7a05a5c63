/**
 * Auftrag annehmen — 4-Schritt-Wizard.
 * Steps: 1) Kunde wählen oder neu anlegen → 2) Fahrrad des Kunden wählen oder neu erfassen
 *        → 3) Mechaniker, Abholtermin und Beschreibung → 4) Prüfen & Auftrag anlegen.
 * Reads: kunden, fahrraeder, mechaniker. Writes: kunden (nur bei Bedarf), fahrraeder (nur bei Bedarf), auftraege.
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, refersTo } from '@/lib/journey';
import { useAuftragAnnehmenFlow } from '@/lib/journey/flows/AuftragAnnehmen';
import { tx } from '@/i18n';

export default function AuftragAnnehmenPage() {
  const [step, setStep] = useState(1);
  const [kundeId, setKundeId] = useState<string | null>(null);

  const flow = useAuftragAnnehmenFlow({
    steps: { kunde: 1, fahrrad: 2, mechaniker: 3, abholtermin: 3, beschreibung: 3 },
    items: {
      kunde: r => ({
        id: r.id,
        title: `${fieldText(r, 'kunde_vorname')} ${fieldText(r, 'kunde_nachname')}`.trim(),
        subtitle: fieldText(r, 'telefon') || fieldText(r, 'email'),
      }),
      fahrrad: r => ({
        id: r.id,
        title: `${fieldText(r, 'marke')} ${fieldText(r, 'modell')}`.trim(),
        subtitle: fieldText(r, 'rahmennummer'),
      }),
      mechaniker: r => ({
        id: r.id,
        title: `${fieldText(r, 'mechaniker_vorname')} ${fieldText(r, 'mechaniker_nachname')}`.trim(),
        subtitle: fieldText(r, 'kuerzel'),
      }),
    },
    where: {
      fahrrad: r => refersTo(r, 'kunde', kundeId),
    },
  });

  const kundePick = flow.pick('kunde');

  return (
    <IntentWizardShell
      title={tx('Auftrag annehmen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Fahrrad entgegennehmen und den Reparaturauftrag erfassen.'),
        needs: [tx('Name des Kunden'), tx('Marke und Modell des Fahrrads')],
      }}
    >
      <WizardStep label={tx('Kunde')} description={tx('Such den Kunden oder leg ihn neu an.')}>
        <EntitySelectStep
          {...flow.picks.kunde.select}
          {...kundePick}
          onSelect={id => {
            setKundeId(id);
            kundePick.onSelect(id);
          }}
          searchPlaceholder={tx('Name suchen …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Fahrrad')}
        description={tx('Welches Fahrrad bringt der Kunde? Wähl es aus oder erfasse es neu.')}
        needs={['kunde']}
      >
        <EntitySelectStep
          {...flow.picks.fahrrad.select}
          {...flow.pick('fahrrad')}
          emptyText={tx('Für diesen Kunden ist noch kein Fahrrad erfasst.')}
          searchPlaceholder={tx('Marke oder Modell suchen …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Auftrag')}
        description={tx('Mechaniker, Abholtermin und Beschreibung der Arbeiten eingeben.')}
        needs={['fahrrad']}
      >
        <div className="space-y-4">
          <EntitySelectStep
            {...flow.picks.mechaniker.select}
            {...flow.pick('mechaniker')}
            searchPlaceholder={tx('Mechaniker suchen …')}
          />
          <Bound form={flow.forms.auftraege} name="abholtermin" />
          <Bound form={flow.forms.auftraege} name="beschreibung" rows={4} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[
              { key: 'annahmedatum', label: tx('Annahmedatum'), value: format(new Date(), 'dd.MM.yyyy') },
              { key: 'status', label: tx('Status'), value: tx('Angenommen') },
            ]}
            whatHappensNext={tx('Der Auftrag wird heute mit dem Status „Angenommen“ angelegt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Ersatzteile erfassen'), href: '#/intents/ersatzteile-erfassen' },
            { label: tx('Auftrag weiterschalten'), href: '#/intents/auftrag-weiterschalten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Du kannst jetzt Ersatzteile erfassen oder den Auftrag später weiterschalten.')}
        />
      )}
    </IntentWizardShell>
  );
}
