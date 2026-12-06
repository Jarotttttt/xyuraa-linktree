import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useSettings } from './app/SettingsContext';
import { useHashView, type View } from './app/useHashView';
import { ContactView } from './components/ContactView';
import { CyberCityCanvas } from './components/CyberCity/CyberCityCanvas';
import { FloatingDock } from './components/FloatingDock';
import { HomeView } from './components/HomeView';
import { ProjectsView } from './components/ProjectsView';
import { SkillsView } from './components/SkillsView';

const variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 26, y: 8, scale: 0.985 }),
  center: { opacity: 1, x: 0, y: 0, scale: 1 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -26, y: -6, scale: 0.985 }),
};

export default function App() {
  const { t, highContrast } = useSettings();
  const { view, direction, navigate } = useHashView();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    document.title = view === 'home' ? 'Xyuraa — Developer Portfolio' : `${t.nav[view]} — Xyuraa`;
  }, [view, t]);

  const screens: Record<View, ReactNode> = {
    home: <HomeView onNavigate={navigate} />,
    skills: <SkillsView />,
    projects: <ProjectsView />,
    contact: <ContactView />,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={`relative isolate z-0 flex h-dvh w-screen flex-col overflow-hidden text-slate-100 ${highContrast ? 'high-contrast-mode' : ''}`}>
        <CyberCityCanvas highContrast={highContrast} />

        <main
          ref={mainRef}
          className="relative z-10 flex min-h-0 flex-1 items-start justify-center overflow-x-hidden overflow-y-auto overscroll-y-contain pt-3 pb-3 sm:items-center sm:pt-5 sm:pb-4"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={view}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="my-auto w-full py-1 sm:py-0"
            >
              {screens[view]}
            </motion.div>
          </AnimatePresence>
        </main>

        <FloatingDock activeView={view} onNavigate={navigate} />
      </div>
    </MotionConfig>
  );
}
