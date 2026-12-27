const STATUS_STYLES = {
  processed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  processing: 'bg-brass-50 text-brass-700 border-brass-200',
  uploaded: 'bg-slate-100 text-slate-700 border-slate-200',
  failed: 'bg-rose-50 text-rose-700 border-rose-200',
  Informational: 'bg-slate-100 text-slate-700 border-slate-200',
  'Review recommended': 'bg-brass-50 text-brass-700 border-brass-200',
  Important: 'bg-navy-50 text-navy-800 border-navy-100',
  'Potentially concerning': 'bg-rose-50 text-rose-800 border-rose-200'
};

export default function StatusBadge({ value }) {
  const cls = STATUS_STYLES[value] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = value ? String(value).charAt(0).toUpperCase() + String(value).slice(1) : 'Unknown';
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}
