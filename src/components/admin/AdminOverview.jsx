import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import { CATEGORY_TITLE_MAP, ISSUE_CATEGORIES } from '../../data/civicData';
import { formatSubmissionDate } from '../../utils/dateFormat';
import { CATEGORY_ICONS, STATUS_META } from '../../utils/issueMeta';

function AdminOverview({
  reports,
  stats,
  loading,
  error,
  onNavigate,
  onSelectStatusView,
}) {
  const kpiCards = [
    {
      label: 'Total Reports',
      value: loading ? '—' : stats.total,
      icon: ClipboardList,
      iconClass: 'border-[#4E7DB1]/40 bg-[#4E7DB1]/15 text-[#8AB4E1]',
      onClick: () => onSelectStatusView('All'),
    },
    {
      label: 'Pending Reports',
      value: loading ? '—' : stats.pending,
      icon: CircleAlert,
      iconClass: 'border-white/15 bg-[#202936] text-[#CBD3DF]',
      onClick: () => onSelectStatusView('Pending'),
    },
    {
      label: 'In Progress Reports',
      value: loading ? '—' : stats.inProgress,
      icon: Clock,
      iconClass: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
      onClick: () => onSelectStatusView('In Progress'),
    },
    {
      label: 'Resolved Reports',
      value: loading ? '—' : stats.resolved,
      icon: CheckCircle2,
      iconClass: 'border-[#3E8E87]/45 bg-[#3E8E87]/15 text-[#8DD1CA]',
      onClick: () => onSelectStatusView('Resolved'),
    },
  ];

  const categoryCounts = ISSUE_CATEGORIES.map((category) => ({
    ...category,
    count: reports.filter((report) => report.category === category.id).length,
  }));

  return (
    <div className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
        >
          Unable to load reports: {error}
        </div>
      )}

      {/* Compact Dynamic KPI Strip */}
      <section aria-label="Report summary statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="cursor-pointer rounded-md border border-white/10 bg-[#191E27] p-5 text-left transition-colors hover:border-white/25"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#98A3B3]">
                    {card.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-md border ${card.iconClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tabular-nums text-[#EEF1F5]">{card.value}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Distribution */}
        <section
          aria-labelledby="admin-category-breakdown"
          className="rounded-md border border-white/10 bg-[#191E27] p-5 lg:col-span-5"
        >
          <h2 id="admin-category-breakdown" className="text-sm font-semibold text-[#EEF1F5]">
            Breakdown by Issue Category
          </h2>
          <p className="mt-1 text-xs text-[#98A3B3]">
            Calculated live from Supabase report records.
          </p>

          <ul className="mt-4 divide-y divide-white/10">
            {categoryCounts.map((category) => {
              const Icon = CATEGORY_ICONS[category.id] || HelpCircle;
              return (
                <li
                  key={category.id}
                  className="flex items-center justify-between py-3 text-sm first:pt-1 last:pb-1"
                >
                  <span className="inline-flex items-center gap-2.5 text-[#CBD3DF]">
                    <Icon className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
                    {category.title}
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#EEF1F5]">
                    {loading ? '—' : category.count}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Recent Queue Preview */}
        <section
          aria-labelledby="admin-recent-queue"
          className="rounded-md border border-white/10 bg-[#191E27] p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <h2 id="admin-recent-queue" className="text-sm font-semibold text-[#EEF1F5]">
                Latest Submissions
              </h2>
              <p className="mt-0.5 text-xs text-[#98A3B3]">
                Open any report to inspect details or update its status.
              </p>
            </div>
            <a
              href="/admin/reports"
              onClick={(event) => {
                event.preventDefault();
                onSelectStatusView('All');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#8AB4E1] hover:text-white"
            >
              Manage All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {loading ? (
            <div className="flex flex-col items-center py-10 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#74A3D4]" aria-hidden="true" />
              <p className="mt-2.5 text-xs text-[#98A3B3]">Loading latest reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#EEF1F5]">No reports submitted yet.</p>
              <p className="mt-1 text-xs text-[#98A3B3]">
                Submit a report from the Citizen Portal to review and manage it here.
              </p>
              <a
                href="/"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/');
                }}
                className="mt-4 inline-flex min-h-9 items-center rounded-md bg-[#4E7DB1] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
              >
                Go to Citizen Portal
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {reports.slice(0, 5).map((report) => {
                const statusInfo = STATUS_META[report.status] || STATUS_META.Pending;
                const StatusIcon = statusInfo.icon;
                return (
                  <li
                    key={report.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono text-[#8AB4E1]" title={report.id}>
                          {report.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="text-[#778395]">•</span>
                        <span className="font-medium text-[#EEF1F5]">
                          {CATEGORY_TITLE_MAP[report.category] || 'Other'}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-[#98A3B3]">
                        {report.location} · {formatSubmissionDate(report.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${statusInfo.classes}`}
                      >
                        <StatusIcon className="h-3 w-3" aria-hidden="true" />
                        {report.status}
                      </span>
                      <a
                        href={`/admin/reports/${report.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          onNavigate(`/admin/reports/${report.id}`);
                        }}
                        className="rounded-md border border-white/15 bg-[#111318] px-2.5 py-1 text-xs font-medium text-[#EEF1F5] hover:border-white/30"
                      >
                        Open
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminOverview;
