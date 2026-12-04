import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  HelpCircle,
  ImageOff,
  Loader2,
  MapPin,
} from 'lucide-react';
import { CATEGORY_TITLE_MAP, REPORT_STATUSES } from '../../data/civicData';
import { formatFullDateTime } from '../../utils/dateFormat';
import { CATEGORY_ICONS, STATUS_META } from '../../utils/issueMeta';

function AdminReportDetail({
  report,
  loading,
  error,
  onUpdateStatus,
  onNavigate,
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState('');
  const [statusError, setStatusError] = useState('');

  if (loading) {
    return (
      <div className="flex flex-col items-center rounded-md border border-white/10 bg-[#191E27] px-6 py-14 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#74A3D4]" aria-hidden="true" />
        <p className="mt-3 text-sm text-[#98A3B3]">Loading report details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-500/40 bg-red-500/10 px-6 py-6 text-sm text-red-200"
      >
        Unable to load report details: {error}
      </div>
    );
  }

  if (!report) {
    return (
      <div className="rounded-md border border-white/10 bg-[#191E27] px-6 py-12 text-center">
        <h2 className="text-lg font-semibold text-[#EEF1F5]">Report Not Found</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#98A3B3]">
          No matching report record was found in Supabase.
        </p>
        <a
          href="/admin/reports"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('/admin/reports');
          }}
          className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-md bg-[#4E7DB1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5E8EC2]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Reports
        </a>
      </div>
    );
  }

  const CategoryIcon = CATEGORY_ICONS[report.category] || HelpCircle;
  const categoryLabel = CATEGORY_TITLE_MAP[report.category] || 'Other';
  const statusInfo = STATUS_META[report.status] || STATUS_META.Pending;
  const StatusIcon = statusInfo.icon;

  const handleStatusChange = async (nextStatus) => {
    if (nextStatus === report.status || updatingStatus) return;

    setStatusFeedback('');
    setStatusError('');
    setUpdatingStatus(true);

    try {
      await onUpdateStatus(report.id, nextStatus);
      setStatusFeedback(`Status saved as ${nextStatus}.`);
    } catch (err) {
      setStatusError(err?.message || 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <a
          href="/admin/reports"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('/admin/reports');
          }}
          className="inline-flex min-h-9 items-center gap-2 rounded-md border border-white/15 bg-[#191E27] px-3 py-1.5 text-xs font-medium text-[#CBD3DF] hover:border-white/30 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to All Reports
        </a>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#8AB4E1]" title={report.id}>
            {report.id}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${statusInfo.classes}`}
          >
            <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {report.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Report Content */}
        <article className="space-y-6 rounded-md border border-white/10 bg-[#191E27] p-6 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-[#202936] text-[#74A3D4]">
              <CategoryIcon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs text-[#98A3B3]">Issue Category</p>
              <h2 className="text-base font-semibold text-[#EEF1F5]">{categoryLabel}</h2>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98A3B3]">
              Description
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#EEF1F5] [text-wrap:pretty]">
              {report.description}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#98A3B3]">
                Location
              </dt>
              <dd className="mt-1.5 inline-flex items-start gap-1.5 text-sm text-[#EEF1F5]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#67B5AE]" aria-hidden="true" />
                <span>{report.location}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#98A3B3]">
                Submission Date
              </dt>
              <dd className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#EEF1F5]">
                <Calendar className="h-4 w-4 shrink-0 text-[#778395]" aria-hidden="true" />
                <span>{formatFullDateTime(report.created_at)}</span>
              </dd>
            </div>
          </dl>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#98A3B3]">
              Submitted Photograph
            </h3>
            {report.signedImageUrl ? (
              <figure className="mt-3 overflow-hidden rounded-md border border-white/10 bg-[#111318]">
                <img
                  src={report.signedImageUrl}
                  alt={`Submitted evidence for ${categoryLabel} at ${report.location}`}
                  className="max-h-96 w-full object-contain"
                />
                <figcaption className="border-t border-white/10 px-3 py-2 text-xs text-[#98A3B3]">
                  Private Storage signed link ({report.image_url})
                </figcaption>
              </figure>
            ) : report.image_url ? (
              <div className="mt-3 flex items-center gap-3 rounded-md border border-amber-500/35 bg-amber-500/10 px-4 py-4 text-xs text-amber-200">
                <ImageOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                Photo reference exists ({report.image_url}), but a signed URL could not be
                generated.
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-3 rounded-md border border-white/10 bg-[#111318] px-4 py-6 text-xs text-[#98A3B3]">
                <ImageOff className="h-4 w-4 shrink-0 text-[#778395]" aria-hidden="true" />
                No photograph was attached to this report.
              </div>
            )}
          </div>
        </article>

        {/* Admin Status Management Panel */}
        <aside className="space-y-5 rounded-md border border-white/10 bg-[#191E27] p-6 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-[#EEF1F5]">Update Report Status</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#98A3B3]">
              Updates persist directly to Supabase and reflect in both citizen tracking and
              homepage statistics.
            </p>
          </div>

          <fieldset disabled={updatingStatus}>
            <legend className="text-xs font-semibold uppercase tracking-wider text-[#CBD3DF]">
              Select Workflow Stage
            </legend>
            <div className="mt-3 space-y-2.5">
              {REPORT_STATUSES.map((statusOption) => {
                const optionMeta = STATUS_META[statusOption] || STATUS_META.Pending;
                const OptionIcon = optionMeta.icon;
                const isCurrent = report.status === statusOption;

                return (
                  <button
                    key={statusOption}
                    type="button"
                    aria-pressed={isCurrent}
                    onClick={() => handleStatusChange(statusOption)}
                    className={`flex min-h-11 w-full cursor-pointer items-center justify-between rounded-md border px-3.5 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-65 ${
                      isCurrent
                        ? 'border-[#4E7DB1] bg-[#202936] text-[#EEF1F5]'
                        : 'border-white/10 bg-[#111318] text-[#98A3B3] hover:border-white/25 hover:text-[#EEF1F5]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <OptionIcon className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
                      {statusOption}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-semibold text-[#8DD1CA]">Current</span>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {updatingStatus && (
            <div className="flex items-center gap-2 text-xs text-[#98A3B3]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#74A3D4]" aria-hidden="true" />
              Saving status update...
            </div>
          )}

          {statusError && (
            <div
              role="alert"
              className="rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200"
            >
              {statusError}
            </div>
          )}

          {statusFeedback && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-[#3E8E87]/45 bg-[#3E8E87]/15 px-3.5 py-2.5 text-xs font-medium text-[#D5EFEA]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8DD1CA]" aria-hidden="true" />
              <span>{statusFeedback}</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default AdminReportDetail;
