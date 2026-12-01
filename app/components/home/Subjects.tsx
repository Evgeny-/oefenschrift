import React from 'react';
import { useStudyContext } from '../../StudyContext';
import AppLink from '../AppLink';
import { isNewSet } from '../../domain/new-sets';
import { SetRing, Tile } from './Tiles';

// What each exam part asks, in one line. The counts come from the catalogue at the
// chosen level (KNM is level-independent), so the page never promises more than exists.
const parts: [string, string, string][] = [
  ['reading', 'Berichten en teksten', 'Messages and texts'],
  ['listening', 'Gesprekken en berichten', 'Conversations and messages'],
  ['writing', 'Schrijf een bericht', 'Write a message'],
  ['speaking', 'Vertel het in het Nederlands', 'Say it in Dutch'],
  ['knm', 'Leven in Nederland', 'Life in the Netherlands'],
];
// The five parts as white cards in a row, each with its coloured tile. A returning learner
// also sees a ring with the sets finished at this level; a new visitor sees what the part is.
export default function Subjects({
  progress = false,
  done: finished = [],
}: {
  progress?: boolean;
  done?: number[];
}) {
  const { state, t, name, itemsFor, practiceSets } = useStudyContext(),
    level = state.settings.level;
  return (
    <section className="home-section">
      <h2>{t('Onderdelen', 'Subjects')}</h2>
      <div className="home-subjects">
        {parts.map(([part, nl, en], index) => {
          const items = itemsFor(part),
            sets = practiceSets.filter(
              (set) => set.part === part && (part === 'knm' || set.level === level),
            ),
            // From the start view, so the server renders the counts the browser will show.
            done = finished[index] ?? 0,
            fresh = sets.filter((set) => isNewSet(set)).length;
          return (
            <AppLink className={`home-subject home-subject--${part}`} key={part} to={part}>
              <Tile kind={part} />
              {progress && items.length > 0 && <SetRing done={done} total={sets.length} />}
              <h3>{name(part)}</h3>
              <p>{t(nl, en)}</p>
              <small>
                {!items.length
                  ? t('Binnenkort', 'Coming soon')
                  : progress
                    ? `${done} ${t('van', 'of')} ${sets.length} ${t('sets af', 'sets done')}`
                    : `${sets.length} ${sets.length === 1 ? t('oefenset', 'practice set') : t('oefensets', 'practice sets')}`}
                {items.length > 0 && fresh > 0 && ` · ${fresh} ${t('nieuw', 'new')}`}
              </small>
            </AppLink>
          );
        })}
      </div>
    </section>
  );
}
