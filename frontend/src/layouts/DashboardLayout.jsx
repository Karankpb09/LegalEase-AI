import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  GitCompare,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Scale,
  Settings,
  Shield,
  ShieldAlert,
  UploadCloud,
  X
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { FullPageThemeLoader } from '../components/ThemeLoader';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/documents', label: 'My Documents', icon: FileText },
  { to: '/app/upload', label: 'Upload Document', icon: UploadCloud },
  { to: '/app/chat', label: 'AI Document Chat', icon: MessageSquareText },
  { to: '/app/risks', label: 'Risk Analysis', icon: ShieldAlert },
  { to: '/app/compare', label: 'Document Comparison', icon: GitCompare },
  { to: '/app/glossary', label: 'Legal Glossary', icon: BookOpen },
  { to: '/app/history', label: 'Analysis History', icon: History },
  { to: '/app/settings', label: 'Settings', icon: Settings }
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = () => {
    setSigningOut(true);
    setTimeout(() => {
      logout('You have been signed out securely.');
      navigate('/login');
    }, 350);
  };

  if (signingOut) {
    return <FullPageThemeLoader message="Signing out securely..." subtext="Clearing local session" />;
  }

  const navItems =
    user?.role === 'admin'
      ? [...NAV_ITEMS, { to: '/app/admin', label: 'Admin Monitor', icon: Shield }]
      : NAV_ITEMS;

  const renderNavLinks = (onSelect, isCollapsed = false) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-l-2 border-brass-500 bg-navy-700 text-white shadow-sm'
                  : 'border-l-2 border-transparent text-slate-300 hover:bg-navy-700/60 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-brass-400' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      {/* Desktop Sidebar — sticky full viewport height so Logout never scrolls off-screen */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-navy-700 bg-navy-900 text-white transition-all duration-200 lg:flex ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-navy-700/80 px-4">
          {!collapsed && <BrandLogo light size="sm" />}
          {collapsed && (
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg border border-brass-500/40 bg-navy-700 text-brass-400">
              <Scale className="h-4 w-4" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1.5 text-slate-400 hover:bg-navy-700 hover:text-white lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderNavLinks(undefined, collapsed)}

        <div className="shrink-0 border-t border-navy-700/80 bg-navy-900 p-3">
          {!collapsed && user && (
            <div className="mb-2 rounded-lg border border-navy-700 bg-navy-800 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                <span className="rounded bg-brass-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brass-400">
                  {user.role || 'user'}
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-950/50 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4 shrink-0 text-brass-400" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-900/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 flex h-full w-64 flex-col bg-navy-900 text-white">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-navy-700/80 px-4">
              <BrandLogo light size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false), false)}
            <div className="shrink-0 border-t border-navy-700/80 p-3">
              {user && (
                <div className="mb-2 rounded-lg border border-navy-700 bg-navy-800 px-3 py-2">
                  <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                  <p className="truncate text-[11px] text-slate-400">{user.email}</p>
                </div>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-rose-950/50 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4 shrink-0 text-brass-400" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-500">
              Workspace · <span className="font-semibold text-navy-800">{user?.preferredLanguage || 'English'}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-md border border-brass-200 bg-brass-50 px-2.5 py-1 text-xs font-medium text-brass-700 sm:inline-block">
              Informational Only — Not Legal Advice
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-800 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
