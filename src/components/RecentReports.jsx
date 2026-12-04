import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  Loader2,
  LogIn,
  MapPin,
  PlusCircle,
  X,
} from 'lucide-react';
import { CATEGORY_TITLE_MAP, REPORT_STATUSES } from '../data/civicData';
import { formatSubmissionDate } from '../utils/dateFormat';
import { CATEGORY_ICONS, STATUS_META } from '../utils/issueMeta';

const STATUS_FILTERS = ['All', ...REPORT_STATUSES];

function RecentReports({
  session,
  reports,
  loading,
  error,
  onSignInWithGoogle,
  onReportClick,
  submissionNotice,
  onDismissNotice,
}) {
  const [activeStatus, setActiveStatus] = useState('All');

  const filteredReports =
    activeStatus === 'All'
      ? reports
      : reports.filter((report) => report.status === activeStatus);

  return (
    <section
      id="recent-reports"
      aria-labelledby="recent-reports-heading"
      className="tm-takeover-reports border-b border-white/10 bg-[#111318] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#74A3D4]">
              Your Submitted Issues
            </p>
            <h2
              id="recent-reports-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#EEF1F5] sm:text-3xl"
            >
              My Recent Reports
            </h2>
            <p className="mt-1.5 max-w-[58ch] text-sm text-[#98A3B3] sm:text-base">
              Track infrastructure issues submitted with your Google account and follow review
              updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {session && reports.length > 0 && (
              <div
                role="group"
                aria-label="Filter reports by status"
                className="flex flex-wrap gap-1.5"
              >
                {STATUS_FILTERS.map((status) => {
                  const isActive = activeStatus === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveStatus(status)}
                      className={`min-h-9 cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-[#4E7DB1] bg-[#202936] text-[#EEF1F5]'
                          : 'border-white/10 bg-[#191E27] text-[#98A3B3] hover:border-white/25 hover:text-[#EEF1F5]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onReportClick}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#4E7DB1] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Report an Issue
            </button>
          </div>
        </div>

        {/* Submission Feedback Banner */}
        {submissionNotice && (
          <div
            role="status"
            className="mt-6 flex items-start justify-between gap-4 rounded-md border border-[#3E8E87]/45 bg-[#3E8E87]/15 px-4 py-3 text-sm text-[#D5EFEA]"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8DD1CA]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#EEF1F5]">{submissionNotice.title}</p>
                <p className="mt-0.5 text-xs text-[#B6D7D3]">{submissionNotice.detail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissNotice}
              aria-label="Dismiss confirmation message"
              className="inline-flex min-h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#B6D7D3] hover:bg-[#3E8E87]/25 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Signed-out Prompt vs. Loading vs. Error vs. Empty vs. Report Cards */}
        {!session ? (
          <div className="mt-8 rounded-md border border-white/10 bg-[#191E27] px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-white/10 bg-[#202936] text-[#8AB4E1]">
              <LogIn className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#EEF1F5]">
              Sign in to view your submitted reports.
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#98A3B3]">
              Citizen reports are private to their submitter. Sign in with Google to submit new
              issues and track your own reports.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onSignInWithGoogle('/')}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-[#4E7DB1] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in with Google
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="mt-8 flex flex-col items-center rounded-md border border-white/10 bg-[#191E27] px-6 py-14 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#74A3D4]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#98A3B3]">Loading your submitted reports...</p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-8 rounded-md border border-red-500/40 bg-red-500/10 px-6 py-6 text-sm text-red-200"
          >
            Unable to load your reports: {error}
          </div>
        ) : reports.length === 0 ? (
          <div className="mt-8 rounded-md border border-white/10 bg-[#191E27] px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-white/10 bg-[#202936] text-[#8AB4E1]">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#EEF1F5]">
              No reports submitted yet.
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#98A3B3]">
              Be the first to report an issue in your community. Submitted reports appear here
              immediately with a Pending status.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onReportClick}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-[#4E7DB1] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Report an Issue
              </button>
            </div>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="mt-8 rounded-md border border-white/10 bg-[#191E27] px-6 py-10 text-center">
            <p className="text-sm text-[#98A3B3]">
              No reports currently have the{' '}
              <strong className="text-[#EEF1F5]">{activeStatus}</strong> status.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredReports.map((report) => {
              const CategoryIcon = CATEGORY_ICONS[report.category] || HelpCircle;
              const categoryLabel = CATEGORY_TITLE_MAP[report.category] || 'Other';
              const statusInfo = STATUS_META[report.status] || STATUS_META.Pending;
              const StatusIcon = statusInfo.icon;

              return (
                <article
                  key={report.id}
                  className="flex flex-col justify-between rounded-md border border-white/10 bg-[#191E27] p-5"
                >
                  <div>
                    {report.signedImageUrl && (
                      <div className="mb-4 overflow-hidden rounded-md border border-white/10 bg-[#111318]">
                        <img
                          src={report.signedImageUrl}
                          alt={`Submitted photo for ${categoryLabel} at ${report.location}`}
                          className="aspect-[16/9] w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#202936] px-2.5 py-1 text-xs font-semibold text-[#CBD3DF]">
                        <CategoryIcon className="h-3.5 w-3.5 text-[#74A3D4]" aria-hidden="true" />
                        {categoryLabel}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${statusInfo.classes}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {report.status}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#EEF1F5] [text-wrap:pretty]">
                      {report.description}
                    </p>
                  </div>

                  <dl className="mt-5 space-y-2 border-t border-white/10 pt-3.5 text-xs text-[#98A3B3]">
                    <div className="flex items-start justify-between gap-2">
                      <dt className="sr-only">Location</dt>
                      <dd className="inline-flex items-start gap-1.5 font-medium text-[#CBD3DF]">
                        <MapPin
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#67B5AE]"
                          aria-hidden="true"
                        />
                        <span>{report.location}</span>
                      </dd>
                      <dd
                        className="shrink-0 font-mono text-[11px] text-[#778395]"
                        title={report.id}
                      >
                        {report.id.slice(0, 8).toUpperCase()}
                      </dd>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#98A3B3]">
                      <dt className="sr-only">Submission Date</dt>
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#778395]" aria-hidden="true" />
                      <dd>Submitted {formatSubmissionDate(report.created_at)}</dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default RecentReports;
