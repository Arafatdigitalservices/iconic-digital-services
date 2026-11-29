import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { AppRoute } from '../components/Navbar.tsx';
import { TARGET_INDUSTRIES, WORK_PROCESS_STEPS } from '../data/defaults.ts';

interface IndustriesPageProps {
  focusSection?: 'industries' | 'process';
  onNavigate: (path: AppRoute, prefillService?: string) => void;
}

export function IndustriesPage({ focusSection = 'industries', onNavigate }: IndustriesPageProps) {
  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="border-b border-slate-800 bg-[#0B1220] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-blue-400">
            {focusSection === 'process' ? 'Our Work Process' : 'Industries & Process'}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
            {focusSection === 'process'
              ? 'Structured Six-Step Delivery From Discovery to Support'
              : 'Digital Solutions Built Around How Your Industry Operates'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Whether you run a local restaurant or clinic in Bangladesh or an international
            business abroad, our workflow adapts to your operational goals.
          </p>
        </div>
      </section>

      {/* Target Industries */}
      {focusSection === 'industries' && (
        <section className="border-b border-slate-200 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                Target Industries
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0B1220] sm:text-3xl">
                How Digital Technology Helps Eight Core Industries
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {TARGET_INDUSTRIES.map((industry) => (
                <article
                  key={industry.name}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      {industry.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {industry.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                      {industry.solutions.map((sol) => (
                        <li key={sol} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                            aria-hidden="true"
                          />
                          <span>{sol}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                  >
                    <span>Discuss {industry.name} project</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6-Step Work Process */}
      <section className="bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                Our Work Process
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0B1220] sm:text-3xl">
                Six Disciplined Phases for Every Project
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>Start Step 1: Discovery</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {WORK_PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-[#0B1220]">
                  {item.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
