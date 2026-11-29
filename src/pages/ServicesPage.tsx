import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { AppRoute } from '../components/Navbar.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';
import type { ServiceItem } from '../types/agency.ts';

interface ServicesPageProps {
  services: ServiceItem[];
  onNavigate: (path: AppRoute, prefillService?: string) => void;
}

export function ServicesPage({ services, onNavigate }: ServicesPageProps) {
  const [activeGroup, setActiveGroup] = useState<string>('All');

  const groups = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.categoryGroup)));
    return ['All', ...unique];
  }, [services]);

  const filteredServices = useMemo(() => {
    if (activeGroup === 'All') return services;
    return services.filter((s) => s.categoryGroup === activeGroup);
  }, [services, activeGroup]);

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="border-b border-slate-800 bg-[#0B1220] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-blue-400">Our Services</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
            Comprehensive Web, AI &amp; Digital Marketing Solutions
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Explore our specialized service lines designed to help restaurants, resorts, clinics,
            gyms, e-commerce shops, and international enterprises establish and scale online.
          </p>
        </div>
      </section>

      {/* Filter Bar + Service Sections */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Interactive Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-6">
            {groups.map((group) => {
              const selected = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setActiveGroup(group)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#0B1220] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          {/* Service Cards Grid */}
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-blue-300"
              >
                {service.imageUrl && (
                  <div className="aspect-[16/7] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                    <img
                      src={service.imageUrl}
                      alt={service.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="font-mono text-xs font-semibold text-[#2563EB]">
                          {service.code}. {service.categoryGroup}
                        </p>
                        <h2 className="font-display text-xl font-bold text-[#0B1220]">
                          {service.title}
                        </h2>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                        <ServiceIcon iconKey={service.iconKey} className="h-5 w-5" />
                      </div>
                    </div>

                    <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">
                      {service.shortDescription}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {service.fullDescription}
                    </p>

                    {service.deliverables.length > 0 && (
                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <h3 className="font-display text-xs font-semibold tracking-wide text-slate-500">
                          Included Scope
                        </h3>
                        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {service.deliverables.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-2 text-sm text-slate-700"
                            >
                              <Check
                                className="h-4 w-4 shrink-0 text-[#2563EB]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                    <span className="text-xs font-medium text-slate-600">
                      {service.pricing ? service.pricing : 'Custom project scope'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('/contact', service.title)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                    >
                      <span>Request This Service</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
