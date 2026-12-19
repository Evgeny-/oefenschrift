import React from 'react';
import { useStudyContext } from '../../StudyContext';

interface Figures {
  learned: number;
  today: number;
  tomorrow: number;
}

// Three figures over all the learner's words: learned so far, still due today, due tomorrow.
function Outlook({ figures }: { figures: Figures }) {
  const { t } = useStudyContext();
  const items: [number, string][] = [
    [figures.learned, t('geleerd', 'learned')],
    [figures.today, t('nog vandaag', 'left today')],
    [figures.tomorrow, t('morgen', 'tomorrow')],
  ];
  return (
    <dl className="practice-outlook" aria-label={t('Je woorden', 'Your words')}>
      {items.map(([value, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// The end of a round: how it went, the figures, and Another round with what it would bring.
// With nothing left for today, My practice says so and offers more new words on request.
export default function PracticeDone({
  tally,
  articles,
  figures,
  next,
  onNext,
  onMore,
  onUndo,
  elsewhere,
}: {
  tally: { again: number; good: number; easy: number };
  articles: boolean;
  figures: Figures;
  next: { due: number; fresh: number } | null;
  onNext: () => void;
  onMore?: () => void;
  onUndo?: () => void;
  elsewhere: React.ReactNode;
}) {
  const { t } = useStudyContext(),
    right = tally.good + tally.easy;
  const brings = next
    ? [
        next.due > 0 && t(`${next.due} herhalen`, `${next.due} to review`),
        next.fresh > 0 && t(`${next.fresh} nieuw`, `${next.fresh} new`),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  return (
    <div className="practice-done" role="status">
      <h2>{t('Klaar!', 'Done!')}</h2>
      <p>
        {articles
          ? t(
              `${right} keer goed, ${tally.again} keer fout.`,
              `${right} right, ${tally.again} wrong.`,
            )
          : t(
              `${right} keer goed, ${tally.again} keer opnieuw.`,
              `${right} right, ${tally.again} again.`,
            )}{' '}
        {tally.again > 0 &&
          t(
            'Wat je nog niet wist, komt morgen terug.',
            'What you did not know yet comes back tomorrow.',
          )}
      </p>
      <Outlook figures={figures} />
      {!next && onMore && (
        <p className="practice-done-note">
          {t(
            'Dat was het voor vandaag: niets meer te herhalen en de nieuwe woorden van vandaag zijn gedaan.',
            'That is it for today: nothing left to review and today’s new words are done.',
          )}
        </p>
      )}
      <div className="practice-actions">
        {next && (
          <button type="button" className="primary practice-again" onClick={onNext}>
            <strong>{t('Nog een ronde', 'Another round')}</strong>
            <small>{brings}</small>
          </button>
        )}
        {elsewhere}
        {!next && onMore && (
          <button type="button" className="text-button" onClick={onMore}>
            {t('Toch meer nieuwe woorden', 'More new words anyway')}
          </button>
        )}
      </div>
      {onUndo && (
        <button type="button" className="text-button practice-done-undo" onClick={onUndo}>
          {t('Laatste antwoord terugdraaien', 'Undo the last answer')}
        </button>
      )}
    </div>
  );
}

// My practice opened with nothing due and today's new words done.
export function DoneForToday({
  figures,
  onMore,
  elsewhere,
}: {
  figures: Figures;
  onMore?: () => void;
  elsewhere: React.ReactNode;
}) {
  const { t } = useStudyContext();
  return (
    <div className="practice-done" role="status">
      <h2>{t('Klaar voor vandaag', 'All done for today')}</h2>
      <p>
        {t(
          'Niets meer te herhalen, en de nieuwe woorden van vandaag zijn gedaan. Morgen gaat het verder.',
          'Nothing left to review, and today’s new words are done. More tomorrow.',
        )}
      </p>
      <Outlook figures={figures} />
      <div className="practice-actions">
        {elsewhere}
        {onMore && (
          <button type="button" className="text-button" onClick={onMore}>
            {t('Toch meer nieuwe woorden', 'More new words anyway')}
          </button>
        )}
      </div>
    </div>
  );
}
