import { useMemo, useState } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { ProjectThumb } from '../components/ProjectThumb.tsx';
import type { ProjectItem } from '../types/agency.ts';

interface ProjectsPageProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsPage({ projects, onSelectProject }: ProjectsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="border-b border-slate-800 bg-[#0B1220] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wide text-blue-400">
            Projects &amp; Portfolio
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
            Demonstration Concepts Across Key Business Categories
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Explore our portfolio showcase. Demonstration builds are clearly marked as Demo Projects
            to maintain complete transparency while illustrating what we build for clients.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Transparency Notice */}
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-sm text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <p>
              <strong>Transparency Notice:</strong> Items labeled{' '}
              <span className="font-semibold text-[#2563EB]">Demo Project</span> are concept
              demonstrations built to showcase layout quality, features, and industry capabilities.
            </p>
          </div>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2 pb-8 border-b border-slate-200">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0B1220] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Projects Grid */}
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              No projects match this category yet.
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-blue-300"
                >
                  <ProjectThumb
                    title={project.title}
                    category={project.category}
                    thumbnailUrl={project.thumbnailUrl}
                  />

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#2563EB]">
                          {project.isDemo ? project.demoLabel || 'Demo Project' : 'Client Project'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                      </div>

                      <h2 className="mt-2 font-display text-lg font-bold text-[#0B1220]">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                      >
                        <span>View Project</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
