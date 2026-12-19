import React, { useEffect, useRef, useState } from 'react';
import { useStudyContext } from '../../StudyContext';
import { KeyHint } from '../Controls';
import { MarkIcon } from './WordRows';
import { dutch } from './PracticeChoice';
import { perfect, wordType, type WordEntry } from '../../domain/words';
import { presentTense } from '../../domain/present';
import { SpeakButton } from './Speak';
import useSwipe from './useSwipe';
import type { CardMode, Rating } from '../../domain/word-practice';

// Keys act unless a control has focus and will handle the key itself.
const onControl = (event: KeyboardEvent) =>
  !!(event.target as HTMLElement)?.closest?.('button, a, input');
const plainKey = (event: KeyboardEvent) => !(event.metaKey || event.ctrlKey || event.altKey);

const spoken = (entry: WordEntry) => (entry.article ? `${entry.article} ${entry.nl}` : entry.nl);

function DutchWord({ entry }: { entry: WordEntry }) {
  return (
    <>
      {entry.article && <span className="word-article">{entry.article} </span>}
      {entry.nl}
    </>
  );
}

// The back of a card: the answer (the meaning, or the Dutch word), then one quiet column of
// the forms a learner needs, the example with its translation and the note.
function Answer({ entry, mode, also }: { entry: WordEntry; mode: CardMode; also: WordEntry[] }) {
  const { t } = useStudyContext();
  const forms: [string, React.ReactNode][] = [];
  // A regular verb follows the rule, so its forms would only add lines; irregular ones show.
  if (entry.verb?.irregular) {
    forms.push([
      t('Nu', 'Present'),
      presentTense(entry.nl, entry.verb).map(([pronoun, form], i) => (
        <React.Fragment key={pronoun}>
          {i > 0 && ' · '}
          <span className="word-pronoun">{pronoun}</span> {form}
        </React.Fragment>
      )),
    ]);
    forms.push([
      t('Verleden tijd', 'Past'),
      entry.verb.pastPlural && entry.verb.pastPlural !== entry.verb.past
        ? `${entry.verb.past} · ${entry.verb.pastPlural}`
        : entry.verb.past,
    ]);
    if (entry.verb.participle) forms.push([t('Voltooid', 'Perfect'), perfect(entry.verb)]);
  } else if (entry.verb) {
    // A regular verb: the rule gives its forms.
  } else if (entry.pos === 'noun' && entry.plural)
    forms.push([t('Meervoud', 'Plural'), entry.plural]);
  else if (entry.forms) forms.push([t('Vormen', 'Forms'), entry.forms]);
  // English → Dutch: another word with the same English was right too.
  if (mode === 'en-nl' && also.length)
    forms.push([
      t('Ook goed', 'Also right'),
      also.map((other, i) => (
        <React.Fragment key={other.id}>
          {i > 0 && ', '}
          <DutchWord entry={other} />
        </React.Fragment>
      )),
    ]);
  return (
    <div className="practice-answer">
      {mode === 'en-nl' ? (
        <p className="practice-word practice-answer-nl">
          <span className="practice-said">
            <span {...dutch}>
              <DutchWord entry={entry} />
            </span>
            <SpeakButton text={spoken(entry)} />
          </span>
        </p>
      ) : (
        <p className="practice-en" lang="en">
          {entry.en}
        </p>
      )}
      <div className="practice-details">
        {forms.length > 0 && (
          <dl className="practice-forms">
            {forms.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd {...dutch}>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="practice-example">
          <p {...dutch}>
            <TrailingSpeak text={entry.ex} />
          </p>
          <p className="practice-quiet" lang="en">
            {entry.exEn}
          </p>
        </div>
        {entry.note && (
          <p className="practice-quiet practice-note" lang="en">
            {entry.note}
          </p>
        )}
      </div>
    </div>
  );
}

// A sentence with its speaker after the last word; the two never part at a line end.
function TrailingSpeak({ text }: { text: string }) {
  const cut = text.lastIndexOf(' ') + 1;
  return (
    <>
      {text.slice(0, cut)}
      <span className="practice-nowrap">
        {text.slice(cut)}
        <SpeakButton text={text} small />
      </span>
    </>
  );
}

// The two side labels a swipe uncovers on a touch screen (useSwipe sets data-swipe).
function SwipeLabels({ left, right }: { left: string; right: string }) {
  return (
    <>
      <span className="practice-swipe-label" data-side="left" aria-hidden="true">
        {left}
      </span>
      <span className="practice-swipe-label" data-side="right" aria-hidden="true">
        {right}
      </span>
    </>
  );
}

// A card that turns: the Dutch word (or the English), Show (or a tap on the card), then the
// back and three answers, or a swipe: left is Again, right is Got it. Too easy, which stops
// a word for good, is a button only. On the "once more" pass the word has had its answer, so
// the back has one Continue button and a swipe either way goes on.
export function FlashCard({
  entry,
  mode,
  marked,
  onMark,
  homograph,
  also,
  repeat,
  onAnswer,
  onNext,
}: {
  entry: WordEntry;
  mode: CardMode;
  marked: boolean;
  onMark: () => void;
  homograph: boolean;
  also: WordEntry[];
  repeat: boolean;
  onAnswer: (rating: Rating) => void;
  onNext: () => void;
}) {
  const { t } = useStudyContext(),
    [shown, setShown] = useState(false),
    card = useRef<HTMLElement>(null),
    showButton = useRef<HTMLButtonElement>(null),
    goodButton = useRef<HTMLButtonElement>(null);
  useSwipe(card, shown, (side) =>
    repeat ? onNext() : onAnswer(side === 'left' ? 'again' : 'good'),
  );
  useEffect(() => {
    (shown ? goodButton : showButton).current?.focus({ preventScroll: true });
  }, [shown]);
  useEffect(() => {
    const ratings: Record<string, Rating> = { '1': 'again', '2': 'good', '3': 'easy' };
    const onKey = (event: KeyboardEvent) => {
      if (!plainKey(event)) return;
      if (!shown && (event.key === ' ' || event.key === 'Enter') && !onControl(event)) {
        event.preventDefault();
        setShown(true);
      } else if (
        shown &&
        repeat &&
        (event.key === ' ' || event.key === 'Enter') &&
        !onControl(event)
      ) {
        event.preventDefault();
        onNext();
      } else if (shown && !repeat && ratings[event.key]) {
        event.preventDefault();
        onAnswer(ratings[event.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const reverse = mode === 'en-nl';
  return (
    <>
      <section
        className="practice-card"
        ref={card}
        aria-label={t('Kaartje', 'Card')}
        data-shown={shown || undefined}
        onClick={(event) => {
          if (!shown && !(event.target as HTMLElement).closest('button')) setShown(true);
        }}
      >
        <button
          type="button"
          className="word-mark practice-mark"
          aria-pressed={marked}
          aria-label={`${t('Ken ik niet', 'Don’t know yet')}: ${entry.nl}`}
          title={
            marked ? t('Op Mijn lijst', 'On My list') : t('Zet op Mijn lijst', 'Add to My list')
          }
          onClick={onMark}
        >
          <MarkIcon />
        </button>
        {reverse ? (
          <p className="practice-word practice-word-en" lang="en">
            {entry.en}
          </p>
        ) : (
          <p className="practice-word">
            <span className="practice-said">
              <span {...dutch}>
                <DutchWord entry={entry} />
              </span>
              <SpeakButton text={spoken(entry)} />
            </span>
          </p>
        )}
        {/* English → Dutch always names the kind of word (back: terug or de rug). */}
        {(reverse || homograph) && <p className="practice-type">{t(...wordType(entry))}</p>}
        {shown ? (
          <Answer entry={entry} mode={mode} also={also} />
        ) : (
          <button
            type="button"
            className="primary practice-show"
            ref={showButton}
            onClick={() => setShown(true)}
          >
            {t('Laat zien', 'Show')}
            <KeyHint />
          </button>
        )}
        {shown &&
          (repeat ? (
            <SwipeLabels left={t('Verder', 'Continue')} right={t('Verder', 'Continue')} />
          ) : (
            <SwipeLabels left={t('Opnieuw', 'Again')} right={t('Ken ik', 'Got it')} />
          ))}
      </section>
      {shown && repeat && (
        <div className="practice-next">
          <button type="button" className="primary" ref={goodButton} onClick={onNext}>
            {t('Verder', 'Continue')}
            <KeyHint />
          </button>
        </div>
      )}
      {shown && !repeat && (
        <div
          className="practice-rating"
          role="group"
          aria-label={t('Hoe ging het?', 'How did it go?')}
        >
          <button type="button" className="secondary" onClick={() => onAnswer('again')}>
            <strong>
              <span className="practice-swipe-arrow" aria-hidden="true">
                ←
              </span>
              {t('Opnieuw', 'Again')}
              <KeyHint label="1" />
            </strong>
            <small>{t('morgen weer', 'tomorrow')}</small>
          </button>
          <button
            type="button"
            className="primary"
            ref={goodButton}
            onClick={() => onAnswer('good')}
          >
            <strong>
              {t('Ken ik', 'Got it')}
              <KeyHint label="2" />
              <span className="practice-swipe-arrow" aria-hidden="true">
                →
              </span>
            </strong>
            <small>{t('later weer', 'space it out')}</small>
          </button>
          <button type="button" className="secondary" onClick={() => onAnswer('easy')}>
            <strong>
              {t('Te makkelijk', 'Too easy')}
              <KeyHint label="3" />
            </strong>
            <small>{t('niet meer', 'don’t repeat')}</small>
          </button>
        </div>
      )}
    </>
  );
}

// De or het: the noun without its article and two buttons. A right answer goes straight on
// (the round confirms it beside the progress); a wrong one shows the right article and waits
// for Next, a tap on the card or a swipe.
export function ArticleCard({
  entry,
  onAnswer,
  onNext,
}: {
  entry: WordEntry;
  onAnswer: (rating: Rating) => void;
  onNext: () => void;
}) {
  const { t } = useStudyContext(),
    [picked, setPicked] = useState<string | null>(null),
    card = useRef<HTMLElement>(null),
    nextButton = useRef<HTMLButtonElement>(null);
  useSwipe(card, !!picked, onNext);
  const pick = (article: 'de' | 'het') => {
    if (picked) return;
    const right = article === entry.article;
    onAnswer(right ? 'good' : 'again');
    if (right) onNext();
    else setPicked(article);
  };
  useEffect(() => {
    if (picked) nextButton.current?.focus({ preventScroll: true });
  }, [picked]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!plainKey(event)) return;
      const key = event.key.toLowerCase();
      if (!picked && (key === 'd' || key === 'h')) {
        event.preventDefault();
        pick(key === 'd' ? 'de' : 'het');
      } else if (picked && (event.key === ' ' || event.key === 'Enter') && !onControl(event)) {
        event.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const choice = (article: 'de' | 'het', key: string) => (
    <button
      type="button"
      className="secondary"
      data-result={
        picked
          ? article === entry.article
            ? 'right'
            : article === picked
              ? 'wrong'
              : undefined
          : undefined
      }
      disabled={!!picked}
      onClick={() => pick(article)}
    >
      <strong {...dutch}>{article}</strong>
      <KeyHint label={key} />
    </button>
  );
  return (
    <>
      <section
        className="practice-card practice-article"
        ref={card}
        aria-label={t('Kaartje', 'Card')}
        data-result={picked ? 'wrong' : undefined}
        onClick={(event) => {
          if (picked && !(event.target as HTMLElement).closest('button')) onNext();
        }}
      >
        <p className="practice-word">
          <span className="practice-said">
            <span {...dutch}>
              {picked ? (
                <>
                  <span className="practice-right-article">{entry.article}</span> {entry.nl}
                </>
              ) : (
                entry.nl
              )}
            </span>
            {picked && <SpeakButton text={spoken(entry)} />}
          </span>
        </p>
        <p className="practice-type" lang="en">
          {entry.en}
        </p>
        {picked && (
          <p className="practice-article-verdict" role="status">
            {t(`Niet ${picked}, maar ${entry.article}.`, `Not ${picked} but ${entry.article}.`)}
          </p>
        )}
        <div
          className="practice-article-choices"
          role="group"
          aria-label={t('Lidwoord', 'Article')}
        >
          {choice('de', 'D')}
          {choice('het', 'H')}
        </div>
        {picked && <SwipeLabels left={t('Volgende', 'Next')} right={t('Volgende', 'Next')} />}
      </section>
      {picked && (
        <div className="practice-next">
          <button type="button" className="primary" ref={nextButton} onClick={onNext}>
            {t('Volgende', 'Next')}
            <KeyHint />
          </button>
        </div>
      )}
    </>
  );
}
