import type { BusinessInfo, ContactInfo } from '../types/agency.ts';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  businessInfo: BusinessInfo;
  contactInfo: ContactInfo;
}

export function LegalPage({ mode, businessInfo, contactInfo }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-semibold text-[#2563EB]">Legal Documentation</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#0B1220]">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {businessInfo.businessName} · {businessInfo.location}
          </p>
        </div>

        {isPrivacy ? (
          <div className="space-y-6 text-sm leading-relaxed text-slate-700">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                1. Information We Collect
              </h2>
              <p>
                When you submit a project inquiry through our contact form, {businessInfo.businessName}{' '}
                collects your name, email address, business name, selected service, estimated budget,
                and project description strictly to respond to your consultation request.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                2. How We Use Information
              </h2>
              <p>
                We use inquiry details solely to prepare project proposals, communicate via email or
                WhatsApp at your request, and deliver agreed digital services. We never sell or rent
                client contact details to third parties.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                3. Data Security &amp; Contact
              </h2>
              <p>
                Form submissions are transmitted over encrypted connections and stored in access-controlled
                databases. To request deletion or updates to your submitted inquiry data, contact{' '}
                <a href={`mailto:${contactInfo.email}`} className="text-[#2563EB] underline">
                  {contactInfo.email}
                </a>
                .
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-6 text-sm leading-relaxed text-slate-700">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                1. Scope of Services
              </h2>
              <p>
                {businessInfo.businessName} provides website design and development, e-commerce
                platforms, AI-based web solutions, digital marketing, advertising campaign management,
                graphic design, AI UGC video creation, and automation workflows subject to mutually
                agreed written project proposals.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                2. Demonstration Projects
              </h2>
              <p>
                Portfolio items labeled “Demo Project” represent capability demonstrations and concept
                designs created by our studio. Final client deliverables are tailored to each client&apos;s
                requirements and brand assets.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                3. Project Communication &amp; Delivery
              </h2>
              <p>
                Project milestones follow our 6-step process (Discovery, Planning, Design,
                Development, Testing, and Delivery). Support terms and timelines are specified per
                client agreement. Questions may be directed to{' '}
                <a href={`mailto:${contactInfo.email}`} className="text-[#2563EB] underline">
                  {contactInfo.email}
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
