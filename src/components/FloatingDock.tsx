import { Code2, Eye, FolderGit2, Globe, Home, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { useSettings } from '../app/SettingsContext';
import type { View } from '../app/useHashView';

interface FloatingDockProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const NAV_ICONS = { home: Home, skills: Code2, projects: FolderGit2, contact: Mail } as const;
const NAV_ORDER: View[] = ['home', 'skills', 'projects', 'contact'];

const BTN_BASE =
  'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-sm border text-[10px] leading-none font-medium transition-colors sm:min-h-0 sm:text-xs';
const BTN_IDLE = 'border-white/15 bg-[#06070d]/70 text-slate-200';

export function FloatingDock({ activeView, onNavigate }: FloatingDockProps) {
  const { t, locale, setLocale, highContrast, toggleContrast } = useSettings();

  return (
    <div className="relative z-30 mx-auto flex w-full shrink-0 justify-center px-2 pt-1.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:w-fit sm:px-0 sm:pt-2 sm:pb-4">
      <nav
        aria-label="Primary"
        className="cyber-glass flex w-full max-w-[440px] flex-row items-center justify-between gap-1 rounded-md px-1.5 py-1.5 sm:w-fit sm:max-w-[96vw] sm:justify-start sm:gap-2.5 sm:px-4 sm:py-2"
      >
        <div className="flex flex-1 flex-row items-center gap-1 sm:flex-initial sm:gap-2">
          {NAV_ORDER.map((id) => {
            const Icon = NAV_ICONS[id];
            const active = activeView === id;
            const label = t.nav[id];
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`${BTN_BASE} relative flex-1 flex-col gap-0.5 whitespace-nowrap px-1.5 py-1 sm:flex-initial sm:flex-row sm:gap-1.5 sm:px-3 sm:py-1.5 ${
                  active ? 'border-[#00f0ff]/80 text-[#00f0ff]' : `${BTN_IDLE} hover:border-[#00f0ff]/60 hover:text-[#00f0ff]`
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dock-active"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-sm bg-[#00f0ff]/15 shadow-[inset_0_0_10px_rgba(0,240,255,0.18)]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="relative z-10 max-w-[56px] truncate sm:max-w-none">{label}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="mx-0.5 h-7 w-px shrink-0 bg-white/20 sm:h-6" aria-hidden="true" />

        <div className="flex flex-row items-center gap-1 sm:gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setLocale(locale === 'id' ? 'en' : 'id')}
            aria-label={t.controls.language}
            title={t.controls.language}
            className={`${BTN_BASE} ${BTN_IDLE} min-w-[44px] flex-col gap-0.5 px-1.5 py-1 hover:border-[#00f0ff]/60 hover:text-[#00f0ff] sm:min-w-0 sm:flex-row sm:gap-1.5 sm:px-2.5 sm:py-1.5`}
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#00f0ff]" aria-hidden="true" />
            <span className="font-mono uppercase">{locale}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={toggleContrast}
            aria-pressed={highContrast}
            aria-label={t.controls.fxTooltip}
            title={highContrast ? t.controls.fxContrast : t.controls.fxFull}
            className={`${BTN_BASE} min-w-[44px] p-1.5 sm:min-w-0 ${
              highContrast
                ? 'border-[#ff2a85] bg-[#ff2a85]/20 text-[#ff85b3]'
                : `${BTN_IDLE} hover:border-[#ff2a85]/60 hover:text-[#ff6ec7]`
            }`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </nav>
    </div>
  );
}
