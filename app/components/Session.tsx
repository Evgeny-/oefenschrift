import React, { useEffect, useRef, useState } from 'react';
import { useStudyContext } from '../StudyContext';
import { flatten, complete, skipQuestion } from '../domain/study';
import { typeLabel } from '../domain/labels';
import { track } from '../domain/telemetry';
import AudioPlayer from './AudioPlayer';
import { Dialogue, EvidenceText } from './TextEvidence';
import { evidenceFor } from '../domain/text';
import { KeyHint, PlayIcon, ClipButton } from './Controls';
import { mediaUrl } from '../domain/base';
import { Back, ExerciseHeader, Heading, sessionTimer } from './ExerciseHeader';
import { Results } from './Results';
import { useAnswerKeys } from './keys';

export function Session({ onComplete = undefined }: { onComplete?: () => void }) {
  const { state, setState, updateSession, catalogue, t, name, start, practiceSet } =
    useStudyContext();
  const a = state.active;
  if (!a)
    return (
      <>
        <Back part="reading" />
        <Heading title={t('Geen actieve oefening', 'No active exercise')} />
      </>
    );
  if (a.endedAt) return <Results />;
  const questions = flatten(a, catalogue),
    { item, q, key } = questions[a.index],
    chosen = a.answers[key],
    checked = !!a.checked[key],
    // The practice test and the level check both hold the explanation until the end.
    mock = a.mode !== 'practice';
  const select = (value) =>
    updateSession((a) => ({ ...a, answers: { ...a.answers, [key]: value } }));
  const record = () =>
    track({
      kind: 'answer',
      item: item.id,
      question: q.id,
      selected: chosen,
      mode: a.mode === 'check' ? 'check' : a.questions ? 'retry' : a.mode,
      lang: state.settings.lang,
      level: state.settings.level,
    });
  const check = () => {
    record();
    updateSession((a) => ({ ...a, checked: { ...a.checked, [key]: true } }));
  };
  // A clip's transcript stays hidden until every question on that clip has been checked,
  // so reading it can never answer a later question about the same audio.
  const clipOf = (x) => x.q.audio || x.item.audio || null;
  const clipDone =
    !!clipOf(questions[a.index]) &&
    questions
      .filter((x) => clipOf(x) === clipOf(questions[a.index]))
      .every((x) => a.checked[x.key]);
  const next = () => {
    if (mock) record();
    if (a.index === questions.length - 1) {
      setState((s) => complete(s, catalogue));
      onComplete?.();
    } else updateSession((a) => ({ ...a, index: a.index + 1 }));
  };
  return (
    <>
      <ExerciseHeader
        item={item}
        timer={sessionTimer(a, setState)}
        showClock={a.mode === 'mock'}
        questionId={q.id}
        position={
          <div className="session-position">
            {(a.mode === 'mock' || a.mode === 'check') && (
              <span className="session-tag">
                {a.mode === 'mock'
                  ? t('Proefexamen', 'Practice test')
                  : t('Niveaucheck', 'Level check')}
              </span>
            )}
            <span className="session-count">
              {t('Vraag', 'Question')} {a.index + 1} {t('van', 'of')} {questions.length}
            </span>
            <Beads
              count={questions.length}
              index={a.index}
              checked={checked}
              label={t('Voortgang', 'Progress')}
            />
          </div>
        }
      />
      <QuestionColumns
        questionKey={key}
        item={item}
        q={q}
        chosen={chosen}
        checked={checked}
        clipDone={clipDone}
        mock={mock}
        first={a.index === 0}
        last={a.index === questions.length - 1}
        select={select}
        check={check}
        next={next}
        previous={() => updateSession((s) => ({ ...s, index: s.index - 1 }))}
        skip={
          a.mode === 'practice'
            ? () => {
                const last = a.index === questions.length - 1;
                setState((s) => skipQuestion(s, catalogue));
                if (last) onComplete?.();
              }
            : undefined
        }
      />
    </>
  );
}

