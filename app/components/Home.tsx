import React from 'react';
import { useSearchParams } from 'react-router';
import { useStudyContext } from '../StudyContext';
import { startView } from '../domain/start';
import { mergeCards, practiceStats, today } from '../domain/word-practice';
import useWordPrefs, { allCards } from './words/useWordPrefs';
import { unitLabel } from '../domain/labels';
import AppLink from './AppLink';
import { Chevron, NavIcon, ReasonIcon } from './Controls';
import { checkCounts, checkDate } from './LevelCheck';
import site from '../../content/site.json';
import Subjects from './home/Subjects';
import Words from './home/Words';
import SampleQuestion from './home/SampleQuestion';
import Faq from './home/Faq';
import { ContinuePanel, WordsToday } from './home/Today';
// The home page does two things: it says what this is, and it gets you into an
// exercise. The subjects themselves live in the sidebar, one click away.
export default function Home() {
  const [search] = useSearchParams();
  // Keep the local preview link usable even after finishing exercises.
  const previewSample = import.meta.env.DEV && search.has('sample');
  const {
      state,
      t,
      name,
      catalogue,
      practiceSets,
      startSet,
      open,
      ready,
      startHint,
      renderedAt,
      profile,
    } = useStudyContext(),
    lang = state.settings.lang,
    level = state.settings.level;
  const words = useWordPrefs(profile),
    stats = words.loaded ? practiceStats(mergeCards(allCards(words.prefs)), today()) : null;
  // The page is drawn from one view of the learner's progress (domain/start.ts). Before the
  // browser's progress is read, the copy the browser left in a cookie stands in, so the
  // server already renders the page the learner will see and nothing moves on hydration.
  const hint = startHint && startHint.level === level ? startHint : null;
  const view =
    ready || !hint
      ? startView(
          state,
          catalogue,
          practiceSets,
          stats ? { due: stats.due, practised: stats.practised } : hint?.words || null,
        )
      : hint;
  const returning = view.returning,
    panel = view.panel,
    target = panel?.kind === 'set' ? practiceSets.find((set) => set.id === panel.set) : null;
  const creator = site.creator?.name ? site.creator : null;
  // The day in the learner's own zone once hydrated; before that the server's (Amsterdam),
  // which is the same for nearly every learner of a Dutch integration course.
  const dateLine = new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(ready ? {} : { timeZone: 'Europe/Amsterdam' }),
  }).format(ready ? new Date() : new Date(renderedAt));
  return (
    <div className={returning ? 'home home--returning' : 'home'}>
      {returning ? (
        <>
          <div className="home-head">
            <div>
              <p className="home-date">
                {`${dateLine.charAt(0).toUpperCase()}${dateLine.slice(1)} · `}
                {level}
              </p>
              <h1 tabIndex={-1}>{t('Verder waar je was', 'Pick up where you left off')}</h1>
            </div>
            {view.offerCheck && (
              <AppLink className="secondary" data-action="level-check" to="check">
                {t('Doe de niveaucheck', 'Take the level check')}
              </AppLink>
            )}
          </div>
          <div className="home-today">
            <ContinuePanel panel={panel} />
            <WordsToday words={view.words} />
          </div>
        </>
      ) : (
        <div className="home-hero">
          <h1 tabIndex={-1}>
            {level === 'A1'
              ? t('Begin met Nederlands', 'Start learning Dutch')
              : t('Oefen voor je inburgeringsexamen', 'Practise for the Dutch integration exam')}
          </h1>
          <p>
            {level === 'A1'
              ? t(
                  'Oefen Nederlands met korte, verrassende opdrachten.',
                  'Practise Dutch through short, playful exercises.',
                )
              : t(
                  'Gratis oefenopgaven voor lezen, luisteren, schrijven, spreken en KNM. Geen account nodig.',
                  'Free practice for reading, listening, writing, speaking and KNM. No account needed.',
                )}
          </p>
          <div className="actions">
            {panel?.kind === 'check' ? (
              <AppLink className="primary" data-action="continue-check" to="check">
                {t('Verdergaan met de niveaucheck', 'Continue the level check')}
              </AppLink>
            ) : target && panel?.kind === 'set' && panel.begun ? (
              <AppLink
                className="primary"
                data-set={target.id}
                to={`set/${target.id}`}
                onNavigate={() => startSet(target)}
              >
                {t('Verdergaan met', 'Continue')} {name(target.part)} · {t('set', 'set')}{' '}
                {target.number}
              </AppLink>
            ) : target ? (
              <AppLink
                className="primary"
                data-set={target.id}
                to={`set/${target.id}`}
                onNavigate={() => startSet(target)}
              >
                {t('Begin met', 'Start with')} {name(target.part)}{' '}
                {view.latest
                  ? `· ${t('set', 'set')} ${target.number}`
                  : target.level === 'KNM'
                    ? ''
                    : target.level}
              </AppLink>
            ) : null}
            {view.offerCheck && (
              <AppLink className="secondary" data-action="level-check" to="check">
                {t('Doe de niveaucheck', 'Take the level check')}
              </AppLink>
            )}
          </div>
        </div>
      )}
      {view.latest && (
        <section className="home-section">
          <h2>{t('Je niveaucheck', 'Your level check')}</h2>
          <ul className="exercise-list home-list">
            <li>
              <AppLink
                className="exercise-entry"
                data-check={view.latest.startedAt}
                to="check-result"
              >
                <span className="entry-icon">
                  <NavIcon part="check" size={20} />
                </span>
                <span className="exercise-entry-copy">
                  <h3>
                    {t('Niveaucheck', 'Level check')} {level} ·{' '}
                    {checkDate({ startedAt: view.latest.at }, lang)}
                  </h3>
                  <small>
                    {checkCounts(
                      {
                        correct: view.latest.correct,
                        total: view.latest.total,
                        parts: view.latest.parts.map(([part, correct, total]) => ({
                          part,
                          correct,
                          total,
                        })),
                      },
                      t,
                      name,
                    )}
                  </small>
                </span>
                <span className="exercise-status">
                  {t('Bekijk het resultaat', 'See the result')}
                </span>
                <Chevron />
              </AppLink>
            </li>
          </ul>
        </section>
      )}
      {(view.rest.length > 0 || view.drafts.length > 0) && (
        <section className="home-section">
          <h2>
            {returning
              ? t('Ook nog open', 'Also open')
              : t('Verder waar je was', 'Continue where you left off')}
          </h2>
          <ul className="exercise-list home-list">
            {view.rest.map((entry) => {
              const set = practiceSets.find((s) => s.id === entry.set);
              if (!set) return null;
              return (
                <li key={set.id}>
                  <AppLink
                    className="exercise-entry"
                    data-set={set.id}
                    to={`set/${set.id}`}
                    onNavigate={() => startSet(set)}
                  >
                    <span className="entry-icon">
                      <NavIcon part={set.part} size={20} />
                    </span>
                    <span className="exercise-entry-copy">
                      <h3>
                        {name(set.part)} · {t('Oefenset', 'Practice set')} {set.number}
                      </h3>
                      <small>
                        {set.level === 'KNM' ? 'KNM' : set.level} ·{' '}
                        {entry.closed
                          ? `${t('vraag', 'question')} ${entry.index + 1} ${t('van', 'of')} ${entry.total}`
                          : `${unitLabel(set.part, 1, lang)} ${entry.index + 1} ${t('van', 'of')} ${entry.total}`}
                      </small>
                    </span>
                    <span className="exercise-status">{t('Verdergaan', 'Continue')}</span>
                    <Chevron />
                  </AppLink>
                </li>
              );
            })}
            {view.drafts.map((id) => {
              const item = catalogue.find((i) => i.id === id);
              if (!item) return null;
              return (
                <li key={item.id}>
                  <AppLink
                    className="exercise-entry"
                    data-item={item.id}
                    to={`exercise/${item.id}`}
                    onNavigate={() => open(item)}
                  >
                    <span className="entry-icon">
                      <NavIcon part={item.part} size={20} />
                    </span>
                    <span className="exercise-entry-copy">
                      <h3 lang="nl" translate="no">
                        {item.title}
                      </h3>
                      <small>
                        {item.level} · {name(item.part)} · {t('concept bewaard', 'draft saved')}
                      </small>
                    </span>
                    <span className="exercise-status">{t('Verdergaan', 'Continue')}</span>
                    <Chevron />
                  </AppLink>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <Subjects progress={returning} done={view.done} />
      <Words />
      {(previewSample || !returning) && <SampleQuestion />}
      {!returning && (
        <section className="home-section">
          <h2>{t('Wat je hier vindt', "What you'll find here")}</h2>
          <div className="home-why">
            <div>
              <h3>
                <ReasonIcon kind="free" />
                <span>{t('Altijd gratis', 'Always free')}</span>
              </h3>
              <p>
                {t(
                  'Zonder account en zonder betaalmuur: onderwijs hoort voor iedereen gratis te zijn. Je voortgang blijft in je browser.',
                  'No account and no paywall: education should be free for everyone. Your progress stays in your browser.',
                )}
              </p>
            </div>
            <div>
              <h3>
                <ReasonIcon kind="feedback" />
                <span>{t('Slimme feedback', 'Intelligent feedback')}</span>
              </h3>
              <p>
                {t(
                  'Schrijven en spreken: feedback per punt van de opdracht. Je opname blijft op je toestel tot je erom vraagt.',
                  'Writing and speaking: feedback per point of the task. Your recording stays on your device until you ask.',
                )}
              </p>
            </div>
            <div>
              <h3>
                <ReasonIcon kind="exam" />
                <span>{t('Opgaven op jouw niveau', 'Tasks at your level')}</span>
              </h3>
              <p>
                {level === 'A1'
                  ? t(
                      'Oefen op A1 met korte opdrachten voor lezen, luisteren, schrijven en spreken.',
                      'Practise reading, listening, writing and speaking through short A1 tasks.',
                    )
                  : t(
                      'Voor elk onderdeel, in de vorm van het examen en afgestemd op A2 en B1. Er komen regelmatig nieuwe opgaven bij.',
                      'For every part, in the shape of the exam and made for A2 and B1. New tasks are added regularly.',
                    )}
              </p>
            </div>
          </div>
        </section>
      )}
      <Faq />
      {creator && (
        <p className="home-more small">
          {t('Gemaakt door', 'Made by')} {creator.name}
          {creator.note?.[lang] ? `, ${creator.note[lang]}` : ''}
          {creator.github && (
            <>
              {' · '}
              <a className="text-button" href={creator.github} rel="noreferrer">
                GitHub
              </a>
            </>
          )}
        </p>
      )}
    </div>
  );
}
