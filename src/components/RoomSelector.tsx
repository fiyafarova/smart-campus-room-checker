import { DoorClosed, Users, MapPin } from 'lucide-react';
import type { Room } from '@/lib/types';
import { minutesToLabel } from '@/lib/time';

interface RoomSelectorProps {
  rooms: Room[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function RoomSelector({ rooms, selectedId, onSelect }: RoomSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rooms.map((room) => {
        const active = room.id === selectedId;
        return (
          <button
            key={room.id}
            onClick={() => onSelect(room.id)}
            className={`text-left rounded-xl border p-4 transition-all duration-200 ${
              active
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <DoorClosed
                  className={`h-5 w-5 ${active ? 'text-blue-600' : 'text-gray-400'}`}
                />
                <span className={`font-semibold ${active ? 'text-blue-700' : 'text-gray-800'}`}>
                  {room.name}
                </span>
              </div>
              {room.blocked && (
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                  Blocked
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {room.building}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {room.capacity} seats
              </span>
              <span>{room.bookings.length} bookings today</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function RoomSchedule({ room }: { room: Room }) {
  if (room.bookings.length === 0) {
    return (
      <p className="text-sm text-gray-500">No existing bookings for this room today.</p>
    );
  }
  return (
    <ul className="space-y-1.5">
      {room.bookings.map((b) => (
        <li
          key={b.id}
          className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
        >
          <span className="font-medium text-gray-700">{b.title}</span>
          <span className="text-gray-500">
            {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
          </span>
        </li>
      ))}
    </ul>
  );
}
