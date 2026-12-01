import { CheckCircle2, XCircle, Info } from 'lucide-react';
import type { ValidationResult } from '@/lib/types';

export function ResultCard({ result }: { result: ValidationResult | null }) {
  if (!result) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" />
        <span>Select a room, enter a start and end time, then press Check Availability.</span>
      </div>
    );
  }

  if (result.decision === 'available') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
        <div>
          <p className="font-semibold text-green-800">Available</p>
          <p className="text-sm text-green-700">
            This time slot is open and meets all requirements. You may proceed with a booking request.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-3">
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          <p className="font-semibold text-red-800">Unavailable</p>
          <p className="text-sm text-red-700">This time slot cannot be booked for the following reasons:</p>
        </div>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-9 text-sm text-red-700">
        {result.reasons.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
