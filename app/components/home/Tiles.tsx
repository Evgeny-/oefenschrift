import React from 'react';
import { TILE_WORDS } from './tile-words';

// Flat drawings for the start page tiles (1 December 2026, the «Тренажёр» redesign): each
// shows what the part is about — a letter in its envelope, headphones, a sheet with a pencil,
// two speech bubbles, canal houses with the flag, a word card, word chips and four theme
// squares (home, work, health, shopping), and for the word pages a list with its bookmark
// (my list) and a card with a turn-back arrow (mistakes). They are built from the tile colour (--c), a shade
// and a tint of it, white and ink, so a tile can change colour without redrawing. Words are
// outlined letters, not text, so nothing in a drawing can be selected. Decorative: the card's
// text names the part.
const INK = '#15161a',
  LINE = '#d6d8de';
// A word centred on x with its baseline on y, at the given font size.
function Word({
  text,
  x,
  y,
  size,
  fill,
}: {
  text: string;
  x: number;
  y: number;
  size: number;
  fill: string;
}) {
  const word = TILE_WORDS[text],
    scale = size / 100;
  return (
    <path
      d={word.d}
      fill={fill}
      transform={`translate(${(x - (word.width * scale) / 2).toFixed(1)} ${y}) scale(${scale})`}
    />
  );
}
const drawings: Record<string, React.ReactNode> = {
  reading: (
    <>
      <rect x="18" y="86" width="170" height="108" rx="14" fill="var(--sh)" />
      <g transform="rotate(-7 104 96)">
        <rect x="44" y="24" width="122" height="142" rx="10" fill="#fff" />
        <rect x="60" y="44" width="54" height="9" rx="4.5" fill={INK} />
        <rect x="60" y="66" width="90" height="7" rx="3.5" fill={LINE} />
        <rect x="55" y="78" width="88" height="17" rx="4" fill="var(--li)" />
        <rect x="60" y="83" width="76" height="7" rx="3.5" fill={INK} />
        <rect x="60" y="102" width="86" height="7" rx="3.5" fill={LINE} />
        <rect x="60" y="118" width="66" height="7" rx="3.5" fill={LINE} />
      </g>
      <path
        d="M18 112 L103 158 L188 112 V182 a12 12 0 0 1 -12 12 H30 a12 12 0 0 1 -12 -12 Z"
        fill="var(--li)"
      />
    </>
  ),
  listening: (
    <>
      <path
        d="M38 134 A62 62 0 0 1 162 134"
        fill="none"
        stroke="#fff"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <rect x="18" y="112" width="44" height="72" rx="20" fill={INK} />
      <rect x="138" y="112" width="44" height="72" rx="20" fill={INK} />
      <rect x="54" y="122" width="14" height="52" rx="7" fill="var(--li)" />
      <rect x="132" y="122" width="14" height="52" rx="7" fill="var(--li)" />
      <rect x="80" y="136" width="10" height="26" rx="5" fill="#fff" />
      <rect x="95" y="120" width="10" height="58" rx="5" fill="#fff" />
      <rect x="110" y="130" width="10" height="38" rx="5" fill="#fff" />
    </>
  ),
  writing: (
    <>
      <g transform="rotate(-5 90 120)">
        <rect x="26" y="44" width="124" height="160" rx="10" fill="#fff" />
        <rect x="44" y="64" width="58" height="9" rx="4.5" fill={INK} />
        {[104, 128, 152, 176].map((y) => (
          <rect key={y} x="44" y={y} width="90" height="3" rx="1.5" fill={LINE} />
        ))}
        <path
          d="M46 96 c8 -8 14 6 22 0 s14 -8 22 0 s12 6 22 0 M46 120 c8 -8 14 6 22 0 s14 -8 22 0"
          fill="none"
          stroke="var(--sh)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(38 150 110)">
        <rect x="138" y="20" width="26" height="124" rx="5" fill={INK} />
        <rect x="138" y="20" width="26" height="18" rx="5" fill="var(--li)" />
        <rect x="138" y="36" width="26" height="9" fill="#c9ccd3" />
        <rect x="148" y="50" width="4" height="88" rx="2" fill="#3b3d45" />
        <path d="M138 144 L151 174 L164 144 Z" fill="#f0d6b0" />
        <path d="M146.6 164 L151 174 L155.4 164 Z" fill={INK} />
      </g>
    </>
  ),
  speaking: (
    <>
      <rect x="14" y="26" width="150" height="78" rx="39" fill="#fff" />
      <path d="M46 96 L36 134 L82 100 Z" fill="#fff" />
      <Word text="Hallo!" x={89} y={78} size={34} fill={INK} />
      <rect x="82" y="120" width="110" height="64" rx="32" fill={INK} />
      <path d="M158 176 L176 202 L138 180 Z" fill={INK} />
      <Word text="Hoi!" x={133} y={162} size={28} fill="#fff" />
    </>
  ),
  knm: (
    <>
      <path d="M18 204 V96 h6 v-12 h8 v-12 h24 v12 h8 v12 h6 V204 Z" fill="#fff" />
      <path d="M74 204 V76 c0 -14 12 -16 12 -30 h28 c0 14 12 16 12 30 V204 Z" fill="var(--li)" />
      <path d="M130 204 V92 l26 -32 l26 32 V204 Z" fill="#fff" />
      <g fill={INK}>
        {[
          [28, 104],
          [50, 104],
          [28, 132],
          [50, 132],
          [28, 160],
          [50, 160],
          [88, 86],
          [106, 86],
          [88, 114],
          [106, 114],
          [88, 142],
          [106, 142],
          [140, 104],
          [162, 104],
          [140, 132],
          [162, 132],
          [140, 160],
          [162, 160],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="12" height="16" rx="3" />
        ))}
      </g>
      <rect x="93" y="170" width="20" height="34" rx="10" fill="var(--sh)" />
      <path d="M156 60 V30" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <rect x="157" y="30" width="28" height="6" fill="#d62839" />
      <rect x="157" y="36" width="28" height="6" fill="#fff" />
      <rect x="157" y="42" width="28" height="6" fill="#1f3f9c" />
    </>
  ),
  practice: (
    <>
      <rect
        x="24"
        y="62"
        width="124"
        height="88"
        rx="12"
        transform="rotate(-12 86 106)"
        fill="var(--sh)"
      />
      <g transform="rotate(6 120 100)">
        <rect x="56" y="54" width="132" height="94" rx="12" fill="#fff" />
        <Word text="de" x={122} y={86} size={15} fill="#6c6f78" />
        <Word text="fiets" x={122} y={120} size={32} fill={INK} />
      </g>
    </>
  ),
  top: (
    <>
      <rect x="28" y="28" width="86" height="42" rx="21" fill="#fff" />
      <Word text="huis" x={71} y={56} size={21} fill={INK} />
      <rect x="52" y="80" width="118" height="42" rx="21" fill={INK} />
      <Word text="werken" x={111} y={108} size={21} fill="#fff" />
      <rect x="20" y="132" width="80" height="42" rx="21" fill="#fff" />
      <Word text="eten" x={60} y={160} size={21} fill={INK} />
      <rect x="108" y="132" width="76" height="42" rx="21" fill="var(--sh)" />
      <Word text="gaan" x={146} y={160} size={21} fill="#fff" />
    </>
  ),
  themes: (
    <>
      <rect x="22" y="22" width="76" height="76" rx="16" fill="#fff" />
      <path d="M40 62 L60 44 L80 62 V80 a3 3 0 0 1 -3 3 H43 a3 3 0 0 1 -3 -3 Z" fill={INK} />
      <rect x="55" y="66" width="10" height="17" rx="2" fill="#fff" />
      <rect x="106" y="22" width="76" height="76" rx="16" fill="#fff" />
      <path
        d="M135 51 V46 a4 4 0 0 1 4 -4 h10 a4 4 0 0 1 4 4 v5"
        fill="none"
        stroke={INK}
        strokeWidth="5"
      />
      <rect x="121" y="50" width="46" height="31" rx="6" fill={INK} />
      <rect x="121" y="62" width="46" height="4" fill="#fff" />
      <rect x="22" y="106" width="76" height="76" rx="16" fill="var(--sh)" />
      <rect x="52" y="124" width="16" height="40" rx="4" fill="#fff" />
      <rect x="40" y="136" width="40" height="16" rx="4" fill="#fff" />
      <rect x="106" y="106" width="76" height="76" rx="16" fill="#fff" />
      <path d="M127 134 h34 l-3 28 a4 4 0 0 1 -4 3.5 h-20 a4 4 0 0 1 -4 -3.5 Z" fill={INK} />
      <path
        d="M136 138 v-7 a8 8 0 0 1 16 0 v7"
        fill="none"
        stroke={INK}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </>
  ),
  class: (
    <>
      <path
        d="M72 140 L52 200 M128 140 L148 200"
        stroke={INK}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <rect x="26" y="30" width="148" height="106" rx="10" fill="#fff" />
      <Word text="abc" x={100} y={96} size={46} fill={INK} />
      <path
        d="M58 114 c10 -6 20 6 30 0 s20 -6 30 0 s16 6 24 0"
        fill="none"
        stroke="var(--sh)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect x="18" y="134" width="164" height="12" rx="6" fill={INK} />
    </>
  ),
  mine: (
    <g transform="rotate(-6 100 112)">
      <rect x="36" y="34" width="128" height="160" rx="14" fill="#fff" />
      <path d="M118 34 V96 L132 84 L146 96 V34 Z" fill="var(--sh)" />
      <rect x="54" y="66" width="48" height="10" rx="5" fill={INK} />
      <rect x="54" y="112" width="92" height="7" rx="3.5" fill={LINE} />
      <rect x="54" y="130" width="74" height="7" rx="3.5" fill={LINE} />
      <rect x="54" y="148" width="84" height="7" rx="3.5" fill={LINE} />
    </g>
  ),
  again: (
    <>
      <rect
        x="22"
        y="48"
        width="124"
        height="90"
        rx="12"
        transform="rotate(-10 84 93)"
        fill="var(--sh)"
        fillOpacity="0.35"
      />
      <g transform="rotate(5 120 110)">
        <rect x="50" y="60" width="140" height="100" rx="14" fill="#fff" />
        <g
          transform="translate(76 64) scale(4)"
          fill="none"
          stroke="var(--sh)"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </g>
      </g>
    </>
  ),
};
// The coloured square with its drawing, cut off at the tile's edge like a sticker in a frame.
export function Tile({ kind, className = '' }: { kind: string; className?: string }) {
  return (
    <span className={`subject-tile subject-tile--${kind} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 200 200" focusable="false">
        {drawings[kind] || drawings.reading}
      </svg>
    </span>
  );
}
// A ring for sets finished of a part at this level: the track in the tile colour's tint.
export function SetRing({ done, total }: { done: number; total: number }) {
  const length = 2 * Math.PI * 18,
    share = total ? Math.max(done / total, done ? 0.04 : 0) : 0;
  return (
    <svg className="set-ring" viewBox="0 0 46 46" aria-hidden="true" focusable="false">
      <circle className="set-ring-track" cx="23" cy="23" r="18" />
      {done > 0 && (
        <circle
          className="set-ring-done"
          cx="23"
          cy="23"
          r="18"
          strokeDasharray={`${(length * share).toFixed(1)} ${length.toFixed(1)}`}
          transform="rotate(-90 23 23)"
        />
      )}
      <text x="23" y="27" textAnchor="middle">
        {done}/{total}
      </text>
    </svg>
  );
}
