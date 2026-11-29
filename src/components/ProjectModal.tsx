import { ArrowRight, CheckCircle2, ExternalLink, X } from 'lucide-react';
import { ProjectThumb } from './ProjectThumb.tsx';
import type { ProjectItem } from '../types/agency.ts';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onRequestSimilar: (project: ProjectItem) => void;
}

export function ProjectModal({ project, onClose, onRequestSimilar }: ProjectModalProps) {
  if (!project) return null;

  const hasSafeDemoLink =
    Boolean(project.demoLink) &&
    (project.demoLink.startsWith('https://') || project.demoLink.startsWith('http://'));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220]/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close project preview"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-slate-700 border border-slate-200 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>

        <ProjectThumb
          title={project.title}
          category={project.category}
          thumbnailUrl={project.thumbnailUrl}
          className="aspect-[16/9] w-full"
        />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className="text-[#2563EB] font-semibold">
                {project.isDemo ? project.demoLabel || 'Demo Project' : 'Client Project'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
            </div>
            <h2
              id="project-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[#0B1220]"
            >
              {project.title}
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            {project.description}
          </p>

          {project.previewNotes && (
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 text-sm leading-relaxed text-slate-700">
              <p className="font-semibold text-[#0B1220] mb-1">Concept Overview</p>
              <p>{project.previewNotes}</p>
            </div>
          )}

          {project.highlights.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold text-[#0B1220]">
                Key Features Demonstrated
              </h3>
              <ul className="space-y-2">
                {project.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              {project.isDemo
                ? 'This is a demonstration concept showcasing our design and engineering capabilities.'
                : 'Delivered by Iconic Digital Services.'}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {hasSafeDemoLink && (
                <a
                  href={project.demoLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <span>Live Preview</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onRequestSimilar(project)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                <span>Build Similar Solution</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
