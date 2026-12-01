import { useEffect, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { deriveReasonCode, explainAvailability } from '@/lib/explain';
import type { ExplainAdapter, ExplainResult } from '@/lib/explain';
import type { ValidationResult } from '@/lib/types';

interface ExplainPanelProps {
  result: ValidationResult | null;
  roomLabel: string;
  startMinutes: number;
  endMinutes: number;
  adapter: ExplainAdapter;
}

export function ExplainPanel({ result, roomLabel, startMinutes, endMinutes, adapter }: ExplainPanelProps) {
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<ExplainResult | null>(null);

  useEffect(() => {
    setAnswer(null);
    setLoading(false);
  }, [roomLabel, startMinutes, endMinutes]);

  if (!result) return null;

  const handleExplain = async () => {
    setLoading(true);
    const input = {
      roomLabel,
      startMinutes,
      endMinutes,
      isAvailable: result.decision === 'available',
      reasonCode: deriveReasonCode(result),
    };
    const res = await explainAvailability(input, adapter);
    setAnswer(res);
    setLoading(false);
  };

  return (
    <div className="mt-4 space-y-3">
      <button
        type="button"
        onClick={handleExplain}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {loading ? 'Explaining…' : 'Explain availability (mock)'}
      </button>

      {answer && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            {answer.source === 'generated'
              ? 'Generated explanation (mock), not a booking confirmation'
              : 'Fallback explanation (deterministic), not a booking confirmation'}
          </p>
          <p className="mt-2 text-sm text-amber-900">{answer.explanation}</p>
          <p className="mt-2 text-xs text-amber-600">
            Source: {answer.source === 'generated' ? 'mock adapter (generated)' : 'deterministic fallback'}
          </p>
        </div>
      )}
    </div>
  );
}