import type { Room } from '@/lib/types';
import { minutesToLabel } from '@/lib/time';

interface TimelineProps {
  room: Room;
  candidateStart: number | null;
  candidateEnd: number | null;
}

const DAY_START = 7 * 60; // 07:00 visible window start
const DAY_END = 22 * 60;  // 22:00 visible window end

export function Timeline({ room, candidateStart, candidateEnd }: TimelineProps) {
  const span = DAY_END - DAY_START || 1;

  const pct = (min: number) => ((Math.max(DAY_START, Math.min(DAY_END, min)) - DAY_START) / span) * 100;

  return (
    <div className="space-y-3">
      <div className="relative h-10 rounded-lg bg-gray-100">
        {/* existing bookings */}
        {room.bookings.map((b) => {
          const left = pct(b.start);
          const width = Math.max(0, pct(b.end) - pct(b.start));
          if (width <= 0) return null;
          return (
            <div
              key={b.id}
              className="absolute top-1 bottom-1 rounded bg-amber-300/80 px-1 text-[10px] leading-8 text-amber-900 truncate"
              style={{ left: `${left}%`, width: `${width}%` }}
              title={`${b.title}: ${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`}
            >
              {b.title}
            </div>
          );
        })}

        {/* candidate interval */}
        {candidateStart !== null && candidateEnd !== null && candidateStart < candidateEnd && (
          <div
            className="absolute top-0 bottom-0 border-2 border-dashed border-blue-500 bg-blue-200/40"
            style={{ left: `${pct(candidateStart)}%`, width: `${Math.max(0, pct(candidateEnd) - pct(candidateStart))}%` }}
          />
        )}

        {/* blocked overlay */}
        {room.blocked && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-red-900/60 text-xs font-semibold text-white">
            Room blocked
          </div>
        )}
      </div>

      <div className="flex justify-between text-xs text-gray-400">
        <span>{minutesToLabel(DAY_START)}</span>
        <span>{minutesToLabel(Math.round((DAY_START + DAY_END) / 2))}</span>
        <span>{minutesToLabel(DAY_END)}</span>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-300" /> Existing booking
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-dashed border-blue-500 bg-blue-200/40" /> Your requested slot
        </span>
      </div>
    </div>
  );
}