// One bead per question: the ones behind filled in the app colour, the current one ringed.
// A long practice test draws them as a continuous row of short bars instead.
function Beads({ count, index, checked, label }) {
  const value = index + (checked ? 1 : 0);
  return (
    <div
      className="beads"
      data-many={count > 20 || undefined}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={value}
    >
      {Array.from({ length: count }, (_, i) => (
        <i key={i} data-state={i < value ? 'done' : i === index ? 'current' : undefined} />
      ))}
    </div>
  );
}
// A B1 reading text has paragraphs and subheadings: a short line without end punctuation is a heading.
function Paragraphs({ text, quotes }) {
  const blocks = String(text).split(/\n\n+/);
  return blocks.map((block, i) => {
    const heading =
      i < blocks.length - 1 &&
      block.trim().split(/\s+/).length <= 8 &&
      !/[.!?:;,…]$/.test(block.trim());
    return heading ? (
      <p className="subheading" key={i}>
        <EvidenceText text={block} quotes={quotes} />
      </p>
    ) : (
      <p key={i}>
        <EvidenceText text={block} quotes={quotes} />
      </p>
    );
  });
}
// The official A2 listening and KNM players read the question aloud; a small button replays it.
export function QuestionColumns({
  questionKey,
  item,
  q,
  chosen,
  checked,
  clipDone = false,
  mock,
  first,
  last,
  select,
  check,
  next,
  previous,
  skip = undefined,
  shortcuts = true,
  finishLabel = undefined,
}) {
  const { t, state } = useStudyContext(),
    evidence = checked && !mock ? evidenceFor(item, q) : [];
  useAnswerKeys({
    options: q.options,
    chosen,
    checked,
    mock,
    select,
    check,
    next,
    enabled: shortcuts,
  });
  const type = typeLabel(item.taskType, state.settings.lang),
    letters = Object.keys(q.options);
  // Blueprint items carry the exam's situation line; the standard instruction follows it, as in the official player.
  // A B1 listening text opens with the narrator's introduction instead: the official booklet prints
  // the title and that introduction only, and the situation line would say the same thing twice.
  const situation = item.situation && (
    <div className="situation" lang="nl" translate="no">
      {!item.intro && <p>{item.situation}</p>}
      {item.intro ? (
        // Every fragment keeps the introduction in view.
        <p className="intro">
          {item.intro}
          {item.introAudio && (
            <ClipButton
              key={item.introAudio}
              src={item.introAudio}
              playLabel={t('Inleiding beluisteren', 'Listen to the introduction')}
              pauseLabel={t('Inleiding pauzeren', 'Pause introduction')}
            />
          )}
        </p>
      ) : item.exam === 'nt2-i' ? null : (
        // The DUO A2 player prints this line under the situation; the Staatsexamen does not.
        <p className="instruction">
          {item.part === 'listening'
            ? 'Lees eerst de vraag. Luister daarna naar het fragment.'
            : 'Lees eerst de vraag. Lees daarna de tekst.'}
        </p>
      )}
    </div>
  );
  // A B1 listening question carries its own fragment; an A2 text is one clip for all its questions.
  const clip = q.audio ? q : item;
  const fact = item.part === 'knm' && item.taskType === 'feit';
  const pictures =
    Array.isArray(item.images) && item.images.some((i) => i?.file) ? (
      <div className="pictures" data-count={item.images.filter((i) => i?.file).length}>
        {item.images
          .filter((i) => i?.file)
          .map((i) => (
            <figure key={i.file} className="picture">
              {/* The pictures are the task itself ("Kijk naar de plaatjes"), so load them
                  with the question rather than lazily — a blank picture strip reads as a
                  missing exercise. */}
              <img src={mediaUrl(i.file)} alt={i.alt || ''} loading="eager" />
            </figure>
          ))}
      </div>
    ) : null;
  return (
    <div className="exercise-columns">
      {/* Keyed by the exercise so moving between texts in a set remounts the task column
          instead of updating it in place. An in-page translator (Google Translate is common
          among learners) replaces the passage's text nodes with its own <font> wrappers; a
          later in-place update over those detached nodes leaves the previous text on screen —
          or throws — so a fresh mount is the reliable transition. */}
      <section aria-label={t('Opgave', 'Task')} key={item.id}>
        {situation}
        {/* Listening leads with the player; a picture supports the clip rather than the other way round. */}
        {clip.audio ? (
          <>
            <AudioPlayer
              key={clip.audio}
              source={clip}
              t={t}
              transcript={!mock && clipDone}
              evidence={evidence}
            />
            {pictures}
          </>
        ) : fact ? (
          // KNM in the July 2025 format: the picture carries the question; the fact appears after the answer.
          <>
            {pictures}
            {checked && !mock ? (
              <div className="sheet fact-sheet">
                <span className="sheet-label">{t('Feit', 'Fact')}</span>
                <div
                  className="passage"
                  lang="nl"
                  translate="no"
                  key={evidence.length ? 'marked' : 'plain'}
                >
                  <EvidenceText text={item.text} quotes={evidence} />
                </div>
              </div>
            ) : null}
          </>
        ) : (
          // A text leads, since it is what the learner reads; its picture follows as support.
          <>
            <div className="sheet">
              {type && <span className="sheet-label">{type}</span>}
              <div
                className="passage"
                lang="nl"
                translate="no"
                key={evidence.length ? 'marked' : 'plain'}
              >
                {item.part === 'listening' ? (
                  // A listening text still without its clip is read as the conversation it is.
                  <Dialogue text={item.text} quotes={evidence} />
                ) : item.level === 'B1' && item.part === 'reading' ? (
                  <Paragraphs text={item.text} quotes={evidence} />
                ) : (
                  <EvidenceText text={item.text} quotes={evidence} />
                )}
              </div>
            </div>
            {pictures}
          </>
        )}
      </section>
      <section className="question" key={questionKey}>
        <fieldset>
          <legend lang="nl" translate="no">
            {q.prompt}
            {q.questionAudio && (
              <ClipButton
                key={q.questionAudio}
                src={q.questionAudio}
                playLabel={t('Vraag beluisteren', 'Listen to the question')}
                pauseLabel={t('Vraag pauzeren', 'Pause question')}
              />
            )}
          </legend>
          {Object.entries<string>(q.options).map(([value, label]) => (
            <label
              className={`answer-option ${checked && value === q.answer ? 'answer-correct' : checked && value === chosen ? 'answer-wrong' : ''}`}
              key={value}
            >
              <input
                type="radio"
                name="answer"
                value={value}
                checked={chosen === value}
                onChange={() => select(value)}
                disabled={checked}
              />
              <span className="answer-letter" aria-hidden="true">
                {value}
              </span>
              <span lang="nl" translate="no">
                {label}
              </span>
              {checked && value === q.answer && (
                <span className="sr-only">{t('Goed antwoord', 'Correct answer')}</span>
              )}
            </label>
          ))}
        </fieldset>
        {checked && (
          <div className={`answer-feedback ${chosen === q.answer ? 'correct' : ''}`} role="status">
            <strong>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {chosen === q.answer ? (
                  <path d="m5 12 4 4L19 6" />
                ) : (
                  <path d="m6 6 12 12M18 6 6 18" />
                )}
              </svg>
              {chosen === q.answer
                ? t('Goed antwoord', 'Correct answer')
                : t('Niet helemaal', 'Not quite')}
            </strong>
            <p lang="nl" translate="no">
              {q.explanation}
            </p>
          </div>
        )}
      </section>
      {/* The actions sit in a bar across the bottom of the exercise, kept in view while the
          text scrolls, with the keyboard way to do the same at its left. */}
      <div className="answer-bar">
        {shortcuts && (
          <p className="answer-bar-hint" aria-hidden="true">
            {!mock && !checked ? (
              <>
                {t('Kies met', 'Choose with')} <kbd>{letters[0]}</kbd>–
                <kbd>{letters[letters.length - 1]}</kbd> {t('en controleer met', 'and check with')}{' '}
                <KeyHint />
              </>
            ) : checked ? (
              <>
                {t('Verder met', 'Continue with')} <KeyHint />
              </>
            ) : (
              <>
                {t('Kies met', 'Choose with')} <kbd>{letters[0]}</kbd>–
                <kbd>{letters[letters.length - 1]}</kbd> {t('en ga verder met', 'and go on with')}{' '}
                <KeyHint />
              </>
            )}
          </p>
        )}
        <div className="actions">
          {!first && (
            <button className="secondary" data-action="previous" onClick={previous}>
              {t('Vorige', 'Previous')}
            </button>
          )}
          {skip && !checked && (
            <button className="secondary skip-button" data-action="skip" onClick={skip}>
              {t('Overslaan', 'Skip')}
            </button>
          )}
          {!mock && !checked ? (
            <button className="primary" disabled={!chosen} onClick={check}>
              {t('Controleer', 'Check')}
              {shortcuts && <KeyHint />}
            </button>
          ) : (
            <button className="primary" disabled={!chosen} onClick={next}>
              {last ? finishLabel || t('Afronden', 'Finish') : t('Volgende', 'Next')}
              {shortcuts && <KeyHint />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
