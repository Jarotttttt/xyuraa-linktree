import { ArrowUpRight, FolderCode } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { useSettings } from '../app/SettingsContext';
import { PROJECTS, type Project } from '../data/projects';
import type { ProjectCategory } from '../types';
import { ProjectModal } from './ProjectModal';
import { GlassCard } from './ui/GlassCard';
import { SectionHeading } from './ui/SectionHeading';
import { SegmentedTabs } from './ui/SegmentedTabs';

const FILTERS = ['all', 'web', 'mobile', 'automation', 'bots'] as const;

export function ProjectsView() {
  const { t, locale } = useSettings();
  const p = t.projects;
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const [selected, setSelected] = useState<Project | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  const visible = filter === 'all' ? PROJECTS : PROJECTS.filter((item) => item.category === filter);

  return (
    <section className="mx-auto flex w-full max-w-[900px] flex-col gap-4 px-3.5 sm:gap-5 sm:px-6">
      <SectionHeading title={p.title} subtitle={p.subtitle} tone="pink" />

      <SegmentedTabs
        label={p.title}
        layoutId="projects-filter"
        value={filter}
        onChange={setFilter}
        items={FILTERS.map((id) => ({ id, label: p.filters[id] }))}
      />

      <motion.div
        key={filter}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2"
      >
        {visible.map((project, index) => {
          const placeholder = !project.title.trim();
          const status = placeholder ? p.placeholderStatus : project.status ? p.statuses[project.status] : null;
          return (
            <GlassCard
              as="article"
              key={project.id}
              className="group flex flex-col justify-between rounded-sm transition-colors duration-150 hover:border-[#00f0ff]/65"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums text-[#00f0ff]">{String(index + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{p.categories[project.category]}</span>
                  </div>
                  {status && <span className={placeholder ? 'text-[#ff2a85]' : 'text-[#00f0ff]'}>{status}</span>}
                </div>

                <div className="mt-3 flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/15 bg-white/5 text-[#00f0ff]">
                    <FolderCode className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="font-video text-base font-semibold text-white transition-colors group-hover:text-[#00f0ff] sm:text-lg">
                    {placeholder ? p.placeholderTitle : project.title}
                  </h2>
                </div>

                <p className="mt-2.5 text-[13px] leading-relaxed text-slate-300 sm:text-sm">
                  {project.summary[locale].trim() || p.placeholderSummary}
                </p>
              </div>

              <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
                <p className="font-mono text-[11px] text-slate-400">{project.stack.join(' · ')}</p>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#00f0ff] hover:text-[#00f0ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00f0ff] sm:min-h-0 sm:w-auto sm:py-1.5"
                >
                  <span>{p.open}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </GlassCard>
          );
        })}
      </motion.div>

      <ProjectModal project={selected} onClose={closeModal} />
    </section>
  );
}
