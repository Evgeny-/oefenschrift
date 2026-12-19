import type { Exercise, PracticeSet, Session, StudyState } from '../types';
import { flatten, hasProgress, isReturning, savedSetSession } from './study';
import { checkAvailability, checkInProgress, checkSummary, latestCheck } from './check';

// The start page of a returning learner as plain data: which set to carry on with and how far
// it is, the check, other open sets and drafts, the sets finished per part and the words due.
// The browser computes it from its own progress and keeps a compact copy in a cookie
// (START_COOKIE), so the server renders the page the browser is about to show and nothing
// moves when it hydrates (1 December 2026: the page jumped from a default face to the real one).
export const START_PARTS = ['reading', 'listening', 'writing', 'speaking', 'knm'] as const;
export type StartPanel =
  | { kind: 'check'; index: number; total: number }
  | {
      kind: 'set';
      set: string;
      begun: boolean;
      unit: number;
      parts: number[];
      left: number | null;
    };
export interface StartView {
  level: string;
  returning: boolean;
  panel: StartPanel | null;
  offerCheck: boolean;
  latest: {
    startedAt: number;
    at: number;
    correct: number;
    total: number;
    parts: [string, number, number][];
  } | null;
  rest: { set: string; index: number; total: number; closed: boolean }[];
  drafts: string[];
  done: number[];
  // doneToday: nothing due and My practice's new words of the day are in.
  words: { due: number; practised: number; doneToday?: boolean } | null;
}
// Where a set stands: its units, how far the current one is, and the questions left.
export function setProgress(set: PracticeSet, session: Session | null, catalogue: Exercise[]) {
  const closed = !!catalogue.find((i) => i.id === set.ids[0])?.questions;
  if (!session) return { unit: 0, parts: set.ids.map(() => 0), left: null, closed };
  if (!closed)
    return {
      unit: session.index,
      parts: set.ids.map((_, i) => (i < session.index ? 1 : 0)),
      left: null,
      closed,
    };
  const questions = flatten(session, catalogue),
    current = questions[session.index]?.item.id,
    unit = Math.max(0, set.ids.indexOf(current));
  const parts = set.ids.map((id, i) => {
    if (i !== unit) return i < unit ? 1 : 0;
    const own = questions.filter((q) => q.item.id === id);
    return own.length
      ? own.findIndex((q) => q.key === questions[session.index].key) / own.length
      : 0;
  });
  return { unit, parts, left: questions.length - session.index, closed };
}
export function startView(
  state: StudyState,
  catalogue: Exercise[],
  practiceSets: PracticeSet[],
  words: StartView['words'],
): StartView {
  const level = state.settings.level;
  const unfinished = practiceSets
    .map((set) => ({ set, session: savedSetSession(state, set) }))
    .filter(({ session }) => session && !session.endedAt && hasProgress(session))
    .sort((a, b) => b.session.startedAt - a.session.startedAt);
  const openSet = (part) =>
    practiceSets.find(
      (set) =>
        set.part === part &&
        (part === 'knm' || set.level === level) &&
        !set.ids.every((id) => state.records[id]?.completed),
    );
  // A check under way comes first; then the set you were in; then the check's advice;
  // then the first subject at this level with something to start.
  const check = level === 'A1' ? null : checkInProgress(state),
    checking = check && hasProgress(check) ? check : null,
    latest = latestCheck(state, level),
    advice = latest && checkSummary(latest, catalogue).weakest,
    firstSet = (advice && openSet(advice.part)) || START_PARTS.map(openSet).find(Boolean),
    resume = unfinished[0],
    rest = checking ? unfinished.slice(0, 3) : unfinished.slice(1, 3),
    target = resume?.set || firstSet;
  let panel: StartPanel | null = null;
  if (checking)
    panel = { kind: 'check', index: checking.index, total: flatten(checking, catalogue).length };
  else if (target) {
    const session = resume?.session || null,
      progress = setProgress(target, session, catalogue);
    panel = {
      kind: 'set',
      set: target.id,
      begun: !!session,
      unit: progress.unit,
      parts: progress.parts.map((fill) => Math.round(fill * 100) / 100),
      left: progress.left,
    };
  }
  const summary = latest && !checking ? checkSummary(latest, catalogue) : null;
  return {
    level,
    returning: isReturning(state),
    panel,
    offerCheck: !checking && !latest && checkAvailability(catalogue, level).enough,
    latest: summary
      ? {
          startedAt: latest.startedAt,
          at: latest.endedAt || latest.startedAt,
          correct: summary.correct,
          total: summary.total,
          parts: summary.parts.map((p) => [p.part, p.correct, p.total]),
        }
      : null,
    rest: rest.map(({ set, session }) => {
      const closed = !!catalogue.find((i) => i.id === set.ids[0])?.questions;
      return {
        set: set.id,
        index: session.index,
        total: closed ? flatten(session, catalogue).length : set.ids.length,
        closed,
      };
    }),
    drafts: catalogue
      .filter((i) => !i.questions && !state.records[i.id]?.completed && state.drafts[i.id]?.trim())
      .slice(0, Math.max(0, 3 - rest.length))
      .map((i) => i.id),
    done: START_PARTS.map(
      (part) =>
        practiceSets.filter(
          (set) =>
            set.part === part &&
            (part === 'knm' || set.level === level) &&
            set.ids.every((id) => state.records[id]?.completed),
        ).length,
    ),
    words,
  };
}
// The cookie keeps short keys and ids; reading it checks every field against the catalogue,
// so a stale or edited cookie can only fall back to the plain page, never break it.
export function encodeStart(view: StartView) {
  const p = view.panel;
  return {
    v: 1,
    l: view.level,
    r: view.returning ? 1 : 0,
    p: !p
      ? 0
      : p.kind === 'check'
        ? ['c', p.index, p.total]
        : ['s', p.set, p.begun ? 1 : 0, p.unit, p.parts, p.left ?? -1],
    o: view.offerCheck ? 1 : 0,
    x: view.latest
      ? [
          view.latest.startedAt,
          view.latest.at,
          view.latest.correct,
          view.latest.total,
          view.latest.parts,
        ]
      : 0,
    n: view.rest.map((r) => [r.set, r.index, r.total, r.closed ? 1 : 0]),
    d: view.drafts,
    k: view.done,
    w: view.words
      ? [view.words.due, view.words.practised, ...(view.words.doneToday ? [1] : [])]
      : 0,
  };
}
const count = (n: unknown, max = 100000) =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
const fraction = (n: unknown) => typeof n === 'number' && n >= 0 && n <= 1;
export function decodeStart(
  raw: string | undefined,
  catalogue: Exercise[],
  practiceSets: PracticeSet[],
): StartView | null {
  if (!raw || raw.length > 3000) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw));
    if (c?.v !== 1 || typeof c.l !== 'string') return null;
    const sets = new Map(practiceSets.map((set) => [set.id, set])),
      items = new Set(catalogue.map((i) => i.id));
    let panel: StartPanel | null = null;
    if (Array.isArray(c.p) && c.p[0] === 'c' && count(c.p[1], 200) && count(c.p[2], 200))
      panel = { kind: 'check', index: c.p[1], total: c.p[2] };
    else if (Array.isArray(c.p) && c.p[0] === 's') {
      const [, id, begun, unit, parts, left] = c.p,
        set = sets.get(id);
      if (
        !set ||
        !count(unit, set.ids.length - 1) ||
        !Array.isArray(parts) ||
        parts.length !== set.ids.length ||
        !parts.every(fraction) ||
        !(left === -1 || count(left, 1000))
      )
        return null;
      panel = {
        kind: 'set',
        set: id,
        begun: begun === 1,
        unit,
        parts,
        left: left < 0 ? null : left,
      };
    } else if (c.p !== 0) return null;
    let latest: StartView['latest'] = null;
    if (Array.isArray(c.x)) {
      const [startedAt, at, correct, total, parts] = c.x;
      if (
        !count(startedAt, 1e14) ||
        !count(at, 1e14) ||
        !count(correct, 200) ||
        !count(total, 200) ||
        !Array.isArray(parts) ||
        parts.length > START_PARTS.length ||
        !parts.every(
          (p) =>
            Array.isArray(p) && START_PARTS.includes(p[0]) && count(p[1], 200) && count(p[2], 200),
        )
      )
        return null;
      latest = { startedAt, at, correct, total, parts };
    }
    const rest = Array.isArray(c.n) ? c.n.slice(0, 3) : [],
      drafts = Array.isArray(c.d) ? c.d.slice(0, 3) : [];
    if (
      !rest.every(
        (r) => Array.isArray(r) && sets.has(r[0]) && count(r[1], 1000) && count(r[2], 1000),
      ) ||
      !drafts.every((id) => items.has(id)) ||
      !Array.isArray(c.k) ||
      c.k.length !== START_PARTS.length ||
      !c.k.every((n) => count(n, 1000)) ||
      !(c.w === 0 || (Array.isArray(c.w) && count(c.w[0]) && count(c.w[1])))
    )
      return null;
    return {
      level: c.l,
      returning: c.r === 1,
      panel,
      offerCheck: c.o === 1,
      latest,
      rest: rest.map(([set, index, total, closed]) => ({
        set,
        index,
        total,
        closed: closed === 1,
      })),
      drafts,
      done: c.k,
      words: Array.isArray(c.w)
        ? { due: c.w[0], practised: c.w[1], ...(c.w[2] === 1 && { doneToday: true }) }
        : null,
    };
  } catch {
    return null;
  }
}
