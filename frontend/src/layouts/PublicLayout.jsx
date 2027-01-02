import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brass-700' : 'text-slate-600 hover:text-navy-800'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="LegalEase AI Home">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/features" className={navLinkClass}>
              Features
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/terms" className={navLinkClass}>
              Terms & Disclaimer
            </NavLink>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link to="/app" className="btn-primary">
                Open Workspace
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-700">
                Home
              </Link>
              <Link to="/features" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-700">
                Features
              </Link>
              <Link to="/about" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-700">
                About
              </Link>
              <Link to="/privacy" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-700">
                Privacy Policy
              </Link>
              <Link to="/terms" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-700">
                Terms & Disclaimer
              </Link>
              <a
                href="/downloads/legalease-ai.apk"
                download="LegalEase-AI.apk"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brass-700"
              >
                <Smartphone className="h-4 w-4" />
                Download Android App (.apk)
              </a>
              <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link to="/app" className="btn-primary w-full" onClick={() => setMobileOpen(false)}>
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="btn-secondary flex-1" onClick={() => setMobileOpen(false)}>
                      Sign in
                    </Link>
                    <Link to="/register" className="btn-primary flex-1" onClick={() => setMobileOpen(false)}>
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-navy-800 bg-navy-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <BrandLogo light size="sm" />
              <p className="mt-2.5 max-w-md text-xs leading-relaxed text-slate-400">
                Informational platform for understanding Indian legal, employment, rental, and regulatory documents.
                Does not provide professional legal advice.
              </p>
            </div>
            <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-300">
              <Link to="/features" className="hover:text-brass-400">
                Features
              </Link>
              <Link to="/about" className="hover:text-brass-400">
                About
              </Link>
              <Link to="/privacy" className="hover:text-brass-400">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-brass-400">
                Terms & Disclaimer
              </Link>
              <a href="/downloads/legalease-ai.apk" download="LegalEase-AI.apk" className="hover:text-brass-400">
                Android App (.apk)
              </a>
            </div>
          </div>
          <div className="mt-6 flex flex-col justify-between gap-2 border-t border-navy-700/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} LegalEase AI. Educational &amp; informational document intelligence.</span>
            <span>
              Architected &amp; developed by{' '}
              <Link to="/about" className="font-medium text-brass-400 hover:underline">
                Karan P. Babar
              </Link>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
