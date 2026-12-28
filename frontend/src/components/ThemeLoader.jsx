import { Scale } from 'lucide-react';

export function ButtonSpinner({ light = true }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 ${
        light
          ? 'border-brass-400 border-t-transparent'
          : 'border-navy-800 border-t-transparent'
      }`}
    />
  );
}

export function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function FullPageThemeLoader({ message = 'Verifying secure session...', subtext = 'LegalEase AI Workspace' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f9fb] px-4">
      <div className="flex flex-col items-center rounded-2xl border border-navy-700/15 bg-white px-8 py-8 text-center shadow-sm">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-brass-500/30 border-t-brass-600" />
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-brass-400">
            <Scale className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-4 text-sm font-semibold text-navy-900">{message}</p>
        <p className="mt-1 text-xs text-slate-500">{subtext}</p>
      </div>
    </div>
  );
}
