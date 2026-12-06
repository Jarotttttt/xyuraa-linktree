import { ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSettings } from '../app/SettingsContext';
import type { Project } from '../data/projects';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

const LINK_CLASS =
  'inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#00f0ff] hover:text-[#00f0ff] sm:min-h-0 sm:py-1.5';

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const { t, locale } = useSettings();
  const p = t.projects;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Fokus masuk ke dialog, Tab terkurung di dalamnya, Escape menutup, fokus dikembalikan saat tutup.
  useEffect(() => {
    if (!project) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!focusable?.length) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [project, onClose]);

  const placeholder = project ? !project.title.trim() : false;

  // Portal: elemen `fixed` di dalam parent ber-transform (animasi halaman) akan salah posisi.
  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
          onClick={onClose}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="cyber-glass max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-md p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#ff6ec7]">{p.categories[project.category]}</p>
                <h2 id="project-modal-title" className="mt-0.5 font-video text-lg font-bold text-white sm:text-xl">
                  {placeholder ? p.placeholderTitle : project.title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={p.close}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/15 text-slate-200 hover:border-[#00f0ff] hover:text-[#00f0ff] sm:min-h-0 sm:min-w-0 sm:p-1.5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-[13.5px] leading-relaxed text-slate-200 sm:text-sm">
              {placeholder ? p.placeholderHint : project.summary[locale] || p.placeholderSummary}
            </p>

            <p className="mt-4 text-xs font-semibold text-slate-300">{p.stackLabel}</p>
            <p className="mt-1 font-mono text-xs text-slate-400">{project.stack.join(' · ')}</p>

            {(project.repoUrl || project.demoUrl) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.repoUrl && (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
                    {p.repo} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
                    {p.demo} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
