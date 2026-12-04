import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Clock,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import EraBanner from '../EraBanner';
import TimeMachineSwitch from '../TimeMachineSwitch';

function AdminLayout({
  pathname,
  statusFilter,
  stats,
  adminEmail,
  onSignOut,
  onNavigate,
  onSelectStatusView,
  pageTitle,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isReportsRoute = pathname === '/admin/reports' || pathname.startsWith('/admin/reports/');

  const sidebarItems = [
    {
      id: 'overview',
      label: 'Overview',
      href: '/admin',
      icon: LayoutDashboard,
      active: pathname === '/admin',
      count: null,
      onClick: () => onNavigate('/admin'),
    },
    {
      id: 'all-reports',
      label: 'All Reports',
      href: '/admin/reports',
      icon: FileText,
      active: isReportsRoute && statusFilter === 'All',
      count: stats.total,
      onClick: () => onSelectStatusView('All'),
    },
    {
      id: 'pending',
      label: 'Pending',
      href: '/admin/reports',
      icon: CircleAlert,
      active: isReportsRoute && statusFilter === 'Pending',
      count: stats.pending,
      onClick: () => onSelectStatusView('Pending'),
    },
    {
      id: 'in-progress',
      label: 'In Progress',
      href: '/admin/reports',
      icon: Clock,
      active: isReportsRoute && statusFilter === 'In Progress',
      count: stats.inProgress,
      onClick: () => onSelectStatusView('In Progress'),
    },
    {
      id: 'resolved',
      label: 'Resolved',
      href: '/admin/reports',
      icon: CheckCircle2,
      active: isReportsRoute && statusFilter === 'Resolved',
      count: stats.resolved,
      onClick: () => onSelectStatusView('Resolved'),
    },
    {
      id: 'settings',
      label: 'Settings',
      href: '/admin/settings',
      icon: Settings,
      active: pathname === '/admin/settings',
      count: null,
      onClick: () => onNavigate('/admin/settings'),
    },
  ];

  const handleNavItemClick = (event, item) => {
    event.preventDefault();
    setSidebarOpen(false);
    item.onClick();
  };

  const handleCitizenPortalClick = (event) => {
    event.preventDefault();
    setSidebarOpen(false);
    onNavigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#191E27]">
      <div>
        {/* Admin Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <a
            href="/admin"
            onClick={(event) => {
              event.preventDefault();
              setSidebarOpen(false);
              onNavigate('/admin');
            }}
            className="inline-flex items-center gap-2.5 text-[#EEF1F5]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#4E7DB1]/50 bg-[#202936] text-[#8AB4E1]">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-[#EEF1F5]">
                Civic<span className="text-[#74A3D4]">Sense</span>
              </span>
              <span className="block text-[11px] font-medium text-[#67B5AE]">Admin Console</span>
            </div>
          </a>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md text-[#98A3B3] hover:bg-[#202936] hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sidebar Links */}
        <nav aria-label="Admin sidebar" className="px-3 py-4">
          <ul className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(event) => handleNavItemClick(event, item)}
                    aria-current={item.active ? 'page' : undefined}
                    className={`flex min-h-10 items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      item.active
                        ? 'border border-[#4E7DB1]/40 bg-[#202936] text-[#EEF1F5]'
                        : 'border border-transparent text-[#98A3B3] hover:bg-[#202936]/60 hover:text-[#EEF1F5]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 ${
                          item.active ? 'text-[#74A3D4]' : 'text-[#778395]'
                        }`}
                        aria-hidden="true"
                      />
                      {item.label}
                    </span>
                    {item.count !== null && (
                      <span className="rounded-sm border border-white/10 bg-[#111318] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[#CBD3DF]">
                        {item.count}
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Bottom Return to Citizen Portal & Sign Out */}
      <div className="space-y-2 border-t border-white/10 p-4">
        {adminEmail && (
          <p className="truncate px-1 text-xs font-medium text-[#CBD3DF]" title={adminEmail}>
            {adminEmail}
          </p>
        )}
        <a
          href="/"
          onClick={handleCitizenPortalClick}
          className="flex min-h-10 items-center gap-2 rounded-md border border-white/15 bg-[#111318] px-3 py-2 text-xs font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#74A3D4]" aria-hidden="true" />
          Back to Citizen Portal
        </a>
        {onSignOut && (
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onSignOut();
            }}
            className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-md border border-white/15 bg-[#111318] px-3 py-2 text-xs font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 text-[#98A3B3]" aria-hidden="true" />
            Sign Out
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#111318] text-[#EEF1F5]">
      <a
        href="#admin-main"
        className="skip-link fixed left-4 top-4 z-50 rounded-md bg-[#4E7DB1] px-4 py-2 text-sm font-semibold text-white"
      >
        Skip to admin content
      </a>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 lg:block">
        <div className="sticky top-0 h-dvh">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-white/10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="tm-takeover-navbar sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#111318]/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation menu"
              className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#191E27] text-[#EEF1F5] hover:border-white/30 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#67B5AE]">
                CivicSense Admin
              </p>
              <h1 className="text-base font-semibold text-[#EEF1F5] sm:text-lg">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <TimeMachineSwitch compact className="hidden sm:inline-flex" />
            <a
              href="/"
              onClick={handleCitizenPortalClick}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-white/15 bg-[#191E27] px-3 py-1.5 text-xs font-medium text-[#EEF1F5] transition-colors hover:border-white/30 hover:bg-[#202936]"
            >
              Citizen Portal
            </a>
          </div>
        </header>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-1.5 sm:hidden">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#98A3B3]">
            Time Machine
          </span>
          <TimeMachineSwitch compact />
        </div>
        <EraBanner />

        <main id="admin-main" className="tm-takeover-stats flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-24">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
