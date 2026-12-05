import SegmentLinks from './SegmentLinks';
import { LEVELS, type Level } from '../types';
import { mediaUrl } from '../domain/base';
const visibleLevels: Level[] = LEVELS.filter((level) => level !== 'B2');
const artworkForLevel = { A1: 'a1-amber', A2: 'a2-coral', B1: 'b1-teal', B2: 'b2' };
// Levels without reviewed material stay visible as a placeholder link that does not navigate.
export default function LevelNavigation({
  label,
  value,
  hrefFor,
  onChange,
  available = visibleLevels,
  soon = 'Binnenkort',
}) {
  return (
    <SegmentLinks
      id="level-control"
      label={label}
      value={value}
      onChange={onChange}
      options={visibleLevels.map((level) => {
        const label = (
          <img
            className="level-icon"
            src={mediaUrl(`images/settings-icons/levels/${artworkForLevel[level]}.webp`)}
            width="18"
            height="13"
            alt={level}
            draggable={false}
          />
        );
        return available.includes(level) || level === value
          ? { value: level, label, href: hrefFor(level) }
          : { value: level, label, note: soon };
      })}
    />
  );
}
