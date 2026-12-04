import { Landmark } from 'lucide-react';
import { ISSUE_CATEGORIES } from '../data/civicData';

function Footer({ pathname = '/', onReportClick, onNavigate }) {
  const handleSectionLink = (event, href) => {
    if (pathname !== '/') {
      event.preventDefault();
      onNavigate('/');
      const targetId = href.replace(/^#/, '');
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <footer className="bg-[#191E27] text-[#98A3B3]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#overview" className="inline-flex items-center gap-2.5 text-[#EEF1F5]">
              <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#4E7DB1]/50 bg-[#202936] text-[#8AB4E1]">
                <Landmark className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight">
                Civic<span className="text-[#74A3D4]">Sense</span>
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#98A3B3]">
              Public infrastructure issue reporting portal for citizens and municipal maintenance
              teams.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#EEF1F5]">
              Navigation
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href="#overview"
                  onClick={(event) => handleSectionLink(event, '#overview')}
                  className="transition-colors hover:text-[#EEF1F5]"
                >
                  Overview
                </a>
              </li>
              <li>
                <a
                  href="#recent-reports"
                  onClick={(event) => handleSectionLink(event, '#recent-reports')}
                  className="transition-colors hover:text-[#EEF1F5]"
                >
                  Reports
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(event) => handleSectionLink(event, '#how-it-works')}
                  className="transition-colors hover:text-[#EEF1F5]"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(event) => handleSectionLink(event, '#about')}
                  className="transition-colors hover:text-[#EEF1F5]"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="/feedback"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('/feedback');
                  }}
                  className="text-[#8DD1CA] transition-colors hover:text-[#EEF1F5]"
                >
                  Citizen Feedback Ledger
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onReportClick}
                  className="cursor-pointer text-left font-medium text-[#8AB4E1] transition-colors hover:text-[#EEF1F5]"
                >
                  Report an Issue
                </button>
              </li>
              <li>
                <a
                  href="/interview"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('/interview');
                  }}
                  className="text-[#FF7A00] transition-colors hover:text-[#FFF0E2]"
                >
                  Interview Showdown
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('/admin');
                  }}
                  className="transition-colors hover:text-[#EEF1F5]"
                >
                  Admin Dashboard
                </a>
              </li>
            </ul>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#EEF1F5]">
              Issue Categories
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#98A3B3] sm:grid-cols-2">
              {ISSUE_CATEGORIES.map((category) => (
                <li key={category.id}>{category.title}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#778395] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CivicSense. Public Infrastructure Reporting.</p>
          <p>Frontend prototype · Data stored in local session only</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
