import { useState } from 'react';
import { Landmark, LogIn, LogOut, Menu, PlusCircle, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Reports', href: '#recent-reports' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
];

function Navbar({
  pathname = '/',
  ledgerAverage = 3.8,
  session,
  onSignInWithGoogle,
  onSignOut,
  onReportClick,
  onNavigate,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isFeedbackActive = pathname === '/feedback';

  const handleSectionLinkClick = (event, href) => {
    setMobileMenuOpen(false);
    if (pathname !== '/') {
      event.preventDefault();
      onNavigate('/');
      const targetId = href.replace(/^#/, '');
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleMobileReportClick = () => {
    setMobileMenuOpen(false);
    onReportClick();
  };

  const handleFeedbackClick = (event) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate('/feedback');
  };

  const handleAdminClick = (event) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate('/admin');
  };

  const handleInterviewClick = (event) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate('/interview');
  };

  const userDisplay =
    session?.user?.user_metadata?.full_name || session?.user?.email || 'Signed in';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111318]/92 backdrop-blur-md">
      <a
        href="#main-heading"
        className="skip-link fixed left-4 top-4 z-50 rounded-md bg-[#4E7DB1] px-4 py-2 text-sm font-semibold text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* CivicSense Branding */}
        <a
          href="#overview"
          onClick={(event) => handleSectionLinkClick(event, '#overview')}
          className="inline-flex items-center gap-3 text-[#EEF1F5] transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#4E7DB1]/50 bg-[#202936] text-[#8AB4E1]">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-[#EEF1F5] sm:text-lg">
              Civic<span className="text-[#74A3D4]">Sense</span>
            </span>
            <span className="text-[11px] font-medium text-[#67B5AE]">
              Public Infrastructure Portal
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <ul className="flex items-center gap-5 text-sm font-medium text-[#98A3B3]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(event) => handleSectionLinkClick(event, link.href)}
                  className="inline-flex min-h-9 items-center transition-colors hover:text-[#EEF1F5]"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="/feedback"
                onClick={handleFeedbackClick}
                aria-current={isFeedbackActive ? 'page' : undefined}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 py-1 transition-colors ${
                  isFeedbackActive
                    ? 'bg-[#3E8E87]/20 text-[#8BE4DB]'
                    : 'text-[#8DD1CA] hover:text-[#EEF1F5]'
                }`}
              >
                <span>Feedback Ledger</span>
                <span className="rounded bg-[#191E27] px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  {Number(ledgerAverage).toFixed(1)}★
                </span>
              </a>
            </li>
            <li>
              <a
                href="/interview"
                onClick={handleInterviewClick}
                className="inline-flex min-h-9 items-center text-[#FF7A00] transition-colors hover:text-[#FFF0E2]"
              >
                Interview
              </a>
            </li>
            <li>
              <a
                href="/admin"
                onClick={handleAdminClick}
                className="inline-flex min-h-9 items-center text-[#8AB4E1] transition-colors hover:text-[#EEF1F5]"
              >
                Admin
              </a>
            </li>
          </ul>

          <div className="flex items-center gap-2.5">
            {session ? (
              <>
                <span
                  className="hidden max-w-[10rem] truncate text-xs text-[#98A3B3] xl:inline"
                  title={session.user?.email || userDisplay}
                >
                  {userDisplay}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#191E27] px-3 py-2 text-xs font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#98A3B3]" aria-hidden="true" />
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onSignInWithGoogle('/')}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#191E27] px-3.5 py-2 text-xs font-medium text-[#EEF1F5] transition-colors hover:border-white/30 hover:bg-[#202936]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#74A3D4]" aria-hidden="true" />
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={onReportClick}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-[#4E7DB1] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Report an Issue
            </button>
          </div>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#191E27] text-[#EEF1F5] transition-colors hover:border-white/30 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-white/10 bg-[#191E27] px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-1 text-sm font-medium text-[#98A3B3]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(event) => handleSectionLinkClick(event, link.href)}
                  className="flex min-h-11 items-center rounded-md px-3 transition-colors hover:bg-[#202936] hover:text-[#EEF1F5]"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="/feedback"
                onClick={handleFeedbackClick}
                aria-current={isFeedbackActive ? 'page' : undefined}
                className={`flex min-h-11 items-center justify-between rounded-md px-3 transition-colors ${
                  isFeedbackActive
                    ? 'bg-[#202936] text-[#8BE4DB]'
                    : 'text-[#8DD1CA] hover:bg-[#202936] hover:text-[#EEF1F5]'
                }`}
              >
                <span>Citizen Feedback Ledger</span>
                <span className="rounded bg-[#111318] px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                  {Number(ledgerAverage).toFixed(1)}★
                </span>
              </a>
            </li>
            <li>
              <a
                href="/interview"
                onClick={handleInterviewClick}
                className="flex min-h-11 items-center rounded-md px-3 text-[#FF7A00] transition-colors hover:bg-[#202936] hover:text-[#FFF0E2]"
              >
                Interview Showdown
              </a>
            </li>
            <li>
              <a
                href="/admin"
                onClick={handleAdminClick}
                className="flex min-h-11 items-center rounded-md px-3 text-[#8AB4E1] transition-colors hover:bg-[#202936] hover:text-[#EEF1F5]"
              >
                Admin Dashboard
              </a>
            </li>
          </ul>
          <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
            {session ? (
              <div className="flex items-center justify-between gap-3 px-1">
                <span className="truncate text-xs text-[#CBD3DF]">
                  {session.user?.email || userDisplay}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#111318] px-3 py-1.5 text-xs font-medium text-[#EEF1F5]"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#98A3B3]" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignInWithGoogle('/');
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-white/15 bg-[#111318] px-4 py-2.5 text-sm font-medium text-[#EEF1F5] transition-colors hover:border-white/30"
              >
                <LogIn className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
                Sign in with Google
              </button>
            )}
            <button
              type="button"
              onClick={handleMobileReportClick}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#4E7DB1] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Report an Issue
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
