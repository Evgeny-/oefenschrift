// A reviewer's proposal may reword or reorder the options of a closed question. The key is a
// letter, so it must move with its option. Report 7 (8 December 2026) was batch 110 keeping key C
// after the keyed answer had moved to B.
export function keyDrift(original: any[], proposed: any[]) {
  const failures: string[] = [],
    warnings: string[] = [];
  const before = new Map(original.map((item) => [item?.id, item]));
  for (const item of proposed) {
    for (const question of item?.questions || []) {
      const old = before.get(item.id)?.questions?.find((entry: any) => entry.id === question.id);
      if (!old?.options || !question.options || old.answer !== question.answer) continue;
      const key = question.answer,
        keyed = question.options[key];
      if (old.options[key] === keyed) continue;
      const others = Object.keys(question.options).filter((letter) => letter !== key);
      const moved = others.find((letter) => question.options[letter] === old.options[key]);
      const tag = `${item.id} ${question.id}`;
      if (moved)
        failures.push(`${tag}: the keyed option moved from ${key} to ${moved}, the key did not`);
      else if (others.some((letter) => question.options[letter] !== old.options[letter]))
        warnings.push(
          `${tag}: the keyed option and another option were rewritten and the key is still ${key} ` +
            `("${old.options[key]}" → "${keyed}"); confirm ${key} is the right answer`,
        );
    }
  }
  return { failures, warnings };
}
