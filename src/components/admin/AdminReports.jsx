import { useState } from 'react';
import { ClipboardList, Eye, HelpCircle, Loader2, Search } from 'lucide-react';
import {
  CATEGORY_TITLE_MAP,
  ISSUE_CATEGORIES,
  REPORT_STATUSES,
} from '../../data/civicData';
import { formatSubmissionDate } from '../../utils/dateFormat';
import { CATEGORY_ICONS, STATUS_META } from '../../utils/issueMeta';

const STATUS_OPTIONS = ['All', ...REPORT_STATUSES];

function AdminReports({
  reports,
  loading,
  error,
  statusFilter,
  onStatusFilterChange,
  onUpdateStatus,
  onNavigate,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);
  const [updateError, setUpdateError] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredReports = reports.filter((report) => {
    const matchesStatus = statusFilter === 'All' || report.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || report.category === categoryFilter;
    const matchesQuery =
      normalizedQuery === '' ||
      report.id.toLowerCase().includes(normalizedQuery) ||
      report.location.toLowerCase().includes(normalizedQuery) ||
      report.description.toLowerCase().includes(normalizedQuery) ||
      (CATEGORY_TITLE_MAP[report.category] || '').toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesCategory && matchesQuery;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    onStatusFilterChange('All');
  };

  const handleInlineStatusChange = async (reportId, nextStatus) => {
    setUpdateError('');
    setUpdatingId(reportId);
    try {
      await onUpdateStatus(reportId, nextStatus);
    } catch (err) {
      setUpdateError(err?.message || 'Unable to update report status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Toolbar */}
      <div className="rounded-md border border-white/10 bg-[#191E27] p-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          {/* Search Input */}
          <search className="lg:col-span-5">
            <label htmlFor="admin-report-search" className="block text-xs font-medium text-[#CBD3DF]">
              Search Reports
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#778395]"
                aria-hidden="true"
              />
              <input
                id="admin-report-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search ID, location, or description..."
                className="min-h-10 w-full rounded-md border border-white/15 bg-[#111318] py-2 pl-9 pr-3 text-sm text-[#EEF1F5] placeholder:text-[#6B7688]"
              />
            </div>
          </search>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <label
              htmlFor="admin-category-filter"
              className="block text-xs font-medium text-[#CBD3DF]"
            >
              Category
            </label>
            <select
              id="admin-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="mt-1.5 min-h-10 w-full rounded-md border border-white/15 bg-[#111318] px-3 py-2 text-sm text-[#EEF1F5]"
            >
              <option value="All">All Categories</option>
              {ISSUE_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter Buttons */}
          <div className="lg:col-span-4">
            <span className="block text-xs font-medium text-[#CBD3DF]">Status</span>
            <div
              role="group"
              aria-label="Filter reports by status"
              className="mt-1.5 flex flex-wrap gap-1.5"
            >
              {STATUS_OPTIONS.map((status) => {
                const isActive = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onStatusFilterChange(status)}
                    className={`min-h-10 cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-[#4E7DB1] bg-[#202936] text-[#EEF1F5]'
                        : 'border-white/15 bg-[#111318] text-[#98A3B3] hover:border-white/30 hover:text-[#EEF1F5]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {(error || updateError) && (
        <div
          role="alert"
          className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
        >
          {updateError || `Unable to load reports: ${error}`}
        </div>
      )}

      {/* Loading / Empty States / Reports Management Table */}
      {loading ? (
        <div className="flex flex-col items-center rounded-md border border-white/10 bg-[#191E27] px-6 py-14 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#74A3D4]" aria-hidden="true" />
          <p className="mt-3 text-sm text-[#98A3B3]">Loading reports from Supabase...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-md border border-white/10 bg-[#191E27] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-white/10 bg-[#202936] text-[#8AB4E1]">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#EEF1F5]">No reports submitted yet.</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#98A3B3]">
            Citizen submissions appear here automatically with a Pending status for review.
          </p>
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('/');
            }}
            className="mt-6 inline-flex min-h-10 items-center rounded-md bg-[#4E7DB1] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
          >
            Go to Citizen Portal
          </a>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-md border border-white/10 bg-[#191E27] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#EEF1F5]">
            No reports match the current search or filter criteria.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex min-h-9 cursor-pointer items-center rounded-md border border-white/15 bg-[#111318] px-4 py-1.5 text-xs font-medium text-[#EEF1F5] hover:border-white/30"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-white/10 bg-[#191E27]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-[#98A3B3]">
            <span>
              Showing <strong className="text-[#EEF1F5]">{filteredReports.length}</strong> of{' '}
              <strong className="text-[#EEF1F5]">{reports.length}</strong> reports
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
              <caption className="sr-only">Submitted civic infrastructure reports</caption>
              <thead>
                <tr className="border-b border-white/10 bg-[#111318]/60 text-xs font-semibold uppercase tracking-wider text-[#98A3B3]">
                  <th scope="col" className="px-4 py-3">
                    Report ID
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Issue Category
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Location
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Submission Date
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredReports.map((report) => {
                  const CategoryIcon = CATEGORY_ICONS[report.category] || HelpCircle;
                  const categoryLabel = CATEGORY_TITLE_MAP[report.category] || 'Other';
                  const statusInfo = STATUS_META[report.status] || STATUS_META.Pending;
                  const StatusIcon = statusInfo.icon;
                  const isUpdatingRow = updatingId === report.id;

                  return (
                    <tr
                      key={report.id}
                      className="transition-colors hover:bg-[#202936]/45"
                    >
                      <td
                        className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-[#8AB4E1]"
                        title={report.id}
                      >
                        {report.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#EEF1F5]">
                        <span className="inline-flex items-center gap-2">
                          <CategoryIcon className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
                          {categoryLabel}
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3.5 text-[#CBD3DF]">
                        {report.location}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#98A3B3]">
                        {formatSubmissionDate(report.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${statusInfo.classes}`}
                        >
                          <StatusIcon className="h-3 w-3" aria-hidden="true" />
                          {report.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <label htmlFor={`status-${report.id}`} className="sr-only">
                            Update status for {report.id}
                          </label>
                          <select
                            id={`status-${report.id}`}
                            disabled={isUpdatingRow}
                            value={report.status}
                            onChange={(event) =>
                              handleInlineStatusChange(report.id, event.target.value)
                            }
                            className="min-h-8 rounded-md border border-white/15 bg-[#111318] px-2 py-1 text-xs text-[#EEF1F5] disabled:opacity-60"
                          >
                            {REPORT_STATUSES.map((statusOption) => (
                              <option key={statusOption} value={statusOption}>
                                {statusOption}
                              </option>
                            ))}
                          </select>

                          <a
                            href={`/admin/reports/${report.id}`}
                            onClick={(event) => {
                              event.preventDefault();
                              onNavigate(`/admin/reports/${report.id}`);
                            }}
                            className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-white/15 bg-[#202936] px-2.5 py-1 text-xs font-medium text-[#EEF1F5] transition-colors hover:border-white/30"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#74A3D4]" aria-hidden="true" />
                            Details
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminReports;
