import { motion } from 'motion/react';

interface SegmentedTabsProps<T extends string> {
  label: string;
  items: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
  /** Harus unik per instance agar animasi indikator tidak saling bertabrakan. */
  layoutId: string;
}

/** Filter kategori. Memakai aria-pressed (bukan role=tab) karena tidak ada tabpanel terkait. */
export function SegmentedTabs<T extends string>({ label, items, value, onChange, layoutId }: SegmentedTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center justify-center gap-1.5">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={`relative min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00f0ff] sm:min-h-0 ${
              active
                ? 'border-[#00f0ff]/80 text-[#00f0ff]'
                : 'border-white/15 bg-[#0b0e1c]/80 text-slate-300 hover:border-white/30 hover:text-white'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-sm bg-[#00f0ff]/15"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
