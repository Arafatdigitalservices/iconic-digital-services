import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import type { ContactInfo, ServiceItem } from '../types/agency.ts';

interface ContactPageProps {
  contactInfo: ContactInfo;
  services: ServiceItem[];
  prefillService?: string;
}

const BUDGET_OPTIONS = [
  'Under $300 / BDT 35,000',
  '$300 – $800 / BDT 35,000 – 95,000',
  '$800 – $2,000 / BDT 95,000 – 240,000',
  '$2,000+ / Enterprise Scope',
  'Not sure yet — Need consultation',
];

export function ContactPage({ contactInfo, services, prefillService }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [serviceRequired, setServiceRequired] = useState(
    prefillService || services[0]?.title || 'Website Design & Development'
  );
  const [projectBudget, setProjectBudget] = useState(BUDGET_OPTIONS[1]);
  const [projectDescription, setProjectDescription] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [formLoadedAt, setFormLoadedAt] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState<{
    id: number;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (prefillService) {
      setServiceRequired(prefillService);
    }
  }, [prefillService]);

  const whatsappClean = contactInfo.whatsapp.replace(/[^0-9]/g, '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (phoneNumber.trim() && !/^[0-9+\-\s()]{6,40}$/.test(phoneNumber.trim())) {
      setErrorMsg('Please enter a valid phone number or leave it blank.');
      return;
    }
    if (projectDescription.trim().length < 10) {
      setErrorMsg('Please describe your project details (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          businessName: businessName.trim(),
          phoneNumber: phoneNumber.trim(),
          serviceRequired,
          projectBudget,
          projectDescription: projectDescription.trim(),
          companyWebsite,
          formLoadedAt,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit inquiry.');
      }

      setSubmittedInfo({
        id: result.id ?? 1,
        message:
          result.message ||
          'Thank you for contacting Iconic Digital Services! Your inquiry has been successfully submitted. We will review your request and get back to you as soon as possible.',
      });
      setName('');
      setEmail('');
      setBusinessName('');
      setPhoneNumber('');
      setProjectDescription('');
      setFormLoadedAt(Date.now());
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to submit your inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="border-b border-slate-800 bg-[#0B1220] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-blue-400">Contact Us</p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
            Start Your Digital Project With Iconic Digital Services
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Tell us about your business and goals. We work directly with local businesses across
            Bangladesh and international clients worldwide.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Direct Contact Channels */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B1220]">
                    Direct Contact Channels
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">{contactInfo.responseNote}</p>
                </div>

                <div className="space-y-4 border-t border-slate-200 pt-5 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#0B1220]">Email</p>
                      <a
                        href={`mailto:${contactInfo.email}`}
                        className="text-slate-600 hover:text-[#2563EB] break-all"
                      >
                        {contactInfo.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MessageCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#0B1220]">WhatsApp</p>
                      <a
                        href={`https://wa.me/${whatsappClean}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 hover:text-[#2563EB] font-mono tabular-nums"
                      >
                        {contactInfo.whatsappDisplay || contactInfo.whatsapp}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#0B1220]">Location</p>
                      <p className="text-slate-600">{contactInfo.location}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                  <a
                    href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                      'Hello Iconic Digital Services, I would like to discuss a digital project.'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1220] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-blue-400" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                  <a
                    href={`mailto:${contactInfo.email}?subject=${encodeURIComponent(
                      'Project Inquiry - Iconic Digital Services'
                    )}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                    <span>Send Email</span>
                  </a>
                </div>
              </div>
            </aside>

            {/* Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#0B1220]">
                  Project Inquiry Form
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Share your requirements below and we will respond with a tailored plan.
                </p>

                {submittedInfo !== null && (
                  <div
                    role="status"
                    className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-semibold">Inquiry Confirmed · Reference #{submittedInfo.id}</p>
                      <p className="mt-1 text-emerald-800">{submittedInfo.message}</p>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  {/* Spam protection honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-company-website">Company Website</label>
                    <input
                      id="contact-company-website"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Email Address <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-business"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Business Name
                      </label>
                      <input
                        id="contact-business"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Restaurant, Resort, Clinic, or Brand"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Phone Number <span className="font-normal text-slate-500">(optional)</span>
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+880 1XXX-XXXXXX"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Service Interested In <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="contact-service"
                        value={serviceRequired}
                        onChange={(e) => setServiceRequired(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                        <option value="Multiple Services / Full Digital Package">
                          Multiple Services / Full Digital Package
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-budget"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Project Budget
                      </label>
                      <select
                        id="contact-budget"
                        value={projectBudget}
                        onChange={(e) => setProjectBudget(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-description"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Project Details / Message <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="contact-description"
                      rows={5}
                      required
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      placeholder="Describe your business, target audience, features you need, and preferred timeline..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
