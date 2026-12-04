import { Camera, CheckCircle2, ClipboardList, Eye, PlusCircle } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/civicData';

const STEP_ICONS = [Eye, Camera, ClipboardList, CheckCircle2];

function HowItWorks({ onReportClick }) {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-b border-white/10 bg-[#191E27] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#67B5AE]">
              Citizen Process
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#EEF1F5] sm:text-3xl"
            >
              How CivicSense Works
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#98A3B3]">
            Four clear steps from identifying an infrastructure defect to tracking its status.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item, index) => {
            const StepIcon = STEP_ICONS[index] || CheckCircle2;
            return (
              <li
                key={item.step}
                className="flex flex-col rounded-md border border-white/10 bg-[#111318]/85 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#4E7DB1]/40 bg-[#4E7DB1]/15 text-[#8AB4E1]">
                    <StepIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#98A3B3]">
                    Step {item.step}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-semibold text-[#EEF1F5]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#98A3B3] [text-wrap:pretty]">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-md border border-white/10 bg-[#202936]/75 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-[#EEF1F5] sm:text-lg">
              Ready to submit an infrastructure report?
            </h3>
            <p className="mt-1 text-sm text-[#98A3B3]">
              Provide the category, location, description, and an optional local photo preview.
            </p>
          </div>
          <button
            type="button"
            onClick={onReportClick}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-md bg-[#4E7DB1] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report an Issue
          </button>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
