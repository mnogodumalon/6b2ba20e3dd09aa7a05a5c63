/**
 * Auftrag weiterschalten — 4-Schritt-Wizard.
 * Steps: 1) Offenen Auftrag wählen → 2) Mechaniker zuweisen oder ändern → 3) Neuen Status wählen → 4) Prüfen & weiterschalten.
 * Reads: auftraege, mechaniker (fahrraeder als Name auf der Karte). Writes: auftraege (Update von mechaniker + status).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldLookup } from '@/lib/journey';
import { useAuftragWeiterschaltenFlow } from '@/lib/journey/flows/AuftragWeiterschalten';
import { tx } from '@/i18n';

export default function AuftragWeiterschaltenPage() {
  const [step, setStep] = useState(1);
  const flow = useAuftragWeiterschaltenFlow({
    steps: { auftraege: 1, mechaniker: 2, status: 3 },
    items: {
      auftraege: (a, ctx) => {
        const abhol = fieldDate(a, 'abholtermin');
        return {
          id: a.id,
          title: ctx.ref('fahrrad') ?? tx('Fahrrad ohne Angabe'),
          subtitle: [ctx.ref('mechaniker'), abhol ? tx`Abholung ${abhol}` : null].filter(Boolean).join(' · ') || undefined,
          status: fieldLookup(a, 'status') ?? undefined,
        } as { id: string; title: string; subtitle?: string };
      },
      mechaniker: m => ({
        id: m.id,
        title: `${fieldText(m, 'mechaniker_vorname')} ${fieldText(m, 'mechaniker_nachname')}`.trim(),
        subtitle: fieldText(m, 'kuerzel'),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Auftrag weiterschalten')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Setze einen Auftrag auf in Arbeit, fertig oder abgeholt.'),
        needs: [tx('Den Auftrag, den du weiterschalten willst')],
      }}
    >
      <WizardStep label={tx('Auftrag')} description={tx('Welchen Auftrag möchtest du weiterschalten?')}>
        <EntitySelectStep
          {...flow.picks.auftraege.select}
          {...flow.pick('auftraege')}
          searchPlaceholder={tx('Beschreibung suchen …')}
        />
      </WizardStep>
      <WizardStep label={tx('Mechaniker')} description={tx('Wer arbeitet an diesem Fahrrad? Du kannst den Schritt auch überspringen.')}>
        <EntitySelectStep
          {...flow.picks.mechaniker.select}
          {...flow.pick('mechaniker')}
          searchPlaceholder={tx('Name suchen …')}
        />
        <StepNav
          onBack={() => setStep(1)}
          onNext={() => flow.validateStep(2)}
          nextStepLabel={tx('Status')}
        />
      </WizardStep>
      <WizardStep label={tx('Status')} description={tx('In welchen Zustand soll der Auftrag wechseln?')}>
        <Bound form={flow.forms.auftraege} name="status" />
        <StepNav
          onBack={() => setStep(2)}
          onNext={() => flow.validateStep(3)}
          nextStepLabel={tx('Prüfen')}
        />
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Der Auftrag bekommt sofort den neuen Status.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Ersatzteile erfassen'), href: '#/intents/ersatzteile-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
