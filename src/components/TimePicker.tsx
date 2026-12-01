import { Clock, ArrowRight } from 'lucide-react';

interface TimePickerProps {
  start: string;
  end: string;
  currentLabel: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onCheck: () => void;
}

export function TimePicker({
  start,
  end,
  currentLabel,
  onStartChange,
  onEndChange,
  onCheck,
}: TimePickerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Clock className="h-4 w-4" />
        Current campus time: <span className="font-semibold text-gray-700">{currentLabel}</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Start time</span>
          <input
            type="time"
            value={start}
            onChange={(e) => onStartChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">End time</span>
          <input
            type="time"
            value={end}
            onChange={(e) => onEndChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {end === '00:00' && (
            <span className="mt-1 block text-xs text-gray-400">00:00 means end of day (24:00)</span>
          )}
        </label>
      </div>
      <button
        onClick={onCheck}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
      >
        Check Availability <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
