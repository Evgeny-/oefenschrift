import React, { useCallback } from 'react';
import { useStudyContext } from '../../StudyContext';
import { unitLabel } from '../../domain/labels';
import { MY_PRACTICE, practiceSearch } from '../../domain/word-practice';
import AppLink from '../AppLink';
import { KeyHint, NavIcon } from '../Controls';
import { useEnterAction } from '../keys';
import { Tile } from './Tiles';
import type { StartPanel, StartView } from '../../domain/start';

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
// One bar per text, clip or task of the set: done, the current one filled as far as its
// questions go, and the ones still ahead.
function Segments({ parts }: { parts: number[] }) {
  return (
    <span className="today-segments" aria-hidden="true">
      {parts.map((fill, i) => (
        <i key={i} style={{ '--fill': `${Math.round(fill * 100)}%` } as React.CSSProperties} />
      ))}
    </span>
  );
}
// The returning learner's first panel: the set they were in (or the level check, or the set
// to begin with), one key to carry on, and the way to choose another set. Enter carries on too.
// It draws the start view's panel (domain/start.ts), so the server renders it as it will be.
export function ContinuePanel({ panel }: { panel: StartPanel | null }) {
  const { t, name, catalogue, practiceSets, startSet, go, state } = useStudyContext(),
    lang = state.settings.lang,
    set = panel?.kind === 'set' ? practiceSets.find((s) => s.id === panel.set) : null;
  const target = panel?.kind === 'check' ? 'check' : set ? `set/${set.id}` : null;
  const carryOn = useCallback(() => {
    if (!target) return;
    if (set) startSet(set);
    go(target);
  }, [target, set, state.settings.level, lang]);
  const questionsLeft = (n: number) =>
    t(
      `nog ${n} ${n === 1 ? 'vraag' : 'vragen'} in deze set`,
      `${n} ${n === 1 ? 'question' : 'questions'} left in this set`,
    );
  useEnterAction(!!target, carryOn);
  if (panel?.kind === 'check')
    return (
      <section className="today-panel today-continue" aria-labelledby="today-continue">
        <p className="today-eyebrow">
          <span className="today-chip">
            <NavIcon part="check" />
          </span>
          {t('Niveaucheck', 'Level check')} {state.settings.level}
        </p>
        <h2 id="today-continue">{t('Je niveaucheck', 'Your level check')}</h2>
        <Segments
          parts={Array.from({ length: panel.total }, (_, i) => (i < panel.index ? 1 : 0))}
        />
        <p className="today-note">
          {t('Vraag', 'Question')} {panel.index + 1} {t('van', 'of')} {panel.total}
        </p>
        <div className="today-actions">
          <AppLink className="primary" data-action="continue-check" to="check">
            {t('Verder met de check', 'Continue the check')}
            <KeyHint />
          </AppLink>
        </div>
        <Tile kind="reading" className="today-tile" />
      </section>
    );
  if (panel?.kind !== 'set' || !set) return null;
  const item = catalogue.find((i) => i.id === set.ids[panel.unit]),
    unit = unitLabel(set.part, 1, lang);
  return (
    <section className="today-panel today-continue" aria-labelledby="today-continue">
      <p className="today-eyebrow">
        <span className="today-chip">
          <NavIcon part={set.part} />
        </span>
        {name(set.part)} · {t('Oefenset', 'Practice set')} {set.number}
      </p>
      <h2 id="today-continue" lang="nl" translate="no">
        {item?.title}
      </h2>
      <Segments parts={panel.parts} />
      <p className="today-note">
        {panel.begun
          ? `${capital(unit)} ${panel.unit + 1} ${t('van', 'of')} ${set.ids.length}` +
            (panel.left ? ` · ${questionsLeft(panel.left)}` : '')
          : `${set.ids.length} ${unitLabel(set.part, set.ids.length, lang)} · ${set.level === 'KNM' ? 'KNM' : set.level}`}
      </p>
      <div className="today-actions">
        <AppLink
          className="primary"
          data-set={set.id}
          to={`set/${set.id}`}
          onNavigate={() => startSet(set)}
        >
          {panel.begun ? t('Verder', 'Continue') : t('Begin', 'Start')}
          <KeyHint />
        </AppLink>
        <AppLink className="today-link" to={set.part}>
          {t('Een andere set kiezen', 'Choose another set')}
        </AppLink>
      </div>
      <Tile kind={set.part} className="today-tile" />
    </section>
  );
}
// Words for today: what is due in the flashcards, and one key into My practice. The counts
// come with the start view, so the server already shows them.
export function WordsToday({ words }: { words: StartView['words'] }) {
  const { t, state } = useStudyContext(),
    level = state.settings.level;
  return (
    <section className="today-panel today-words" aria-labelledby="today-words">
      <p className="today-eyebrow" id="today-words">
        <span className="today-chip">
          <NavIcon part="word-practice" />
        </span>
        {t('Woorden voor vandaag', 'Words for today')}
      </p>
      <div className="today-count">
        {words && words.due > 0 ? (
          <span className="today-due">
            <strong>{words.due}</strong>
            <span>
              {words.due === 1
                ? t('woord om te herhalen', 'word to review')
                : t('woorden om te herhalen', 'words to review')}
            </span>
          </span>
        ) : (
          <span>
            {words?.doneToday
              ? t(
                  'Klaar voor vandaag. Morgen komen er weer woorden.',
                  'All done for today. More words tomorrow.',
                )
              : words && words.practised > 0
                ? t(
                    'Niets te herhalen vandaag. Leer een paar nieuwe woorden.',
                    'Nothing to review today. Learn a few new words.',
                  )
                : t(
                    `Elke dag een paar kaartjes met de meest gebruikte woorden van ${level === 'A1' ? 'A1' : level}.`,
                    `A few cards a day with the most common ${level} words.`,
                  )}
          </span>
        )}
        <Tile kind="practice" className="today-tile" />
      </div>
      <AppLink
        className="secondary"
        data-action="word-practice"
        to="words/practice"
        search={practiceSearch('mix', MY_PRACTICE)}
      >
        {t('Oefenen', 'Practise')}
      </AppLink>
    </section>
  );
}
