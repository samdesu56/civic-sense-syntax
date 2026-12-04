import { Database, ShieldCheck } from 'lucide-react';
import { ISSUE_CATEGORIES, REPORT_STATUSES } from '../../data/civicData';

function AdminSettings() {
  return (
    <div className="max-w-4xl space-y-6">
      <section className="rounded-md border border-white/10 bg-[#191E27] p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#4E7DB1]/40 bg-[#4E7DB1]/15 text-[#8AB4E1]">
            <Database className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#EEF1F5]">Supabase Backend Connected</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#98A3B3]">
              Reports are stored in <code className="text-xs text-[#CBD3DF]">public.reports</code>{' '}
              with Row Level Security enforced. Uploaded citizen photographs are stored in the
              private <code className="text-xs text-[#CBD3DF]">report-photos</code> Storage bucket
              and displayed via short-lived signed URLs.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-md border border-white/10 bg-[#191E27] p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#3E8E87]/45 bg-[#3E8E87]/15 text-[#8DD1CA]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#EEF1F5]">Administrator Access Control</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#98A3B3]">
              Admin privileges are verified against{' '}
              <code className="text-xs text-[#CBD3DF]">public.admin_users</code> via{' '}
              <code className="text-xs text-[#CBD3DF]">public.is_admin()</code>. Public aggregate
              totals are exposed safely via{' '}
              <code className="text-xs text-[#CBD3DF]">get_report_stats()</code>.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-md border border-white/10 bg-[#191E27] p-6">
          <h2 className="text-sm font-semibold text-[#EEF1F5]">Configured Issue Categories</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#98A3B3]">
            {ISSUE_CATEGORIES.map((category) => (
              <li key={category.id} className="flex items-center justify-between">
                <span className="text-[#CBD3DF]">{category.title}</span>
                <code className="text-xs text-[#778395]">{category.id}</code>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-md border border-white/10 bg-[#191E27] p-6">
          <h2 className="text-sm font-semibold text-[#EEF1F5]">Configured Status Workflow</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#CBD3DF]">
            {REPORT_STATUSES.map((status, index) => (
              <li key={status} className="flex items-center justify-between">
                <span>{status}</span>
                <span className="font-mono text-xs text-[#778395]">Stage 0{index + 1}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default AdminSettings;
