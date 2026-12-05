import { mediaUrl } from '../../domain/base';

const tileKinds = new Set([
  'reading',
  'listening',
  'writing',
  'speaking',
  'knm',
  'practice',
  'top',
  'themes',
  'class',
  'mine',
  'again',
]);

export function Tile({ kind, className = '' }: { kind: string; className?: string }) {
  const artwork = tileKinds.has(kind) ? kind : 'reading';
  return (
    <span
      className={`subject-tile subject-tile--${artwork} ${className}`.trim()}
      aria-hidden="true"
    >
      <img
        src={mediaUrl(`images/card-icons/${artwork}.webp?v=2`)}
        alt=""
        width="256"
        height="256"
        draggable={false}
      />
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
