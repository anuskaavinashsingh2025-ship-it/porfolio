import { hunt } from '../content';
import { find, useVisit } from '../lib/visit';

/** One hidden letter of the treasure hunt. Faint until you go near it, ringed once found. */
export default function Clue({ room, tabIndex }: { room: string; tabIndex?: number }) {
  const found = useVisit().letters.includes(room);
  const { letter } = hunt.rooms.find((r) => r.id === room)!;
  return (
    <button
      type="button"
      className={`clue clue--${room}`}
      data-found={found ? '' : undefined}
      tabIndex={tabIndex}
      aria-label={found ? `${letter}, ${hunt.found}` : hunt.hidden}
      onClick={(e) => {
        e.stopPropagation(); // the portrait and cards under it have their own clicks
        find(room);
      }}
    >
      {letter}
    </button>
  );
}
