import iconicMark from '../assets/iconic_mark.png';
import type { AppRoute } from './Navbar.tsx';
import type {
  BusinessInfo,
  ContactInfo,
  FooterContent,
  ServiceItem,
  SocialLinks,
} from '../types/agency.ts';

interface FooterProps {
  businessInfo: BusinessInfo;
  contactInfo: ContactInfo;
  footerContent: FooterContent;
  socialLinks: SocialLinks;
  services: ServiceItem[];
  onNavigate: (path: AppRoute) => void;
}

export function Footer({
  businessInfo,
  contactInfo,
  footerContent,
  socialLinks,
  services,
  onNavigate,
}: FooterProps) {
  const year = new Date().getFullYear();

  const socialItems = [
    { label: 'Facebook', href: socialLinks.facebook },
    { label: 'LinkedIn', href: socialLinks.linkedin },
    { label: 'Instagram', href: socialLinks.instagram },
    { label: 'GitHub', href: socialLinks.github },
    { label: 'X', href: socialLinks.x },
  ].filter((item) => item.href && item.href.startsWith('http'));

  return (
    <footer className="border-t border-slate-800 bg-[#0B1220] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <img
                src={iconicMark}
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
                className="h-7 w-7 shrink-0 rounded-md object-cover"
              />
              <span className="font-display text-lg font-bold tracking-tight">
                {businessInfo.businessName}
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              {footerContent.summary}
            </p>
            <div className="pt-1 text-xs text-slate-400 space-y-1">
              <p>
                Email:{' '}
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="text-slate-200 hover:text-white underline-offset-4 hover:underline"
                >
                  {contactInfo.email}
                </a>
              </p>
              <p>
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-200 hover:text-white underline-offset-4 hover:underline"
                >
                  {contactInfo.whatsappDisplay || contactInfo.whatsapp}
                </a>
              </p>
            </div>
          </div>

          {/* Services Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Services</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/services');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/services');
                  }}
                  className="font-medium text-blue-400 hover:text-blue-300"
                >
                  View all {services.length} services
                </a>
              </li>
            </ul>
          </div>

          {/* Portfolio & Agency Column */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Agency</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about');
                  }}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/projects"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/projects');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Portfolio
                </a>
              </li>
              <li>
                <a
                  href="/industries"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/industries');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Target Industries
                </a>
              </li>
              <li>
                <a
                  href="/process"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/process');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Work Process
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Legal Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Connect &amp; Legal</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-400">
              {socialItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <ul className="pt-3 space-y-2 text-sm text-slate-400">
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/privacy');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/terms');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admin');
                  }}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Admin Dashboard
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {footerContent.copyrightName || businessInfo.businessName}. All rights reserved.
          </p>
          <p>{footerContent.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
