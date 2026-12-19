import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { useStudyContext } from '../../StudyContext';
import AppLink from '../AppLink';
import { allCards, modeCards, useDictionary, type WordPrefsApi } from './useWordPrefs';
import Choice, { practicePath, useModeName, usePoolName } from './PracticeChoice';
import { ArticleCard, FlashCard } from './PracticeCards';
import PracticeDone, { DoneForToday } from './PracticeDone';
import { Tile } from '../home/Tiles';
import { track } from '../../domain/telemetry';
import { MY_LIST, type WordEntry } from '../../domain/words';
import {
  buildMixRound,
  buildRound,
  MIN_NEW,
  mergeCards,
  modeEntries,
  MY_PRACTICE,
  NEW_PER_DAY,
  newToday,
  outlook,
  practiceMode,
  practicePool,
  practiceSearch,
  ROUND_SIZE,
  sameMeaning,
  today,
  type CardState,
  type PracticeCard,
  type PracticeMode,
  type Rating,
} from '../../domain/word-practice';

// What Undo needs to put the round back as it was before an answer.
interface Snapshot {
  queue: PracticeCard[];
  position: number;
  tally: { again: number; good: number; easy: number };
  repeated: Set<string>;
  last: (PracticeCard & { rating: Rating }) | null;
  // The card as saved before the answer; absent when the answer was not saved (once more).
  saved?: { card: PracticeCard; before: CardState | undefined };
}

// /words/practice: a choice of how and what to practise, or with ?list= a round of cards.
// ?mode= picks Dutch → English, English → Dutch or de or het; without it the round mixes them.
export default function Practice({ prefs }: { prefs: WordPrefsApi }) {
  const { t } = useStudyContext(),
    location = useLocation(),
    params = new URLSearchParams(location.search),
    key = params.get('list'),
    mode = practiceMode(params.get('mode')),
    dictionary = useDictionary(true);
  const status = dictionary.failed ? (
    <p className="words-status" role="status">
      {t('De woorden laden lukt nu niet.', 'The words cannot be loaded right now.')}{' '}
      <button type="button" className="text-button" onClick={dictionary.retry}>
        {t('Probeer het opnieuw', 'Try again')}
      </button>
    </p>
  ) : !dictionary.entries || !prefs.loaded ? (
    <p className="words-status" role="status">
      {t('Woorden laden…', 'Loading words…')}
    </p>
  ) : null;
  return key ? (
    <Round
      key={`${mode}:${key}`}
      poolKey={key}
      mode={mode}
      entries={dictionary.entries}
      prefs={prefs}
      status={status}
    />
  ) : (
    <Choice entries={dictionary.entries} prefs={prefs} status={status} mode={mode} />
  );
}

