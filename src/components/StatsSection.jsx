import { CheckCircle2, CircleAlert, ClipboardList, Clock } from 'lucide-react';

function StatsSection({ stats, loading, error }) {
  const metricCards = [
    {
      label: 'Total Reports',
      value: loading ? '—' : stats.total,
      description: 'Submitted across all categories',
      icon: ClipboardList,
      iconClass: 'border-[#4E7DB1]/40 bg-[#4E7DB1]/15 text-[#8AB4E1]',
    },
    {
      label: 'Pending',
      value: loading ? '—' : stats.pending,
      description: 'Awaiting initial review',
      icon: CircleAlert,
      iconClass: 'border-white/15 bg-[#202936] text-[#CBD3DF]',
    },
    {
      label: 'In Progress',
      value: loading ? '—' : stats.inProgress,
      description: 'Assigned for field resolution',
      icon: Clock,
      iconClass: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
    },
    {
      label: 'Resolved',
      value: loading ? '—' : stats.resolved,
      description: 'Completed and verified',
      icon: CheckCircle2,
      iconClass: 'border-[#3E8E87]/45 bg-[#3E8E87]/15 text-[#8DD1CA]',
    },
  ];

  return (
    <section
      id="statistics"
      aria-labelledby="statistics-heading"
      className="tm-takeover-stats border-b border-white/10 bg-[#191E27] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#67B5AE]">
              Public Summary
            </p>
            <h2
              id="statistics-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#EEF1F5] sm:text-3xl"
            >
              Reporting Statistics
            </h2>
          </div>
          <p className="text-sm text-[#98A3B3]">
            Aggregate issue counts retrieved safely without exposing individual reports.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
          >
            Unable to load public statistics: {error}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.label}
                className="rounded-md border border-white/10 bg-[#111318]/85 p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#CBD3DF]">{card.label}</span>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-md border ${card.iconClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-[#EEF1F5]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#98A3B3]">{card.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StatsSection;
