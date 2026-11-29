import { ArrowRight, CheckCircle2, Globe2, MapPin, ShieldCheck, Target, User } from 'lucide-react';
import type { AppRoute } from '../components/Navbar.tsx';
import { BUSINESS_IMPACT_POINTS, WHY_CHOOSE_POINTS } from '../data/defaults.ts';
import type { PublicSiteData } from '../types/agency.ts';

interface AboutPageProps {
  data: PublicSiteData;
  onNavigate: (path: AppRoute) => void;
}

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { about_content, business_info } = data.settings;

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="border-b border-slate-800 bg-[#0B1220] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-blue-400">About Us</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
            A Modern Digital Technology Agency Rooted in Sreemangal, Bangladesh
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {about_content.summary}
          </p>
        </div>
      </section>

      {/* Founder & Business Profile */}
      <section className="border-b border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#0B1220]">
                Our Story &amp; Agency Model
              </h2>
              <p className="text-base leading-relaxed text-slate-600">{about_content.summary}</p>
              <p className="text-base leading-relaxed text-slate-600">
                {about_content.extendedStory}
              </p>

              <div className="grid grid-cols-1 gap-5 pt-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6">
                  <Target className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-bold text-[#0B1220]">Our Mission</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {about_content.mission}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6">
                  <Globe2 className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-bold text-[#0B1220]">Our Vision</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {about_content.vision}
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Card */}
            <aside className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 space-y-5">
                <h3 className="font-display text-lg font-bold text-[#0B1220]">
                  Agency Profile
                </h3>
                <dl className="divide-y divide-slate-200 text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500">Business Name</dt>
                    <dd className="font-semibold text-[#0B1220] text-right">
                      {business_info.businessName}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500 flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      Founder
                    </dt>
                    <dd className="font-semibold text-[#0B1220] text-right">
                      {business_info.founder}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500">Business Type</dt>
                    <dd className="font-medium text-[#0B1220] text-right">
                      {business_info.businessType}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      Location
                    </dt>
                    <dd className="font-medium text-[#0B1220] text-right">
                      {business_info.location}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500">Operating Model</dt>
                    <dd className="font-medium text-[#0B1220] text-right">
                      {business_info.businessModel}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-slate-500">Target Markets</dt>
                    <dd className="font-medium text-[#0B1220] text-right">
                      {business_info.targetMarkets}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <span>Connect With Our Founder</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Core Values & Business Goals */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1220]">Core Values</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {about_content.coreValues.map((value, idx) => (
                <div
                  key={value.title}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0B1220]">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-bold text-[#0B1220]">Business Goals</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Practical milestones guiding Iconic Digital Services as an emerging technology
                startup.
              </p>
            </div>
            <div className="lg:col-span-7 space-y-3">
              {about_content.businessGoals.map((goal, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                  <p className="text-sm leading-relaxed text-slate-700">{goal}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us & Business Impact */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1220]">
              Why Choose Iconic Digital Services
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_POINTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#2563EB]" />
                    <h3 className="font-display text-sm font-bold text-[#0B1220]">{item.title}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-14">
            <h2 className="font-display text-2xl font-bold text-[#0B1220]">
              Long-Term Business Impact Vision
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Our commitment to regional skill growth and Bangladesh&apos;s digital economy.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {BUSINESS_IMPACT_POINTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#0B1220]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
