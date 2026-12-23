/**
 * Ersatzteile erfassen — 3-Schritt-Wizard.
 * Steps: 1) Offenen Auftrag wählen → 2) Ersatzteile mit Menge und Einzelpreis erfassen → 3) Prüfen & anlegen.
 * Reads: auftraege. Writes: ersatzteile (mehrere pro Durchlauf, über flow.lists.ersatzteile).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldDate } from '@/lib/journey';
import { useErsatzteileErfassenFlow } from '@/lib/journey/flows/ErsatzteileErfassen';
import { tx } from '@/i18n';

export default function ErsatzteileErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useErsatzteileErfassenFlow({
    steps: { auftrag: 1, bezeichnung: 2, menge: 2, einzelpreis: 2 },
    items: {
      auftrag: (r, ctx) => ({
        id: r.id,
        title: ctx.ref('fahrrad') ?? (fieldText(r, 'beschreibung') || tx('Auftrag')),
        subtitle: [
          fieldLookup(r, 'status')?.label,
          ctx.ref('mechaniker'),
          fieldDate(r, 'abholtermin'),
        ].filter(Boolean).join(' · '),
      }),
    },
    where: { auftrag: r => fieldLookup(r, 'status')?.key !== 'abgeholt' },
  });

  const entries = flow.lists.ersatzteile.entries;

  return (
    <IntentWizardShell
      title={tx('Ersatzteile erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Verbaute Ersatzteile zu einem laufenden Auftrag festhalten.'),
        needs: [tx('Den Auftrag, an dem gearbeitet wird'), tx('Bezeichnung, Menge und Preis der Teile')],
      }}
    >
      <WizardStep label={tx('Auftrag')} description={tx('Zu welchem laufenden Auftrag gehören die Teile?')}>
        <EntitySelectStep
          {...flow.picks.auftrag.select}
          {...flow.pick('auftrag')}
          searchPlaceholder={tx('Auftrag suchen …')}
          emptyText={tx('Es gibt keinen offenen Auftrag. Nimm zuerst einen Auftrag an.')}
        />
      </WizardStep>
      <WizardStep
        label={tx('Ersatzteile')}
        description={tx('Teil für Teil eintragen und mit „Hinzufügen“ in die Liste übernehmen.')}
        needs={['auftrag']}
      >
        <div className="space-y-4">
          <ListEntries list={flow.lists.ersatzteile}>
            <Bound form={flow.forms.ersatzteile} name="bezeichnung" />
            <Bound form={flow.forms.ersatzteile} name="menge" />
            <Bound form={flow.forms.ersatzteile} name="einzelpreis" />
          </ListEntries>
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')} description={tx('Alles richtig? Dann werden die Teile dem Auftrag zugeordnet.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Zu jedem Teil entsteht ein eigener Eintrag beim gewählten Auftrag.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Status weiterschalten'), href: '#/intents/auftrag-weiterschalten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
