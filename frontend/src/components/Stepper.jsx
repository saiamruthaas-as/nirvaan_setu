import React from 'react';

/**
 * Reusable vertical stepper component.
 * Props:
 *   steps: array of step objects (id, title, timestamp, description, state)
 *   title: string heading for the stepper (usually translated)
 */
const Stepper = ({ steps, title }) => (
  <div>
    <h3 className="text-label-lg font-label-lg text-navy-ink font-bold uppercase tracking-wider text-xs mb-6">
      {title}
    </h3>
    <div className="relative pl-6 border-l-2 border-border-subtle ml-3 space-y-8">
      {steps.map((step, idx) => {
        const isCompleted = step.state === 'completed';
        const isCurrent = step.state === 'current';
        const isPending = step.state === 'pending';
        return (
          <div key={step.id || idx} className={`relative ${isPending ? 'opacity-50' : ''}`}>
            {/* Marker pin */}
            <div
              className={`absolute -left-[35px] top-0.5 rounded-full w-[22px] h-[22px] flex items-center justify-center border-2 border-surface-white shadow-sm ${
                isCompleted
                  ? 'bg-growth-green text-surface-white'
                  : isCurrent
                  ? 'bg-saffron-action text-surface-white animate-pulse'
                  : 'bg-surface-variant text-on-surface-variant'
              }`}
            >
              {isCompleted && (
                <span className="material-symbols-outlined text-[13px]">check</span>
              )}
              {isCurrent && (
                <span className="material-symbols-outlined text-[13px]">sync</span>
              )}
              {isPending && (
                <span className="material-symbols-outlined text-[13px]">flag</span>
              )}
            </div>

            {/* Step details */}
            <div className="flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h4
                  className={`text-label-lg font-label-lg font-bold ${
                    isPending ? 'text-on-surface-variant' : 'text-navy-ink'
                  }`}
                >
                  {step.title}
                </h4>
                <span className="text-label-md font-label-md text-on-surface-variant text-xs">
                  {step.timestamp}
                </span>
              </div>
              <p
                className={`text-body-md font-body-md text-sm mt-0.5 ${
                  isCurrent ? 'text-primary font-medium' : 'text-on-surface-variant'
                }`}
              >
                {step.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default Stepper;
