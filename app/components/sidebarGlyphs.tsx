import type { ReactNode } from 'react';

const PAPER = '#f3f8ff';
const CORAL = '#ed806f';
const AMBER = '#f4b64d';
const RASPBERRY = '#e9667f';
const LETTER_A = 'M2.8 18.2 6.9 5.8 11 18.2M4.25 14h5.3';
const LETTER_SMALL_A =
  'M21.15 18.2V10M21.15 14.1c0 2.25-1.55 4.1-3.45 4.1s-3.45-1.85-3.45-4.1 1.55-4.1 3.45-4.1 3.45 1.85 3.45 4.1Z';
const HEADBAND = 'M4.6 14v-2.1a7.4 7.4 0 0 1 14.8 0V14';

// Filled shapes for the 16px sidebar slot. The groups share the navigation's existing motion.
export const sidebarGlyphs: Record<string, ReactNode> = {
  reading: (
    <>
      <g className="book-left">
        <path d="M12 6C9 4.2 5.8 4 2.5 5.4v13.2c3.3-1.4 6.5-1.2 9.5.6Z" fill="#4a73d9" />
        <path
          d="M10.7 7.3C8.5 6.1 6.2 6 4.1 6.8v9.7c2.1-.7 4.4-.6 6.6.6Z"
          fill={PAPER}
          stroke="none"
        />
      </g>
      <g className="book-right">
        <path d="M12 6c3-1.8 6.2-2 9.5-.6v13.2c-3.3-1.4-6.5-1.2-9.5.6Z" fill="#4a73d9" />
        <path
          d="M13.3 7.3c2.2-1.2 4.5-1.3 6.6-.5v9.7c-2.1-.7-4.4-.6-6.6.6Z"
          fill={PAPER}
          stroke="none"
        />
      </g>
    </>
  ),
  listening: (
    <g className="phones-bop">
      <path d={HEADBAND} strokeWidth="4" />
      <path d={HEADBAND} stroke={CORAL} strokeWidth="2.35" />
      <rect
        className="cup cup-left"
        x="2.7"
        y="12.1"
        width="5.1"
        height="7.5"
        rx="2.25"
        fill={CORAL}
      />
      <rect
        className="cup cup-right"
        x="16.2"
        y="12.1"
        width="5.1"
        height="7.5"
        rx="2.25"
        fill={CORAL}
      />
    </g>
  ),
  writing: (
    <g className="pen">
      <path d="m3.2 20.8 2-7L15.7 3.3a3.54 3.54 0 0 1 5 5L10.2 18.8Z" fill="#36a975" />
      <path d="m3.2 20.8 2-7 5 5Z" fill={PAPER} />
    </g>
  ),
  speaking: (
    <>
      <rect x="8" y="2.5" width="8" height="12.3" rx="4" fill="#df75a7" />
      <path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3.6m-3.5 0h7" />
      <path d="M10.6 7.5h2.8" stroke={PAPER} strokeWidth="1.5" />
      <path className="wave wave-left" d="M3.6 8.8a5 5 0 0 0 0 5.4" />
      <path className="wave wave-right" d="M20.4 8.8a5 5 0 0 1 0 5.4" />
    </>
  ),
  knm: (
    <>
      <path d="M9.7 12.6h4.6l2.2 8.7h-9Z" fill="#9d86de" />
      <g className="sails">
        <path d="m4.2 3.6 2-2 5.8 6 5.8-6 2 2-6 6 6 6-2 2-5.8-6-5.8 6-2-2 6-6Z" fill={PAPER} />
        <circle cx="12" cy="9.6" r="1.9" fill="#9d86de" />
      </g>
    </>
  ),
  words: (
    <>
      <g className="letter letter-big">
        <path d={LETTER_A} strokeWidth="3.7" />
        <path d={LETTER_A} stroke={RASPBERRY} strokeWidth="2.3" />
      </g>
      <g className="letter letter-small">
        <path d={LETTER_SMALL_A} strokeWidth="3.7" />
        <path d={LETTER_SMALL_A} stroke={RASPBERRY} strokeWidth="2.3" />
      </g>
    </>
  ),
  'word-practice': (
    <>
      <g className="card-back">
        <rect
          x="2.5"
          y="4.1"
          width="16.8"
          height="12"
          rx="2.3"
          transform="rotate(-8 11 10)"
          fill="#39b9b0"
        />
      </g>
      <g className="card-front">
        <rect x="6" y="8.2" width="15.5" height="11.9" rx="2.3" fill="#83e0d7" />
        <path className="tick" d="m10.5 14 2.2 2.2 4.7-4.7" />
      </g>
    </>
  ),
  progress: (
    <>
      <rect className="bar" x="3.3" y="14" width="5.1" height="5.5" rx=".7" fill={CORAL} />
      <rect className="bar" x="9.45" y="9.8" width="5.1" height="9.7" rx=".7" fill={AMBER} />
      <rect className="bar" x="15.6" y="5.6" width="5.1" height="13.9" rx=".7" fill="#6a91e0" />
      <path d="M2.6 19.5h18.8" />
    </>
  ),
};
