import { Scale } from 'lucide-react';

export default function BrandLogo({ light = false, size = 'md' }) {
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`${boxSize} flex items-center justify-center rounded-lg border ${
          light
            ? 'border-brass-500/40 bg-navy-700 text-brass-400'
            : 'border-navy-700 bg-navy-800 text-brass-400'
        }`}
      >
        <Scale className={iconSize} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>
          LegalEase <span className={light ? 'text-brass-400' : 'text-brass-600'}>AI</span>
        </span>
        <span
          className={`text-[10px] font-semibold tracking-wider uppercase ${
            light ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Indian Legal Intelligence
        </span>
      </div>
    </div>
  );
}
