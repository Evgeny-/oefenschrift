# Review of batch 124

## Meaning-first pass (blind packet)

Reviewer context: fresh, Phase 1. Seen before writing this section: `docs/briefs/review.md`, `content/reviews/rubric.md`, blueprint §4.5 and §5, the layout of review 100 as a model, and the blind packet `content/batches/124-meaning-packet.json`. No options, key, explanation, notes, earlier review or catalogue entry was opened. It is a KNM `feit` item, so there are no dialogue turns. The factual claim is not yet checked against a current official page (Phase 2).

### A2:knm:batch110-vrouw-directeur:1 (Gelijke kansen op een baan)

- tone: ordinary
- coherence_rating: 4
- situation_summary: Priya applies for a job as director. The company says a director must be a man. The picture shows a woman in her forties and a man in a white shirt facing each other at a desk in an office, with a closed folder: an ordinary job-interview setting. The question asks what the law calls this refusal.
- communicative_purpose: A newcomer who applies for work needs to recognise a rule that is not allowed: refusing a woman a job because she is a woman. The card then states the general rule, equal chances for women and men.
- contrivance_check: The premise needs no invented event. A company stating a sex requirement for a job is a plausible, recognisable case. The persona is introduced first and the question follows, as blueprint §5 asks. The picture matches the setting and does not show the answer (no text, a closed folder).
- unsupported_assumptions: (1) The prompt does not say Priya is a woman. The name carries it, and the sentence "een directeur moet een man zijn" only makes sense as a barrier if she is not a man; a learner who does not know that Priya is a female name may miss this. The card then says "een vrouw", which supports it after answering. Acceptable, but a small risk. (2) The picture shows a woman and a man but does not say which of them is Priya; it is an illustration of the setting, not a claim. (3) The title "Gelijke kansen op een baan" is visible before answering and names the principle; it does not name the term the question asks for, but options must be checked so that the title does not point at one of them. (4) The card opens with a question sentence ("Krijgt een vrouw de baan niet, alleen omdat zij een vrouw is?") that restates the case and then gives the answer. This is allowed because the card is shown after answering. (5) "Volgens de wet" is a time-sensitive legal claim: Phase 2 must check it against a current official page.
- picture/prompt fit: good. The interview-like scene fits an application; nothing in it gives away the key.

## Independent key (before reading the notes)

Reading the full source cold: the question asks what the company's rule "een directeur moet een man zijn" is according to the law. A "Een gewone keuze van het bedrijf" is false (the law does not allow this choice). C "Een regel van de wet" is false (the law forbids the rule, it does not contain it). B "Een soort discriminatie" is the one that matches the card sentence "Dat is discriminatie en dat mag niet". My independent key: **B**.

## Full-source check

| id | verdict | level | reason |
| --- | --- | --- | --- |
| A2:knm:batch110-vrouw-directeur:1 | pass (no content edit; source date refreshed) | comparable | Stored key B matches my independent key B; card quote is verbatim; all three options are false or true as stated; page verified today |

- Stored `answer` B = "Een soort discriminatie". Evidence "Dat is discriminatie en dat mag niet" appears verbatim in `text`. Every sentence of the explanation agrees with the card and with the source page. The explanation does not claim more than the page: the page allows narrow statutory exceptions, but the prompt names a plain sex requirement ("een directeur moet een man zijn"), which the page gives as its own example of forbidden direct onderscheid.
- Distractors: A "Een gewone keuze van het bedrijf" is false (employers may not choose this). C "Een regel van de wet" is false (the law forbids the requirement; no law says it). Neither is defensible. The options are parallel and of similar length. The key is not the longest. No prompt word recurs only in the key ("discriminatie" is not in the prompt). The hedge "Een soort" is slightly odd Dutch but accurate (direct onderscheid is a form of discrimination) and is not a polarity cue, so it is kept; changing it would invalidate recorded option audio for no real defect.
- Title "Gelijke kansen op een baan" does not name any option. Alt text describes the picture without revealing the key.
- Card: 29 words (limit 30). Prompt: 18 words (limit 20).
- Notes claim checked field by field with a script against `content/batches/110-original.json` (same id): the only differing field is `questions[0].answer` (C in 110, B in 124). Confirmed. No other field differs, so picture and question audio stay valid.
- Cause of the original error: the 110 key C contradicted its own card, evidence and explanation. This revision fixes it to B.

## Source verification (2026-12-12)

- URL opened (HTTP 200): https://www.rijksoverheid.nl/themas/werk/gelijke-behandeling-op-het-werk/regels-gelijke-behandeling-op-het-werk
- Quote (section Direct onderscheid werknemers): "wanneer een vrouw hoort dat zij geen directeur wordt, omdat zij vrouw is. Direct onderscheid mag niet, behalve als de wet een uitzondering maakt." The page also says employers may make no direct or indirect distinction on the discrimination grounds in the law. The claim holds today.

## Edits made (proposed file)

- `sourceReviewedAt`: 2026-11-22 to 2026-12-12 (page verified).
- `sourceNote`: "(opened 2026-11-22)" to "(opened 2026-12-12)".
- No change to prompt, options, text, imageBrief, imageAlt or answer: there is no defect in them, and recorded audio and the picture stay valid.

## Diversity, media, limitations

- Single-item revision of an integrated item; no diversity change. No media regeneration: text, prompt, options and imageBrief are byte-identical to batch 110.
- Tone: ordinary (1 of 1). Program-level share is the coordinator's check.
- Limitations: AI editorial review only, not validated difficulty or exam equivalence. Eindterm 7.2.1 and theme 7 were not re-mapped against the official list in this pass (unchanged from 110).
- Meaning pass repeated on the final source: unchanged. The packet rebuilt from the proposed bytes has packet_sha256 92d765794f0b45ebcc96c1f4d87594b168832b2f42ccfde3ba78eef07e380bd6.
