// The reviewed word lists in content/words, read once (on every request in development, so
// edited data shows up on reload). Each file holds { entries: WordEntry[] }; the files only
// split the data so no single one grows unwieldy.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  groupBySlug,
  groupEntries,
  MY_LIST,
  PRACTICE,
  summarise,
  type WordEntry,
  type WordsPage,
} from '../app/domain/words';

const DIRECTORY = 'content/words';
// Each entry's level, from config/word-levels.json (scripts/word-levels.ts): the site's own A1
// and A2 word lists of the exercises and its further B1 words, lowered where NT2Lex finds the
// word common in easier NT2 textbooks. An editorial grading, not an official CEFR list. A few
// entries have no level and appear only in their own lists.
let cached: WordEntry[] | null = null;
export function wordEntries(): WordEntry[] {
  if (cached && process.env.NODE_ENV === 'production') return cached;
  const levels = JSON.parse(readFileSync('config/word-levels.json', 'utf8')).levels as Record<
    string,
    WordEntry['level']
  >;
  const entries: WordEntry[] = [];
  for (const name of readdirSync(DIRECTORY).sort())
    if (name.endsWith('.json'))
      for (const entry of JSON.parse(readFileSync(join(DIRECTORY, name), 'utf8'))
        .entries as WordEntry[])
        entries.push(levels[entry.id] ? { ...entry, level: levels[entry.id] } : entry);
  cached = entries;
  return entries;
}
// The loader's share for a words route, or null when the list does not exist.
export function wordsPage(route: string): WordsPage | null {
  const entries = wordEntries();
  if (route === 'words') return { summaries: summarise(entries) };
  if (route === `words/${PRACTICE}`) return { group: PRACTICE };
  const group = groupBySlug(route.slice(6));
  if (!group) return null;
  return { group: group.slug, entries: group.slug === MY_LIST ? [] : groupEntries(group, entries) };
}
