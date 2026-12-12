import { SKILLS } from '../app/domain/exercise-types';
import { exerciseMetadataErrors } from '../app/domain/exercise-schema';
import { simpleA1Failures } from './a1-vocabulary';
import { a2VocabularyIssues } from './a2-vocabulary';
// Shared authoring and integration checks for content/blueprint.md.
// batchNumber is the number of the batch file being checked (096-original.json → 96); a revision batch
// applies the A2 word gate to the older ids it rewrites.
export function validateBatch(
  batch: any[],
  catalogue: any[],
  voices: any,
  batchChecks = true,
  batchNumber?: number,
) {
  const failures: string[] = [],
    warnings: string[] = [],
    revisions: string[] = [];
  const fail = (s: string) => failures.push(s),
    warn = (s: string) => warnings.push(s);
  const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  // A1 step 2 (a1Step: 2, blueprint §4.0, 22 November 2026) is a small tier of somewhat longer texts
  // on the same word list; every other A1 item keeps the strict step-1 limits.
  const LENGTH = {
    reading: { A1: [20, 45], A1s2: [50, 80], A2: [100, 250], B1: [400, 700] },
    listening: { A1: [24, 40], A1s2: [45, 65], A2: [60, 210], B1: [150, 900] },
  };
  const QUESTIONS = {
    reading: { A1: [2, 2], A1s2: [3, 3], A2: [2, 3], B1: [5, 7] },
    listening: { A1: [2, 2], A1s2: [3, 3], A2: [2, 3], B1: [5, 9] },
    knm: { A2: [1, 1] },
  };

  if (!Array.isArray(batch) || !batch.length) {
    return {
      failures: ['Batch must be a non-empty array.'],
      warnings,
      revisions,
      totalQuestions: 0,
      keyCounts: {},
      optionCounts: {},
    };
  }
  const ids = new Set<string>(),
    slugs = new Set<string>(),
    catalogueIds = new Set(catalogue.map((i: any) => i.id));
  const catalogueSlugs = new Set(
    catalogue.map((i: any) =>
      String(i.id)
        .split(':')[2]
        ?.replace(/^batch\d+-/, ''),
    ),
  );
  const keyCounts: Record<string, number> = {},
    optionCounts: Record<number, number> = {};
  let personaPrompts = 0,
    purposeQuestions = 0,
    totalQuestions = 0;

  for (const item of batch) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      fail('Exercise must be an object');
      continue;
    }
    const tag = item.id || '(no id)';
    if (
      !catalogue.some((existing: any) => existing.id === item.id) &&
      !/^(A1|A2|B1):(reading|listening|writing|speaking|knm):batch\d{3}-[a-z0-9-]+:\d+$/.test(
        item.id || '',
      )
    )
      fail(`${tag}: id must look like A2:reading:batch004-slug:1`);
    if (ids.has(item.id)) fail(`${tag}: duplicate id in batch`);
    ids.add(item.id);
    // An id carries its batch number, so a catalogue match can only be this batch already integrated:
    // the file is a revision that goes back through a focused re-review, not a collision.
    const revision = catalogueIds.has(item.id);
    if (revision) revisions.push(item.id);
    const slug = String(item.id)
      .split(':')[2]
      ?.replace(/^batch\d+-/, '');
    if (slugs.has(`${item.part}:${slug}`)) fail(`${tag}: slug reused in batch`);
    slugs.add(`${item.part}:${slug}`);
    if (catalogueSlugs.has(slug) && !revision)
      warn(`${tag}: slug "${slug}" already used in the catalogue; make sure the topic differs`);
    const level = item.level,
      part = item.part;
    const stepTwo = level === 'A1' && item.a1Step === 2,
      profile = stepTwo ? 'A1s2' : level;
    if (String(item.id).split(':').slice(0, 2).join(':') !== `${level}:${part}`)
      fail(`${tag}: id level and subject must match the exercise`);
    failures.push(...exerciseMetadataErrors(item));
    if (level === 'A1') failures.push(...simpleA1Failures(item));
    if (level === 'A2') {
      const vocabulary = a2VocabularyIssues(item, batchNumber);
      failures.push(...vocabulary.failures);
      warnings.push(...vocabulary.warnings);
    }

    if (['reading', 'listening', 'knm'].includes(part)) {
      const text = item.text;
      if (typeof text !== 'string' || !text.trim()) fail(`${tag}: text missing`);
      else {
        const [min, max] = (LENGTH as any)[part]?.[profile] || [0, Infinity];
        // A1 lengths describe speech; speaker labels are transcript formatting.
        const source =
          level === 'A1' && part === 'listening' && Array.isArray(item.script)
            ? item.script.map((turn: any) => turn?.text || '').join(' ')
            : text;
        const n = words(source);
        if (part !== 'knm' && (n < min || n > max))
          fail(`${tag}: text has ${n} words; blueprint asks ${min}–${max}`);
        if (level === 'A1' || level === 'A2') {
          const sentences = source.split(/[.!?]+\s/).filter((s) => s.trim().length > 2);
          const lengths = sentences.map(words);
          const avg = lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length);
          const averageTarget = level === 'A1' ? 8 : 12,
            longestTarget = level === 'A1' ? 12 : 18;
          if (avg > averageTarget)
            warn(
              `${tag}: average sentence length ${avg.toFixed(1)} words (${level} target under ${averageTarget})`,
            );
          if (Math.max(...lengths) > longestTarget)
            warn(
              `${tag}: longest sentence ${Math.max(...lengths)} words (${level} target ${longestTarget})`,
            );
        }
      }
      if (part === 'listening' && level === 'B1') {
        // A B1 text: a narrator introduction, then one fragment (its own script) per question.
        if (!(typeof item.intro === 'string' && words(item.intro) >= 8 && words(item.intro) <= 60))
          fail(`${tag}: B1 listening needs an intro of 8–60 words (who speaks, about what)`);
        if (item.script) fail(`${tag}: B1 listening carries the script per question, not per item`);
        const roles = new Set<string>();
        const texts: string[] = [];
        for (const q of item.questions || []) {
          const qt = `${tag}/${q.id}`;
          if (!Array.isArray(q.script) || q.script.length < 1) {
            fail(`${qt}: B1 listening question needs its own script array (the fragment)`);
            continue;
          }
          for (const turn of q.script) {
            if (!voices.roles[turn.role]) fail(`${qt}: unknown voice role "${turn.role}"`);
            if (!turn.text || !turn.speaker)
              fail(`${qt}: every script turn needs speaker and text`);
            roles.add(turn.role);
          }
          const n = words(q.script.map((t: any) => t.text).join(' '));
          if (n < 50 || n > 190)
            fail(`${qt}: fragment has ${n} spoken words; B1 fragments are 50–190 words (30–75 s)`);
          texts.push(q.script.map((t: any) => `${t.speaker}: ${t.text}`).join('\n'));
          if (q.text !== texts[texts.length - 1])
            fail(`${qt}: question text must equal its script joined as "Speaker: text" lines`);
        }
        if ((item.questions || []).length > 1 && roles.size < 2)
          fail(`${tag}: a B1 listening text needs two different voice roles`);
        if (texts.length && texts.join('\n\n') !== item.text)
          fail(`${tag}: text must equal the fragments joined with a blank line between them`);
      } else if (part === 'listening') {
        if (!Array.isArray(item.script) || item.script.length < 1)
          fail(`${tag}: listening needs a script array`);
        else {
          const roles = new Set<string>(item.script.map((t: any) => t?.role));
          for (const turn of item.script) {
            if (!turn || typeof turn !== 'object') {
              fail(`${tag}: every script turn needs speaker, role and text`);
              continue;
            }
            if (!Object.hasOwn(voices.roles, turn.role) || !voices.roles[turn.role]?.voice_id)
              fail(`${tag}: unknown voice role "${turn.role}"`);
            if (
              typeof turn.text !== 'string' ||
              !turn.text.trim() ||
              typeof turn.speaker !== 'string' ||
              !turn.speaker.trim()
            )
              fail(`${tag}: every script turn needs speaker and text`);
          }
          if (item.script.length > 1 && roles.size < 2)
            fail(`${tag}: a conversation needs two different voice roles`);
          const joined = item.script.map((t: any) => `${t?.speaker}: ${t?.text}`).join('\n');
          if (joined !== item.text)
            fail(`${tag}: text must equal the script joined as "Speaker: text" lines`);
          const spoken = item.script.map((t: any) => t?.text || '').join(' ');
          const n = words(spoken);
          const [minimum, maximum] = (LENGTH.listening as any)[profile];
          if (n < minimum || n > maximum)
            fail(
              `${tag}: spoken script has ${n} words; ${level} fragments are ${minimum}–${maximum} words`,
            );
          if (level === 'A1') {
            const [fewest, most] = stepTwo ? [5, 7] : [4, 6];
            if (item.script.length < fewest || item.script.length > most)
              fail(`${tag}: A1 conversations need ${fewest} to ${most} script turns`);
            const voiceIds = new Set(
              [...roles].map((role: string) => voices.roles[role]?.voice_id),
            );
            if (
              voices.language !== 'nl' ||
              roles.size !== 2 ||
              voiceIds.size !== 2 ||
              voiceIds.has(undefined)
            )
              fail(
                `${tag}: A1 conversations need two distinct configured Netherlands Dutch voice roles`,
              );
            const speakers = new Map<string, Set<string>>();
            for (const turn of item.script) {
              if (!turn?.speaker) continue;
              const assignments = speakers.get(turn.speaker) || new Set<string>();
              assignments.add(turn.role);
              speakers.set(turn.speaker, assignments);
            }
            if (
              speakers.size !== 2 ||
              [...speakers.values()].some((assignments) => assignments.size !== 1)
            )
              fail(
                `${tag}: A1 conversations need two speakers with one consistent voice role each`,
              );
          }
        }
        if (
          level === 'A1' &&
          !(
            Array.isArray(item.images) &&
            item.images.length === 1 &&
            item.images.every(
              (image: any) =>
                typeof image?.brief === 'string' &&
                image.brief.trim() &&
                typeof image.alt === 'string' &&
                image.alt.trim() &&
                image.kind === 'drawing',
            )
          )
        )
          fail(
            `${tag}: A1 listening needs one context illustration with brief, alt and kind drawing`,
          );
      }
      const qs = item.questions;
      const [qmin, qmax] = (QUESTIONS as any)[part]?.[profile] || [1, 9];
      if (!Array.isArray(qs) || qs.length < qmin || qs.length > qmax)
        fail(`${tag}: needs ${qmin}–${qmax} questions`);
      if (Array.isArray(qs) && new Set(qs.map((q) => q.id)).size !== qs.length)
        fail(`${tag}: question IDs must be unique`);
      if (part === 'knm' && words(String(item.text || '')) > 30)
        fail(`${tag}: KNM fact card must have at most 30 words`);
      let longestKeys = 0;
      for (const q of Array.isArray(qs) ? qs : []) {
        totalQuestions++;
        const qt = `${tag}/${q.id}`;
        if (typeof q.id !== 'string' || !q.id.trim()) fail(`${qt}: question ID missing`);
        // A key that is the longest option by more than two characters, counted per text below.
        const keyLength = String(q.options?.[q.answer] || '').length;
        if (
          Object.entries(q.options || {}).every(
            ([k, v]) => k === q.answer || String(v).length + 2 < keyLength,
          )
        )
          longestKeys++;
        if (!SKILLS.has(q.skill)) fail(`${qt}: skill must be one of ${[...SKILLS].join(', ')}`);
        if (level === 'A1' && !['detail', 'time-place', 'quantity', 'person'].includes(q.skill))
          fail(`${qt}: A1 skills must be detail, time-place, quantity or person`);
        const keys = Object.keys(q.options || {});
        const n = keys.length;
        optionCounts[n] = (optionCounts[n] || 0) + 1;
        if ((level === 'A1' || level === 'B1' || part === 'knm') && n !== 3)
          fail(`${qt}: A1, B1 and KNM questions need exactly three options`);
        if (part === 'knm' && words(String(q.prompt || '')) > 20)
          fail(`${qt}: KNM question must have at most 20 words`);
        if (!(n === 3 || n === 4) || keys.join('') !== 'ABCD'.slice(0, n))
          fail(`${qt}: options must be A–C or A–D`);
        if (
          Object.values(q.options || {}).some((value) => typeof value !== 'string' || !value.trim())
        )
          fail(`${qt}: every option needs non-empty text`);
        if (!keys.includes(q.answer)) fail(`${qt}: answer key not among options`);
        else keyCounts[q.answer] = (keyCounts[q.answer] || 0) + 1;
        if (typeof q.evidence !== 'string' || !q.evidence.trim()) fail(`${qt}: evidence missing`);
        else if (!String(item.text || '').includes(q.evidence))
          fail(`${qt}: evidence is not a verbatim substring of text`);
        else if (typeof q.text === 'string' && !q.text.includes(q.evidence))
          fail(`${qt}: evidence must come from the question's own fragment`);
        if (typeof q.explanation !== 'string' || words(q.explanation) < 4)
          fail(`${qt}: explanation missing or too short`);
        if (typeof q.prompt !== 'string' || !q.prompt.trim()) fail(`${qt}: prompt missing`);
        if (/^[A-Z][a-zà-ÿ]+( [A-Z][a-zà-ÿ]+)? .*\. /.test(q.prompt || '')) personaPrompts++;
        if (q.skill === 'purpose') purposeQuestions++;
        const lens = Object.values(q.options || {}).map((o: any) => words(String(o)));
        if (Math.max(...lens) > 2.5 * Math.min(...lens) && Math.max(...lens) > 4)
          warn(`${qt}: option lengths differ a lot (${lens.join('/')}); check for a longer key`);
        const keyText = String(q.options?.[q.answer] || '').toLowerCase();
        if (/\b(altijd|alleen maar|alle antwoorden)\b/.test(keyText))
          warn(`${qt}: key contains an absolute term`);
      }
      if (Array.isArray(qs) && qs.length >= 4 && longestKeys * 2 > qs.length)
        warn(
          `${tag}: the key is the longest option in ${longestKeys} of ${qs.length} questions; balance the option lengths`,
        );
    }
    if (['writing', 'speaking'].includes(part)) {
      const qt = tag;
      if (typeof item.prompt !== 'string' || words(item.prompt) < 5)
        fail(`${qt}: prompt missing or too short`);
      const criteria = item.criteria;
      // A zinstaak is scored on adequacy and grammar only (blueprint §4.8).
      const minCriteria = item.taskType === 'zinstaak' ? 2 : 3;
      if (!Array.isArray(criteria) || criteria.length < minCriteria || criteria.length > 6)
        fail(`${qt}: ${minCriteria}–6 criteria expected`);
      else
        for (const c of criteria)
          if (
            !Array.isArray(c) ||
            c.length !== 2 ||
            !c.every((x) => typeof x === 'string' && x.trim())
          )
            fail(`${qt}: each criterion is [Dutch, English]`);
      if (!item.rubric || !/^(a1|a2|b1)-(schrijven|spreken)$/.test(item.rubric))
        fail(`${qt}: rubric must name the level and schrijven or spreken`);
      if (typeof item.model !== 'string' || words(item.model) < (level === 'A1' ? 6 : 8))
        fail(`${qt}: model answer missing or too short`);
      if (typeof item.sample !== 'string' || !item.sample.trim()) fail(`${qt}: sample missing`);
      if (
        !Array.isArray(item.quotes) ||
        (Array.isArray(criteria) && item.quotes.length !== criteria.length)
      )
        fail(`${qt}: quotes must have one entry per criterion (string or null)`);
      else
        for (const q of item.quotes)
          if (q !== null && !(typeof q === 'string' && String(item.sample).includes(q)))
            fail(`${qt}: quote is not a verbatim substring of sample: ${String(q).slice(0, 40)}`);
      if (Array.isArray(item.quotes) && item.quotes.filter((q) => q === null).length !== 1)
        fail(`${qt}: the sample must omit exactly one goal (one null quote)`);
      if (item.cue && !voices.roles[item.cue.role])
        fail(`${qt}: cue needs a configured voice role`);
      if (level === 'A1') {
        if (!Array.isArray(criteria) || criteria.length !== 3)
          fail(
            `${qt}: A1 open tasks need two content goals and one understandable-language criterion`,
          );
        const expected = part === 'writing' ? 'bericht' : 'picture-describe';
        if (item.taskType !== expected) fail(`${qt}: A1 ${part} needs taskType ${expected}`);
        if (Array.isArray(item.questions) && item.questions.length)
          fail(`${qt}: A1 open tasks do not use closed questions`);
        const mw = words(item.model);
        if (mw < 6 || mw > 16) fail(`${qt}: A1 model answers need 6–16 words`);
        if (words(item.prompt) > 35) fail(`${qt}: A1 prompts need at most 35 words`);
        if (
          !Array.isArray(item.images) ||
          item.images.length !== 1 ||
          !item.images.every((i) => i.brief && i.alt && i.kind === 'drawing')
        )
          fail(`${qt}: A1 open tasks need one drawing brief with Dutch alt text`);
        if (part === 'speaking' && !(item.speakingSeconds === 20 && !item.prepSeconds))
          fail(`${qt}: A1 speaking uses a 20-second recording guide without timed preparation`);
      }
      if (part === 'writing' && level === 'A2') {
        if (
          item.taskType === 'email' &&
          !(
            item.scaffold &&
            item.scaffold.to &&
            item.scaffold.subject &&
            item.scaffold.salutation &&
            item.scaffold.closing
          )
        )
          fail(`${qt}: email needs scaffold {to, from, subject, salutation, closing}`);
        if (item.taskType === 'wijkkrant' && !(item.minSentences >= 3 && item.opening))
          fail(`${qt}: wijkkrant needs minSentences (3) and an opening line`);
        if (
          item.taskType === 'form' &&
          !(
            Array.isArray(item.formFields) &&
            item.formFields.length >= 5 &&
            item.formFields.every((f) => f.label && f.kind)
          )
        )
          fail(`${qt}: form needs formFields [{label, kind}] with at least five fields`);
        if (
          item.taskType === 'picture-note' &&
          !(
            Array.isArray(item.images) &&
            item.images.length >= 2 &&
            item.images.every((i) => i.brief && i.alt)
          )
        )
          fail(`${qt}: picture-note needs images [{brief, alt}] (two or three)`);
        const mw = words(item.model);
        if (mw < 20 || mw > 90) warn(`${qt}: model answer has ${mw} words (A2 writing 20–90)`);
      }
      if (part === 'writing' && level === 'B1') {
        const mw = words(item.model);
        if (item.taskType === 'zinstaak') {
          const body = String(item.scaffold?.body || '');
          if (body.split('___').length !== 2)
            fail(`${qt}: zinstaak needs scaffold.body with exactly one gap marked ___`);
          if (
            !['hoofdzin', 'bijzin', 'inversie', 'te-infinitief', 'vrij'].includes(
              item.grammarTarget,
            )
          )
            fail(`${qt}: grammarTarget must be hoofdzin, bijzin, inversie, te-infinitief or vrij`);
          if (typeof item.adequacyNote !== 'string' || words(item.adequacyNote) < 3)
            fail(`${qt}: adequacyNote missing (what the sentence must do)`);
          if (criteria?.length !== 2) fail(`${qt}: zinstaak has exactly two criteria`);
          if (mw < 5 || mw > 25) warn(`${qt}: zinstaak model has ${mw} words (one sentence, 5–25)`);
        }
        if (item.taskType === 'deelschrijftaak') {
          const form =
            Array.isArray(item.formFields) &&
            item.formFields.length >= 4 &&
            item.formFields.filter((f) => f.kind === 'open').length >= 2;
          const pictures =
            item.scaffold &&
            Array.isArray(item.images) &&
            item.images.length >= 1 &&
            item.images.every((i) => i.brief && i.alt);
          if (!form && !pictures)
            fail(
              `${qt}: deelschrijftaak needs formFields (four or more, two open) or scaffold plus images`,
            );
          if (mw < 50 || mw > 150) warn(`${qt}: deelschrijftaak model has ${mw} words (50–150)`);
        }
        if (item.taskType === 'korte-schrijftaak') {
          if (
            !(
              item.scaffold &&
              item.scaffold.to &&
              item.scaffold.subject &&
              item.scaffold.salutation &&
              item.scaffold.closing
            )
          )
            fail(
              `${qt}: korte schrijftaak needs scaffold {to, from, subject, salutation, closing}`,
            );
          if (!(criteria?.length >= 5)) fail(`${qt}: korte schrijftaak has five or six criteria`);
          const table = item.table && Array.isArray(item.table.rows) && item.table.rows.length >= 2;
          const pictures =
            Array.isArray(item.images) &&
            item.images.length >= 1 &&
            item.images.every((i) => i.brief);
          if (!table && !pictures) fail(`${qt}: korte schrijftaak needs a table or images`);
          if (!['informeren', 'overtuigen', 'klagen', 'voorstellen'].includes(item.goal))
            fail(`${qt}: goal must be informeren, overtuigen, klagen or voorstellen`);
          if (mw < 110 || mw > 190)
            warn(`${qt}: korte schrijftaak model has ${mw} words (120–180)`);
        }
        if (!['zinstaak', 'deelschrijftaak', 'korte-schrijftaak'].includes(item.taskType))
          fail(`${qt}: B1 writing taskType must be zinstaak, deelschrijftaak or korte-schrijftaak`);
      }
      if (part === 'speaking' && level === 'B1') {
        const mw = words(item.model);
        if (item.taskType === 'kort') {
          if (!(item.speakingSeconds === 20 && !item.prepSeconds))
            fail(`${qt}: korte spreektaak is 20 seconds without preparation`);
          if (!(item.cue && item.cue.text && item.cue.role))
            fail(`${qt}: korte spreektaak needs cue {speaker, role, text}`);
          if (Array.isArray(item.images) && item.images.length > 1)
            fail(`${qt}: korte spreektaak has at most one picture`);
          if (mw < 20 || mw > 50) warn(`${qt}: kort model has ${mw} words (25–45)`);
        } else if (item.taskType === 'middellang') {
          if (!(item.speakingSeconds === 30 && item.prepSeconds === 15))
            fail(`${qt}: middellange spreektaak is 15 seconds preparation and 30 seconds speaking`);
          const pictures = Array.isArray(item.images) ? item.images.length : 0;
          if (pictures > 3 || (!pictures && !item.table && !item.cue))
            fail(`${qt}: middellange spreektaak has one to three pictures or a table`);
          if (mw < 35 || mw > 80) warn(`${qt}: middellang model has ${mw} words (40–70)`);
        } else fail(`${qt}: B1 speaking taskType must be kort or middellang`);
        if (Array.isArray(item.images))
          for (const i of item.images)
            if (!(i.brief && i.alt)) fail(`${qt}: every image needs brief and alt`);
      }
      if (part === 'speaking' && level === 'A2') {
        if (!(item.speakingSeconds === 40 && item.prepSeconds === 10))
          fail(`${qt}: A2 speaking needs 10 seconds preparation and 40 seconds speaking`);
        if (item.taskType === 'video-answer' && !(item.cue && item.cue.text && item.cue.role))
          fail(`${qt}: video-answer needs cue {speaker, role, text}`);
        const need = {
          'video-answer': 1,
          'picture-describe': 1,
          'picture-choose': 2,
          'picture-sequence': 3,
        }[item.taskType];
        if (
          need &&
          !(
            Array.isArray(item.images) &&
            item.images.length === need &&
            item.images.every((i) => i.brief && i.alt)
          )
        )
          fail(`${qt}: ${item.taskType} needs exactly ${need} image brief(s) with alt`);
        const mw = words(item.model);
        if (mw < 15 || mw > 60) warn(`${qt}: model answer has ${mw} words (A2 speaking 25–45)`);
      }
    }
  }

  // A batch that rewrites published items and keeps every published key makes no new key choice;
  // key balance was judged when those items were written. A changed key is checked as usual.
  const published = new Map(catalogue.map((entry: any) => [entry.id, entry]));
  const keysKept = batch.every((item: any) =>
    (item?.questions || []).every(
      (q: any) =>
        published.get(item.id)?.questions?.find((p: any) => p.id === q.id)?.answer === q.answer,
    ),
  );
  if (totalQuestions && batchChecks && !keysKept) {
    // Four three-option questions cannot stay under 40%: one letter is always the key twice.
    // A small batch may reach the most even split its size allows, never more.
    const letters = Math.min(4, ...Object.keys(optionCounts).map(Number));
    const most = Math.max(0.4, Math.ceil(totalQuestions / letters) / totalQuestions);
    for (const [k, c] of Object.entries(keyCounts)) {
      const share = c / totalQuestions;
      if (share > most + 1e-9)
        fail(
          `answer key ${k} is ${(share * 100).toFixed(0)}% of keys (max ${(most * 100).toFixed(0)}%)`,
        );
      if (share < 0.2 && totalQuestions >= 10 && ['A', 'B', 'C'].includes(k))
        fail(`answer key ${k} is ${(share * 100).toFixed(0)}% of keys (min 20%)`);
    }
    // One or two questions cannot use every letter.
    if (!keyCounts.C && totalQuestions >= 3) fail('no question has C as the key');
    const four = (optionCounts[4] || 0) / totalQuestions;
    const a2reading = batch.every((i: any) => i.level === 'A2' && i.part === 'reading');
    if (a2reading && (four < 0.25 || four > 0.55))
      warn(`four-option share is ${(four * 100).toFixed(0)}% (A2 target roughly 40%)`);
    if (a2reading && personaPrompts < batch.length)
      warn(
        `${personaPrompts} persona-scenario prompts for ${batch.length} items (A2 asks at least one per text)`,
      );
    if (a2reading && purposeQuestions < Math.floor(batch.length / 3))
      warn(
        `${purposeQuestions} purpose questions for ${batch.length} items (A2 asks one per two or three texts)`,
      );
  }

  return { failures, warnings, revisions, totalQuestions, keyCounts, optionCounts };
}
