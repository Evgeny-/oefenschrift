import React from 'react';
import { mediaUrl } from '../../domain/base';
import { ICONS } from './lucide-icons';

const wordListPins = new Set([
  'a1',
  'a2',
  'b1',
  'b2',
  'regular-verbs',
  'irregular-verbs',
  'nouns',
  'adjectives',
  'adverbs',
  'small-words',
  'prepositions',
  'conjunctions',
  'pronouns',
  'question-words',
  'numbers',
  'time',
  'greetings',
  'housing',
  'work',
  'health',
  'municipality',
  'shopping',
  'transport',
  'school',
  'family',
  'food',
  'free-time',
]);

export function WordIcon({ name, size = 20 }: { name: string; size?: number }) {
  const pin = wordListPins.has(name)
    ? `word-list-icons/${name}.webp`
    : name === 'top'
      ? 'card-icons/top.webp'
      : undefined;
  if (pin) {
    return (
      <img
        className="word-list-pin"
        src={mediaUrl(`images/${pin}?v=2`)}
        alt=""
        width={size}
        height={size}
        draggable={false}
      />
    );
  }

  const nodes = ICONS[name];
  return nodes ? (
    <svg
      className="word-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {nodes.map(([tag, attributes], i) => React.createElement(tag, { key: i, ...attributes }))}
    </svg>
  ) : null;
}
