interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  tone?: 'cyan' | 'pink';
}

export function SectionHeading({ title, subtitle, tone = 'cyan' }: SectionHeadingProps) {
  const color =
    tone === 'pink'
      ? 'text-[#ff6ec7] drop-shadow-[0_0_20px_rgba(255,42,133,0.35)]'
      : 'text-[#00f0ff] drop-shadow-[0_0_20px_rgba(0,240,255,0.35)]';
  return (
    <div className="text-center">
      <h1 className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${color}`}>{title}</h1>
      {subtitle && <p className="mx-auto mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">{subtitle}</p>}
    </div>
  );
}
