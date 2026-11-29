import { useState } from 'react';
import { Dumbbell, Globe, LayoutGrid } from 'lucide-react';

interface ProjectThumbProps {
  title: string;
  category: string;
  thumbnailUrl?: string;
  className?: string;
}

export function ProjectThumb({
  title,
  category,
  thumbnailUrl,
  className = 'aspect-[4/3] w-full',
}: ProjectThumbProps) {
  const [failed, setFailed] = useState(false);

  const hasValidImage = Boolean(thumbnailUrl && thumbnailUrl.trim()) && !failed;

  if (hasValidImage) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={thumbnailUrl}
          alt={`${title} — ${category} demonstration preview`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Intentional typographic + architectural SVG showcase for Gym Website (slot 7+) or fallback
  const isGym = category.toLowerCase().includes('gym');

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#0B1220] p-6 text-white ${className}`}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 400 300"
        fill="none"
      >
        <defs>
          <pattern id="grid-pattern" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" stroke="#60A5FA" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#grid-pattern)" />
        <circle cx="320" cy="70" r="90" stroke="#2563EB" strokeWidth="1.5" />
        <circle cx="320" cy="70" r="54" stroke="#93C5FD" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs text-blue-300">
        <span className="font-mono">{category}</span>
        {isGym ? (
          <Dumbbell className="h-4 w-4 text-blue-400" aria-hidden="true" />
        ) : (
          <LayoutGrid className="h-4 w-4 text-blue-400" aria-hidden="true" />
        )}
      </div>

      <div className="relative z-10 space-y-2.5">
        <div className="h-0.5 w-10 bg-[#2563EB]" />
        <p className="font-display text-lg font-bold leading-snug text-white">
          {title}
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Globe className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <span>Responsive Web Architecture</span>
        </div>
      </div>
    </div>
  );
}
