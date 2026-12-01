import { useMemo, useState } from 'react';
import { Building2, CalendarClock, ShieldCheck } from 'lucide-react';
import { rooms } from '@/lib/roomData';
import { checkAvailability } from '@/lib/availability';
import { getMockMode, adapterForMode } from '@/lib/mockAdapter';
import { endLabelToMinutes, labelToMinutes, minutesToLabel } from '@/lib/time';
import type { ValidationResult } from '@/lib/types';
import { RoomSelector, RoomSchedule } from '@/components/RoomSelector';
import { TimePicker } from '@/components/TimePicker';
import { ResultCard } from '@/components/ResultCard';
import { ExplainPanel } from '@/components/ExplainPanel';
import { Timeline } from '@/components/Timeline';

// Fictional "current time" — fixed for the prototype so checks are reproducible.
const CURRENT_MINUTES = 690; // 11:30

// Demo-only: the ?mockMode URL parameter (ok/slow/error/invalid) is read once, here,
// and the chosen adapter is passed down to ExplainPanel.
const explainAdapter = adapterForMode(getMockMode(new URLSearchParams(window.location.search)));

function App() {
  const [selectedId, setSelectedId] = useState(rooms[0].id);
  const [startLabel, setStartLabel] = useState('12:00');
  const [endLabel, setEndLabel] = useState('13:00');
  const [result, setResult] = useState<ValidationResult | null>(null);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedId) ?? rooms[0],
    [selectedId]
  );

  const handleCheck = () => {
    const start = labelToMinutes(startLabel);
    const end = endLabelToMinutes(endLabel);
    const res = checkAvailability(selectedRoom, { start, end }, CURRENT_MINUTES);
    setResult(res);
  };

  const handleRoomSelect = (id: string) => {
    setSelectedId(id);
    setResult(null);
  };

  const candidateStart = result ? labelToMinutes(startLabel) : null;
  const candidateEnd = result ? endLabelToMinutes(endLabel) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-gray-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                Smart Campus Room Checker
              </h1>
              <p className="text-xs text-gray-500">Prototype · fictional data · no login required</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 text-sm text-gray-500 sm:flex">
            <CalendarClock className="h-4 w-4" />
            <span className="font-medium text-gray-700">{minutesToLabel(CURRENT_MINUTES)}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* Step 1: Room */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">1</span>
            <h2 className="font-semibold text-gray-900">Choose a room</h2>
          </div>
          <RoomSelector rooms={rooms} selectedId={selectedId} onSelect={handleRoomSelect} />
        </section>

        {/* Step 2: Time + Schedule */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">2</span>
              <h2 className="font-semibold text-gray-900">Pick a time slot</h2>
            </div>
            <TimePicker
              start={startLabel}
              end={endLabel}
              currentLabel={minutesToLabel(CURRENT_MINUTES)}
              onStartChange={(v) => { setStartLabel(v); setResult(null); }}
              onEndChange={(v) => { setEndLabel(v); setResult(null); }}
              onCheck={handleCheck}
            />
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="font-semibold text-gray-900">{selectedRoom.name} — today's schedule</h2>
            </div>
            <Timeline room={selectedRoom} candidateStart={candidateStart} candidateEnd={candidateEnd} />
            <div className="mt-4 border-t border-gray-100 pt-4">
              <RoomSchedule room={selectedRoom} />
            </div>
          </section>
        </div>

        {/* Step 3: Result */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">3</span>
            <h2 className="font-semibold text-gray-900">Availability result</h2>
          </div>
          <ResultCard result={result} />
          {result && (
            <ExplainPanel
              result={result}
              roomLabel={selectedRoom.name}
              startMinutes={labelToMinutes(startLabel)}
              endMinutes={endLabelToMinutes(endLabel)}
              adapter={explainAdapter}
            />
          )}
        </section>

        {/* Footer note */}
        <footer className="flex items-start gap-2 rounded-xl bg-blue-50/60 p-4 text-sm text-blue-800">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            This is a read-only prototype. Checking availability does not save or confirm a booking.
            All room and booking data shown is fictional.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;