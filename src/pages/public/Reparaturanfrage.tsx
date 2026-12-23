import { useEffect, useMemo, useState } from 'react';
import { PublicShell } from '@/components/PublicShell';
import {
  loadPublicPagesConfig, prepareChallenge, PageUnavailableError,
  type PublicPagesConfig, type PublicPageConfig,
} from '@/lib/publicClient';
import { useStepForm, useJourneySubmit } from '@/lib/journey';
import { createPublicPort } from '@/lib/journey/publicPort';
import { Bound } from '@/components/blocks/Bound';
import { FieldErrorSummary } from '@/components/blocks/FieldErrorSummary';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';

const SLUG = 'reparaturanfrage';

export default function Reparaturanfrage() {
  const [cfg, setCfg] = useState<PublicPagesConfig | null>(null);
  const [page, setPage] = useState<PublicPageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    loadPublicPagesConfig(SLUG)
      .then(c => {
        setCfg(c);
        setPage(c?.pages[SLUG] ?? null);
        setLoading(false);
      })
      .catch(e => {
        if (e instanceof PageUnavailableError) setUnavailable(true);
        setLoading(false);
      });
  }, []);

  if (loading || unavailable || !cfg || !page) {
    return <PublicShell loading={loading} unavailable={!loading} />;
  }
  return <RequestForm cfg={cfg} page={page} />;
}

function RequestForm({ cfg, page }: { cfg: PublicPagesConfig; page: PublicPageConfig }) {
  const port = useMemo(() => createPublicPort(cfg, page), [cfg, page]);

  const kunde = useStepForm('kunden', {
    fields: ['kunde_vorname', 'kunde_nachname', 'telefon', 'email'],
    required: { kunde_vorname: true, kunde_nachname: true, telefon: false, email: false },
    autoComplete: true,
  });
  const fahrrad = useStepForm('fahrraeder', {
    fields: ['marke', 'modell', 'kunde'],
    required: { marke: true, modell: true, kunde: false },
    autoComplete: true,
  });
  const auftrag = useStepForm('auftraege', {
    fields: ['beschreibung', 'fahrrad'],
    required: { beschreibung: true, fahrrad: false },
    autoComplete: true,
  });

  const submit = useJourneySubmit(port, [
    { key: 'kunde', entity: 'kunden', form: kunde },
    { key: 'fahrrad', entity: 'fahrraeder', form: fahrrad, needs: ['kunde'], link: { kunde: 'kunde' } },
    {
      key: 'auftrag', entity: 'auftraege', form: auftrag, primary: true,
      needs: ['fahrrad'], link: { fahrrad: 'fahrrad' },
    },
  ], { draftKey: SLUG });

  const forms = [kunde, fahrrad, auftrag];

  const warm = () => prepareChallenge(cfg, page, 'POST', `/apps/${ENDPOINT_APP(page)}/records`);

  const send = async () => {
    const ok = [kunde.validate(), fahrrad.validate(), auftrag.validate()].every(Boolean);
    if (!ok) return;
    await submit.run();
  };

  const again = () => {
    submit.reset();
    kunde.reset();
    fahrrad.reset();
    auftrag.reset();
  };

  if (submit.result) {
    return (
      <PublicShell title={page.title} description={page.description}>
        <SuccessCard
          heading={tx('Danke für deine Anfrage!')}
          hint={tx('Wir melden uns bei dir per Telefon oder E-Mail.')}
          actions={
            <Button type="button" className="min-h-11" data-journey-again="" onClick={again}>
              {tx('Weitere Anfrage senden')}
            </Button>
          }
        >
          <p>{tx('Deine Reparaturanfrage ist bei uns angekommen.')}</p>
        </SuccessCard>
      </PublicShell>
    );
  }

  return (
    <PublicShell title={page.title} description={page.description}>
      <form
        className="space-y-6"
        onFocus={warm}
        onSubmit={e => { e.preventDefault(); void send(); }}
      >
        <section className="space-y-4">
          <h2 className="text-base font-semibold">{tx('Dein Fahrrad')}</h2>
          <Bound form={fahrrad} name="marke" />
          <Bound form={fahrrad} name="modell" />
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold">{tx('Was ist kaputt?')}</h2>
          <Bound form={auftrag} name="beschreibung" label={tx('Beschreibe das Problem')} rows={6} />
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold">{tx('Deine Kontaktdaten')}</h2>
          <Bound form={kunde} name="kunde_vorname" />
          <Bound form={kunde} name="kunde_nachname" />
          <Bound form={kunde} name="telefon" />
          <Bound form={kunde} name="email" />
        </section>

        <FieldErrorSummary forms={forms} />

        {submit.offline && (
          <p className="text-sm text-muted-foreground">{tx('Keine Verbindung — deine Eingaben sind gesichert.')}</p>
        )}
        {submit.error && !submit.offline && (
          <p role="alert" className="text-sm text-destructive">
            {tx('Das Senden hat nicht geklappt. Bitte versuche es noch einmal.')}
          </p>
        )}

        <Button type="submit" className="w-full min-h-11" disabled={submit.submitting}>
          {submit.submitting ? tx('Wird gesendet …') : tx('Anfrage senden')}
        </Button>
      </form>
    </PublicShell>
  );
}

function ENDPOINT_APP(page: PublicPageConfig): string {
  return page.endpoints?.find(e => e.op === 'create')?.app_id ?? '';
}
