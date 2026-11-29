import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe,
  Layers,
  Mail,
  MessageCircle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { AppRoute } from '../components/Navbar.tsx';
import { ProjectThumb } from '../components/ProjectThumb.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';
import {
  BUSINESS_IMPACT_POINTS,
  TARGET_INDUSTRIES,
  WHY_CHOOSE_POINTS,
  WORK_PROCESS_STEPS,
} from '../data/defaults.ts';
import type { ProjectItem, PublicSiteData } from '../types/agency.ts';

interface HomePageProps {
  data: PublicSiteData;
  onNavigate: (path: AppRoute, prefillService?: string) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function HomePage({ data, onNavigate, onSelectProject }: HomePageProps) {
  const { settings, services, projects, testimonials } = data;
  const { hero_content, about_content, business_info, contact_info } = settings;
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredServices = services.slice(0, 6);
  const featuredProjects = projects.slice(0, 3);
  const whatsappClean = contact_info.whatsapp.replace(/[^0-9]/g, '');

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        {/* Subtle Architectural Grid & Cobalt Ambient Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(30,64,175,0.14),transparent_50%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center space-y-6 lg:col-span-6"
            >
              <p className="text-xs font-medium tracking-wide text-blue-300 sm:text-sm">
                {hero_content.eyebrow}
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
                {hero_content.headline}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {hero_content.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                >
                  <span>{hero_content.primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {hero_content.secondaryCtaLabel}
                </button>
              </div>
            </motion.div>

            {/* Right Visual Showcase with Glassmorphism Floating Service Cards */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col justify-center lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-2xl lg:h-full min-h-[320px]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_agency_studio_1795964316730.jpg"
                    alt="Iconic Digital Services digital engineering and AI workspace"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col justify-between bg-gradient-to-br from-[#0B1220] via-slate-900 to-[#1E3A8A]/50 p-8">
                    <Globe className="h-10 w-10 text-blue-400" />
                    <p className="font-display text-xl font-semibold text-white">
                      Web Engineering · AI Automation · Digital Growth
                    </p>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/25 to-transparent"
                />

                {/* Glassmorphism Floating Service Cards */}
                <div className="relative z-10 grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:p-5 lg:absolute lg:inset-x-0 lg:bottom-0">
                  <div className="rounded-lg border border-white/15 bg-[#0B1220]/75 p-3.5 backdrop-blur-md">
                    <div className="flex items-center gap-2 text-blue-300">
                      <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-display text-xs font-semibold text-white">
                        Web &amp; E-Commerce
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-snug text-slate-300">
                      Responsive business, resort, clinic &amp; store builds.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/15 bg-[#0B1220]/75 p-3.5 backdrop-blur-md">
                    <div className="flex items-center gap-2 text-blue-300">
                      <Cpu className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-display text-xs font-semibold text-white">
                        AI Web Solutions
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-snug text-slate-300">
                      Workflow automation &amp; AI-assisted customer flows.
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/15 bg-[#0B1220]/75 p-3.5 backdrop-blur-md">
                    <div className="flex items-center gap-2 text-blue-300">
                      <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-display text-xs font-semibold text-white">
                        Growth Marketing
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-snug text-slate-300">
                      Google Ads, Meta campaigns &amp; AI UGC video.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 4-Column Trust Strip Below Hero */}
        <div className="border-t border-white/10 bg-[#0F172A]/80">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-white/10 px-4 sm:grid-cols-2 sm:divide-y-0 sm:divide-x sm:px-6 lg:grid-cols-4 lg:px-8">
            <div className="py-5 sm:px-5 first:sm:pl-0">
              <p className="font-display text-sm font-semibold text-white">Founder-Led Studio</p>
              <p className="mt-1 text-xs text-slate-400">
                Direct collaboration with {business_info.founder}
              </p>
            </div>
            <div className="py-5 sm:px-5">
              <p className="font-display text-sm font-semibold text-white">Local &amp; Global Scope</p>
              <p className="mt-1 text-xs text-slate-400">{business_info.targetMarkets}</p>
            </div>
            <div className="py-5 sm:px-5">
              <p className="font-display text-sm font-semibold text-white">Full-Stack &amp; AI Ready</p>
              <p className="mt-1 text-xs text-slate-400">
                Modern websites, automation &amp; digital ads
              </p>
            </div>
            <div className="py-5 sm:px-5 last:sm:pr-0">
              <p className="font-display text-sm font-semibold text-white">Honest Startup Model</p>
              <p className="mt-1 text-xs text-slate-400">
                Lean delivery without inflated agency overhead
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SNAPSHOT */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                About {business_info.businessName}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl [text-wrap:balance]">
                Built in Sreemangal for Businesses Everywhere
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-base leading-relaxed text-slate-600">{about_content.summary}</p>
              <p className="text-base leading-relaxed text-slate-600">
                {about_content.extendedStory}
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  <span>Read our mission &amp; vision</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-500">{business_info.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE SERVICES BENTO GRID */}
      <section className="bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                Core Capabilities
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl [text-wrap:balance]">
                Ten Integrated Digital &amp; AI Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>Explore all {services.length} services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <div
                key={service.id}
                className={`group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:border-blue-300 ${
                  index === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                      0{index + 1}. {service.categoryGroup}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                      <ServiceIcon iconKey={service.iconKey} className="h-4 w-4" />
                    </div>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold text-[#0B1220]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.shortDescription}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                  <span className="text-slate-500">
                    {service.deliverables.slice(0, 2).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact', service.title)}
                    className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
                  >
                    Inquire
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED DEMO PORTFOLIO */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                Portfolio Showcase
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl [text-wrap:balance]">
                Industry-Focused Demo Projects
              </h2>
              <p className="text-sm text-slate-600">
                Demonstration concepts illustrating our engineering and design approach across key
                business categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/projects')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>View all {projects.length} projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-150 hover:border-blue-300"
              >
                <ProjectThumb
                  title={project.title}
                  category={project.category}
                  thumbnailUrl={project.thumbnailUrl}
                />

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#2563EB]">
                        {project.isDemo ? project.demoLabel || 'Demo Project' : 'Project'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-[#0B1220]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1220] hover:text-[#2563EB]"
                    >
                      <span>View Project</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TARGET INDUSTRIES & WORK PROCESS */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Industries */}
          <div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                  Target Industries
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl [text-wrap:balance]">
                  Tailored Digital Systems for Eight Core Sectors
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/industries')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                <span>See industry solutions</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TARGET_INDUSTRIES.map((industry) => (
                <div
                  key={industry.name}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#0B1220]">
                    {industry.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {industry.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 6-Step Work Process */}
          <div className="border-t border-slate-200 pt-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                  Our Work Process
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl [text-wrap:balance]">
                  Six Clear Steps from Discovery to Launch
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/process')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                <span>Detailed workflow</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {WORK_PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                    Step {item.step}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0B1220]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US & BUSINESS IMPACT (Dark Navy Focal Section) */}
      <section className="bg-[#0B1220] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-blue-400">
                Why Choose Iconic Digital Services
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                Practical Engineering Designed for Real Business Growth
              </h2>
              <p className="text-sm leading-relaxed text-slate-400">
                As a lean, founder-led digital agency, we combine responsive design, AI workflows,
                and attentive client support at transparent pricing.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              {WHY_CHOOSE_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-white/10 bg-white/5 p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                    <h3 className="font-display text-sm font-semibold text-white">
                      {point.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {point.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-14">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-blue-400">
                Business Impact Vision
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                Building Digital Capability in Sreemangal &amp; Beyond
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {BUSINESS_IMPACT_POINTS.map((impact) => (
                <div
                  key={impact.title}
                  className="rounded-xl border border-white/10 bg-slate-900/60 p-5"
                >
                  <Layers className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-sm font-semibold text-white">
                    {impact.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {impact.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS (Rendered only when real admin-published testimonials exist) */}
      {testimonials.length > 0 && (
        <section className="border-b border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                Client Feedback
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl">
                Verified Partner Perspectives
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-6"
                >
                  <p className="text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                  <footer className="mt-4 pt-4 border-t border-slate-200 text-xs">
                    <p className="font-semibold text-[#0B1220]">{t.authorName}</p>
                    <p className="text-slate-500">
                      {[t.authorRole, t.company].filter(Boolean).join(' · ')}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. CONVERSION & DIRECT CONTACT STRIP */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-8 sm:p-12">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
                  Ready to Build
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl [text-wrap:balance]">
                  Start a Website, AI Solution, or Campaign With Us
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Share your business goals and receive a clear project scope from{' '}
                  {business_info.founder}. {contact_info.responseNote}.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                    No obligation discovery scope
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                    Local &amp; international client support
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col xl:flex-row lg:justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`mailto:${contact_info.email}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap"
                >
                  <Mail className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