function Round({
  poolKey,
  mode,
  entries,
  prefs,
  status,
}: {
  poolKey: string;
  mode: PracticeMode;
  entries: WordEntry[] | null;
  prefs: WordPrefsApi;
  status: React.ReactNode;
}) {
  const { t, state } = useStudyContext(),
    level = state.settings.level,
    name = usePoolName(),
    modeName = useModeName(),
    day = useMemo(() => today(), []),
    cards = useMemo(() => modeCards(prefs.prefs, mode), [prefs.prefs, mode]),
    back = practiceSearch(mode);
  // The round is drawn once, when the words and the saved cards are both in.
  const [queue, setQueue] = useState<PracticeCard[] | null>(null),
    // The words drawn; a missed word comes back once after them, so the queue grows.
    [size, setSize] = useState(0),
    [early, setEarly] = useState(false),
    [position, setPosition] = useState(0),
    [tally, setTally] = useState({ again: 0, good: 0, easy: 0 }),
    [repeated, setRepeated] = useState<Set<string>>(() => new Set()),
    [last, setLast] = useState<(PracticeCard & { rating: Rating }) | null>(null),
    [history, setHistory] = useState<Snapshot[]>([]),
    // Undo remounts the card it returns to, so a turned card shows its front again.
    [undos, setUndos] = useState(0),
    // More new words: My practice past its new words of the day, because the learner asked.
    [extra, setExtra] = useState(false),
    [round, setRound] = useState(1);
  const usable = useMemo(() => (entries ? modeEntries(mode, entries) : null), [entries, mode]);
  const pool = useMemo(
    () =>
      usable && prefs.loaded
        ? practicePool(poolKey, usable, cards, prefs.prefs.marked, day, level)
        : undefined,
    [usable, prefs.loaded, poolKey, round, extra],
  );
  // One mode's round asks every card that way; Mix picks the way per card.
  // My practice takes NEW_PER_DAY new cards a day over all its rounds, unless asked for more.
  const mine = poolKey === MY_PRACTICE,
    newLeft =
      mine && !extra ? Math.max(0, NEW_PER_DAY - newToday(allCards(prefs.prefs), day)) : Infinity;
  const draw = (from: WordEntry[]) => {
    const minNew = mine ? MIN_NEW : 0;
    const drawn =
      mode === 'mix'
        ? buildMixRound(
            from,
            allCards(prefs.prefs),
            poolKey,
            day,
            ROUND_SIZE,
            Math.random,
            minNew,
            newLeft,
          )
        : (({ words, early }) => ({ early, words: words.map((entry) => ({ entry, mode })) }))(
            buildRound(from, cards, day, ROUND_SIZE, Math.random, minNew, newLeft),
          );
    // My practice never offers words early: with nothing due and today's new words in, the
    // day is done.
    return mine && drawn.early ? { words: [], early: false } : drawn;
  };
  useEffect(() => {
    if (!pool) return;
    const drawn = draw(pool);
    setQueue(drawn.words);
    setSize(drawn.words.length);
    setEarly(drawn.early);
    setPosition(0);
    setTally({ again: 0, good: 0, easy: 0 });
    setRepeated(new Set());
    setLast(null);
    setHistory([]);
  }, [pool]);
  // A spelling with two entries (zijn: to be, and his) says which one the card means.
  const homographs = useMemo(() => {
    const seen = new Set<string>(),
      twice = new Set<string>();
    for (const entry of entries || []) (seen.has(entry.nl) ? twice : seen).add(entry.nl);
    return twice;
  }, [entries]);
  const also = useMemo(() => sameMeaning(entries || []), [entries]);
  const card = queue?.[position];
  // The words drawn come first; a missed word comes back once after them ("once more"), and
  // that second look only shows the word again: its answer is already saved.
  const again = position >= size;
  const snapshot = (saved?: Snapshot['saved']): Snapshot => ({
    queue: queue || [],
    position,
    tally,
    repeated,
    last,
    saved,
  });
  const answer = (rating: Rating) => {
    if (!card || !queue) return;
    if (again) {
      setHistory((list) => [...list, snapshot()]);
      setLast({ ...card, rating });
      return;
    }
    const id = `${card.mode}:${card.entry.id}`;
    setHistory((list) => [
      ...list,
      snapshot({ card, before: allCards(prefs.prefs)[card.mode][card.entry.id] }),
    ]);
    prefs.rateWord(card.entry.id, rating, day, card.mode);
    // An anonymous event for the operator's statistics: the word, the way, the answer.
    track({
      kind: 'word',
      item: card.entry.id,
      mode: card.mode,
      selected: rating,
      list: poolKey,
      lang: state.settings.lang,
      level,
    });
    setTally((n) => ({ ...n, [rating]: n[rating] + 1 }));
    setLast({ ...card, rating });
    if (rating === 'again' && !repeated.has(id)) {
      setQueue([...queue, card]);
      setRepeated(new Set(repeated).add(id));
    }
  };
  const next = () => setPosition((p) => p + 1);
  // Continue on the once-more pass moves on without an answer; Undo steps back over it too.
  const goOn = () => {
    setHistory((list) => [...list, snapshot()]);
    next();
  };
  const undo = () => {
    const before = history.at(-1);
    if (!before) return;
    if (before.saved)
      prefs.restoreCard(before.saved.card.entry.id, before.saved.card.mode, before.saved.before);
    setQueue(before.queue);
    setPosition(before.position);
    setTally(before.tally);
    setRepeated(before.repeated);
    setLast(before.last);
    setHistory(history.slice(0, -1));
    setUndos((n) => n + 1);
  };
  const heading = (
    <div className="heading practice-heading">
      <Tile
        kind={poolKey === MY_LIST ? 'mine' : poolKey === 'mistakes' ? 'again' : 'practice'}
        className="practice-tile"
      />
      <div className="practice-title">
        <h1 tabIndex={-1}>{name(poolKey)}</h1>
        <p className="practice-mode-name">
          {mode === 'mix' && card ? `${modeName('mix')} · ${modeName(card.mode)}` : modeName(mode)}
        </p>
      </div>
      {card && (
        <AppLink className="practice-stop" to={practicePath} search={back}>
          {t('Stoppen', 'Stop')}
        </AppLink>
      )}
    </div>
  );
  const elsewhere = (
    <AppLink className="secondary" to={practicePath} search={back}>
      {t('Iets anders oefenen', 'Practise something else')}
    </AppLink>
  );
  if (status)
    return (
      <>
        {heading}
        {status}
      </>
    );
  if (pool === null)
    return (
      <>
        {heading}
        <p className="words-status">{t('Deze lijst bestaat niet.', 'This list does not exist.')}</p>
      </>
    );
  if (!queue) return heading;
  const figures = outlook(mergeCards(allCards(prefs.prefs)), day);
  if (!queue.length)
    return (
      <>
        {heading}
        {mine ? (
          <DoneForToday
            figures={figures}
            onMore={extra ? undefined : () => setExtra(true)}
            elsewhere={elsewhere}
          />
        ) : (
          <div className="words-empty">
            <p>
              {poolKey === 'review'
                ? t(
                    'Niets te herhalen vandaag. Kom morgen terug.',
                    'Nothing to review today. Come back tomorrow.',
                  )
                : poolKey === 'mistakes'
                  ? t('Geen fouten om te oefenen.', 'No mistakes to practise.')
                  : t(
                      'Er zijn hier geen woorden om te oefenen.',
                      'There are no words to practise here.',
                    )}
            </p>
            {elsewhere}
          </div>
        )}
      </>
    );
  if (!card) {
    // Another round is offered when one would bring something: what is due, or new words
    // (My practice: of today's allowance). Its button says which.
    const more = poolKey !== 'review' && poolKey !== 'mistakes' && pool ? draw(pool) : null,
      drawn = more && !more.early ? more.words : [],
      saved = allCards(prefs.prefs),
      due = drawn.filter((item) => saved[item.mode][item.entry.id]).length;
    return (
      <>
        {heading}
        <PracticeDone
          tally={tally}
          articles={mode === 'de-het'}
          figures={figures}
          next={drawn.length ? { due, fresh: drawn.length - due } : null}
          onNext={() => setRound((n) => n + 1)}
          onMore={mine && !extra ? () => setExtra(true) : undefined}
          onUndo={history.length ? undo : undefined}
          elsewhere={elsewhere}
        />
      </>
    );
  }
  const step = again ? position - size : position,
    steps = again ? queue.length - size : size;
  return (
    <>
      {heading}
      {early && position === 0 && (
        <p className="words-status">
          {t(
            'Alles in deze lijst is al geoefend. Dit zijn de woorden die het eerst weer aan de beurt zijn.',
            'Everything in this list has been practised. These are the words that come up next.',
          )}
        </p>
      )}
      {/* The count is of the words drawn and never grows; the missed words that come back
          after them are counted on their own as "once more". De or het confirms a right
          answer at the end of the line, so the card never moves. */}
      <div className="practice-progress" data-again={again || undefined}>
        <span>
          {again && <>{t('Nog een keer', 'Once more')} · </>}
          {step + 1} / {steps}
        </span>
        <span className="practice-bar" aria-hidden="true">
          <span style={{ width: `${(step / steps) * 100}%` }} />
        </span>
        <span className="practice-last" role="status">
          {last?.mode === 'de-het' && last.rating === 'good' && (
            <>
              <span className="practice-last-mark" aria-hidden="true">
                ✓
              </span>{' '}
              <span className="sr-only">{t('Goed:', 'Right:')} </span>
              <span lang="nl" translate="no">
                {last.entry.article} {last.entry.nl}
              </span>
            </>
          )}
        </span>
        {history.length > 0 && (
          <button
            type="button"
            className="practice-undo"
            onClick={undo}
            aria-label={t('Vorige antwoord terugdraaien', 'Undo the last answer')}
            title={t('Terugdraaien', 'Undo')}
          >
            <UndoIcon />
          </button>
        )}
      </div>
      {card.mode === 'de-het' ? (
        <ArticleCard
          key={`${position}:${undos}`}
          entry={card.entry}
          onAnswer={answer}
          onNext={next}
        />
      ) : (
        <FlashCard
          key={`${position}:${undos}`}
          entry={card.entry}
          mode={card.mode}
          marked={prefs.prefs.marked.includes(card.entry.id)}
          onMark={() => prefs.toggleMark(card.entry.id)}
          homograph={homographs.has(card.entry.nl)}
          also={also(card.entry)}
          repeat={again}
          onAnswer={(rating) => {
            answer(rating);
            next();
          }}
          onNext={goOn}
        />
      )}
    </>
  );
}

// Lucide undo-2 (ISC).
function UndoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
    </svg>
  );
}
