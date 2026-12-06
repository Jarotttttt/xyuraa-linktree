import { ArrowRight, Check, FolderCode, Mail } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '../app/SettingsContext';
import { useClipboard } from '../app/useClipboard';
import type { View } from '../app/useHashView';
import avatarUrl from '../assets/images/avatar.webp';
import { SITE } from '../data/site';
import { GithubIcon, InstagramIcon, TelegramIcon, TiktokIcon, YoutubeIcon } from './ui/BrandIcons';
import { GlassCard } from './ui/GlassCard';
import { RichText } from './ui/RichText';

const ICON_BTN =
  'cyber-glass inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md p-2 text-slate-200 transition-colors sm:min-h-0 sm:min-w-0';

const SOCIALS = [
  { name: 'GitHub', href: SITE.github.url, icon: GithubIcon, hover: 'hover:border-[#00f0ff] hover:text-[#00f0ff]' },
  { name: 'YouTube', href: SITE.youtube.url, icon: YoutubeIcon, hover: 'hover:border-[#ff2a85] hover:text-[#ff2a85]' },
  { name: 'Instagram', href: SITE.instagram.url, icon: InstagramIcon, hover: 'hover:border-[#ff6ec7] hover:text-[#ff6ec7]' },
  { name: 'TikTok', href: SITE.tiktok.url, icon: TiktokIcon, hover: 'hover:border-[#00f0ff] hover:text-[#00f0ff]' },
] as const;

export function HomeView({ onNavigate }: { onNavigate: (view: View) => void }) {
  const { t } = useSettings();
  const { copiedKey, copy } = useClipboard();
  const [imgFailed, setImgFailed] = useState(false);
  const h = t.home;

  return (
    <section className="mx-auto flex w-full max-w-[840px] flex-col gap-3 px-3.5 sm:gap-4 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <div className="relative aspect-square size-24 overflow-hidden rounded-full border-4 border-[#00f0ff]/65 bg-[#120b28] shadow-[0_0_28px_rgba(0,240,255,0.28)] sm:size-28 md:size-32">
          {imgFailed ? (
            <div className="flex size-full items-center justify-center bg-gradient-to-br from-[#0b1024] via-[#170c2e] to-[#080a14]">
              <span className="font-display text-lg font-bold text-[#00f0ff]">{SITE.name}</span>
            </div>
          ) : (
            <img
              src={avatarUrl}
              alt={h.avatarAlt}
              width={256}
              height={256}
              decoding="async"
              onError={() => setImgFailed(true)}
              className="pixelated block size-full object-cover object-center"
            />
          )}
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#00f0ff] drop-shadow-[0_0_20px_rgba(0,240,255,0.42)] sm:mt-2.5 sm:text-3xl md:text-4xl">
          {h.greeting}
        </h1>
        <p className="mt-1 font-mono text-[11px] text-slate-300 sm:text-xs">{h.kicker}</p>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:mt-3">
          {SOCIALS.map(({ name, href, icon: Icon, hover }) => (
            <a key={name} href={href} target="_blank" rel="noreferrer" title={name} aria-label={name} className={`${ICON_BTN} ${hover}`}>
              <Icon className="h-4 w-4" />
            </a>
          ))}

          <button
            type="button"
            onClick={() => copy('telegram', SITE.telegram)}
            title={`Telegram (${SITE.telegram})`}
            aria-label={`${t.contact.copyTelegram}: ${SITE.telegram}`}
            className={`${ICON_BTN} hover:border-[#00f0ff] hover:text-[#00f0ff]`}
          >
            {copiedKey === 'telegram' ? (
              <>
                <Check className="h-4 w-4 text-[#00f0ff]" aria-hidden="true" />
                <span className="font-mono text-[11px] text-[#00f0ff]" role="status">
                  {t.contact.copied}
                </span>
              </>
            ) : (
              <TelegramIcon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            title={t.nav.contact}
            aria-label={t.nav.contact}
            className={`${ICON_BTN} hover:border-[#c084fc] hover:text-[#c084fc]`}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <GlassCard className="space-y-2 text-[13.5px] leading-relaxed text-slate-200 sm:space-y-2.5 sm:text-[14.5px]">
        {h.bio.map((paragraph, i) => (
          <p key={i}>
            <RichText content={paragraph} />
          </p>
        ))}
      </GlassCard>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <GlassCard className="flex flex-col justify-between gap-2">
          <div>
            <h2 className="font-video text-base font-semibold text-[#00f0ff] sm:text-lg">{h.focusTitle}</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-200 sm:text-sm">{h.focusText}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 self-start font-video text-sm font-medium text-[#ff6ec7] underline underline-offset-4 transition-colors hover:text-[#00f0ff] sm:min-h-0"
          >
            <FolderCode className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{h.projectsCta}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </GlassCard>

        <GlassCard className="space-y-2">
          <h2 className="font-video text-base font-semibold text-[#00f0ff] sm:text-lg">{h.extraTitle}</h2>
          <ul className="list-[square] space-y-1 pl-5 text-[13.5px] text-slate-200 marker:text-[#ff2a85] sm:pl-6 sm:text-sm">
            {h.extraItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </section>
  );
}
