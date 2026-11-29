import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import iconicMark from '../assets/iconic_mark.png';

export type AppRoute =
  | '/'
  | '/about'
  | '/services'
  | '/projects'
  | '/industries'
  | '/process'
  | '/contact'
  | '/admin'
  | '/admin/login'
  | '/privacy'
  | '/terms';

interface NavbarProps {
  currentPath: AppRoute;
  businessName: string;
  onNavigate: (path: AppRoute) => void;
}

const NAV_ITEMS: Array<{ label: string; path: AppRoute }> = [
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Projects', path: '/projects' },
  { label: 'Industries', path: '/industries' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar({ currentPath, businessName, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: AppRoute) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="flex items-center gap-2.5 text-[#0B1220] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          <img
            src={iconicMark}
            alt=""
            width={28}
            height={28}
            aria-hidden="true"
            className="h-7 w-7 shrink-0 rounded-md object-cover"
          />
          <span className="font-display text-base font-bold tracking-tight sm:text-lg">
            {businessName}
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${
                  isActive
                    ? 'text-[#2563EB] font-semibold'
                    : 'text-slate-600 hover:text-[#0B1220]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-[#2563EB]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Start Your Project
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                currentPath === '/' ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Home
            </a>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  currentPath === item.path
                    ? 'bg-blue-50 text-[#2563EB]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="/process"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/process');
              }}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                currentPath === '/process'
                  ? 'bg-blue-50 text-[#2563EB]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Work Process
            </a>
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="mt-2 w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Start Your Project
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
