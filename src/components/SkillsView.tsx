import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { useSettings } from '../app/SettingsContext';
import { SKILL_GROUP_ORDER, SKILL_TABS, SKILLS_DATA } from '../data/skills';
import type { SkillCategory } from '../types';
import { GlassCard } from './ui/GlassCard';
import { SectionHeading } from './ui/SectionHeading';
import { SegmentedTabs } from './ui/SegmentedTabs';

export function SkillsView() {
  const { t, locale } = useSettings();
  const s = t.skills;
  const [tab, setTab] = useState<'all' | SkillCategory>('all');
  const [selectedId, setSelectedId] = useState(SKILLS_DATA[0]!.id);

  // Grup dihitung dari data: tambah skill = cukup edit data/skills.ts
  const groups = useMemo(
    () =>
      SKILL_GROUP_ORDER.filter((g) => tab === 'all' || g === tab).map((g) => ({
        id: g,
        skills: SKILLS_DATA.filter((skill) => skill.categories.includes(g)),
      })),
    [tab],
  );

  const selected = SKILLS_DATA.find((skill) => skill.id === selectedId) ?? SKILLS_DATA[0]!;

  return (
    <section className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-3.5 sm:gap-5 sm:px-6">
      <SectionHeading title={s.title} subtitle={s.subtitle} />

      <SegmentedTabs
        label={s.title}
        layoutId="skills-tab"
        value={tab}
        onChange={setTab}
        items={SKILL_TABS.map((id) => ({ id, label: s.tabs[id] }))}
      />

      <div className="grid grid-cols-1 items-stretch gap-3.5 sm:gap-5 lg:grid-cols-12">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={`grid content-start gap-3 sm:gap-4 lg:col-span-7 ${tab === 'all' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}
        >
          {groups.map((group) => (
            <GlassCard key={group.id} className="space-y-2 sm:p-5">
              <h2 className="font-video text-sm font-semibold text-white sm:text-base">{s.groups[group.id]}</h2>
              <ul className="list-[square] space-y-0.5 pl-4 text-xs marker:text-[#00f0ff] sm:space-y-1 sm:pl-5 sm:text-sm">
                {group.skills.map((skill) => {
                  const active = skill.id === selectedId;
                  return (
                    <li key={skill.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedId(skill.id)}
                        className={`block w-full cursor-pointer py-1 text-left transition-colors hover:text-[#00f0ff] sm:py-0.5 ${
                          active ? 'font-semibold text-[#00f0ff] underline underline-offset-4' : 'text-slate-200'
                        }`}
                      >
                        {skill.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </GlassCard>
          ))}
        </motion.div>

        <GlassCard className="flex flex-col justify-between sm:p-6 lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <div className="border-b border-white/10 pb-3">
                <p className="text-xs text-[#ff6ec7]">{selected.categories.map((c) => s.groups[c]).join(' · ')}</p>
                <h2 className="mt-0.5 font-video text-lg font-bold text-white sm:text-xl">{selected.name}</h2>
                <p className="mt-1 font-mono text-[11px] text-slate-400">{selected.ecosystem}</p>
              </div>
              <p className="mt-3.5 text-[13.5px] leading-relaxed text-slate-200 sm:mt-4 sm:text-sm">{selected.summary[locale]}</p>
              <div className="mt-4 sm:mt-5">
                <p className="text-xs font-semibold tracking-wide text-slate-300">{s.detailTitle}</p>
                <ul className="mt-2 list-[square] space-y-1 pl-5 text-[13px] text-slate-300 marker:text-[#ff2a85] sm:mt-2.5 sm:space-y-1.5 sm:text-sm">
                  {selected.useCases[locale].map((useCase) => (
                    <li key={useCase}>{useCase}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </GlassCard>
      </div>
    </section>
  );
}
