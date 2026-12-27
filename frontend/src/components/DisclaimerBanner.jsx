import { Info } from 'lucide-react';
import { LEGAL_DISCLAIMER } from '../utils/constants';

export default function DisclaimerBanner({ text = LEGAL_DISCLAIMER, compact = false }) {
  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 text-amber-950 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-sm'
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}
