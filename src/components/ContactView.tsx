import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useSettings } from '../app/SettingsContext';
import { useClipboard } from '../app/useClipboard';
import { SITE } from '../data/site';
import { canSendDirect, sendMessage } from '../lib/sendMessage';
import { buildMailto, isValidContact } from '../lib/validateContact';
import { InstagramIcon, TiktokIcon, YoutubeIcon } from './ui/BrandIcons';
import { GlassCard } from './ui/GlassCard';
import { SectionHeading } from './ui/SectionHeading';

const SOCIALS = [
  { name: 'YouTube', ...SITE.youtube, icon: YoutubeIcon, hover: 'hover:border-[#ff2a85] hover:text-[#ff2a85]' },
  { name: 'Instagram', ...SITE.instagram, icon: InstagramIcon, hover: 'hover:border-[#ff6ec7] hover:text-[#ff6ec7]' },
  { name: 'TikTok', ...SITE.tiktok, icon: TiktokIcon, hover: 'hover:border-[#00f0ff] hover:text-[#00f0ff]' },
] as const;

const FIELD =
  'mt-1 w-full rounded-sm border border-white/15 bg-[#06070d]/85 px-3 py-2.5 text-base text-white placeholder-slate-500 focus:border-[#00f0ff] focus:outline-none sm:py-2 sm:text-sm';
const COPY_BTN =
  'inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors sm:min-h-0 sm:py-1';

export function ContactView() {
  const { t } = useSettings();
  const c = t.contact;
  const { copiedKey, copy } = useClipboard(2200);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'invalid' | 'ready' | 'sending' | 'sent' | 'error'>('idle');

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidContact(form)) return setStatus('invalid');
    if (!canSendDirect) return setStatus('ready'); // tanpa endpoint: siapkan mailto
    setStatus('sending');
    const result = await sendMessage(form, honeypot);
    if (result === 'sent') setForm({ name: '', email: '', message: '' });
    setStatus(result);
  };

  const mailto = buildMailto(SITE.email, form);
  const mailLink = (
    <a href={mailto} className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm bg-[#00f0ff] px-3 py-1 font-semibold text-[#06070d] hover:bg-[#33f3ff] sm:min-h-0">
      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{c.openMail}</span>
    </a>
  );

  const copyRows = [
    { key: 'email', label: 'Email', value: SITE.email, action: c.copyEmail, hover: 'hover:border-[#00f0ff] hover:text-[#00f0ff]' },
    { key: 'telegram', label: 'Telegram', value: SITE.telegram, action: c.copyTelegram, hover: 'hover:border-[#ff2a85] hover:text-[#ff2a85]' },
  ];

  return (
    <section className="mx-auto flex w-full max-w-[920px] flex-col gap-4 px-3.5 sm:gap-5 sm:px-6">
      <SectionHeading title={c.title} subtitle={c.subtitle} />

      <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12">
        <GlassCard className="flex flex-col justify-between rounded-sm sm:p-6 lg:col-span-5">
          <div>
            <h2 className="font-video text-base font-semibold text-white">{c.channels}</h2>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {SOCIALS.map(({ name, handle, url, icon: Icon, hover }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-sm border border-white/15 bg-black/45 px-1.5 py-2.5 text-center text-slate-200 transition-colors ${hover}`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-medium">{name}</span>
                  <span className="inline-flex max-w-full items-center gap-0.5 font-mono text-[10px] text-slate-400">
                    <span className="truncate">{handle}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-3.5 space-y-2.5">
              {copyRows.map((row) => (
                <div key={row.key} className="rounded-sm border border-white/15 bg-black/40 px-3.5 py-2.5">
                  <p className="text-[11px] text-slate-400">{row.label}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs text-white">{row.value}</span>
                    <button type="button" onClick={() => copy(row.key, row.value)} className={`${COPY_BTN} ${row.hover}`}>
                      {copiedKey === row.key ? (
                        <Check className="h-3 w-3 text-[#00f0ff]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{copiedKey === row.key ? c.copied : row.action}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <a href={SITE.github.url} target="_blank" rel="noreferrer" className="mt-4 font-mono text-[11px] text-slate-400 hover:text-[#00f0ff]">
            {SITE.github.handle}
          </a>
        </GlassCard>

        <GlassCard className="rounded-sm sm:p-6 lg:col-span-7">
          <h2 className="font-video text-base font-semibold text-white">{c.formTitle}</h2>
          <form onSubmit={onSubmit} className="mt-3.5 space-y-3" noValidate>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">{c.nameLabel}</label>
                <input id="contact-name" type="text" autoComplete="name" value={form.name} onChange={update('name')} placeholder={c.namePlaceholder} className={FIELD} />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">{c.emailLabel}</label>
                <input id="contact-email" type="email" autoComplete="email" value={form.email} onChange={update('email')} placeholder={c.emailPlaceholder} className={FIELD} />
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">{c.messageLabel}</label>
              <textarea id="contact-message" rows={3} value={form.message} onChange={update('message')} placeholder={c.messagePlaceholder} className={FIELD} />
            </div>

            {/* honeypot anti-spam: tersembunyi dari manusia */}
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden="true" />

            <div aria-live="polite">
              {status === 'invalid' && (
                <p className="rounded-sm border border-[#ff2a85]/50 bg-[#ff2a85]/10 px-3 py-2 text-xs text-[#ff85b3]">{c.validationError}</p>
              )}
              {status === 'sent' && (
                <p className="rounded-sm border border-[#00f0ff]/45 bg-[#00f0ff]/10 px-3.5 py-2 text-xs text-[#00f0ff]">{c.sentOk}</p>
              )}
              {status === 'error' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#ff2a85]/50 bg-[#ff2a85]/10 px-3.5 py-2 text-xs text-[#ff85b3]">
                  <span>{c.sendError}</span>
                  {mailLink}
                </div>
              )}
              {status === 'ready' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#00f0ff]/45 bg-[#00f0ff]/10 px-3.5 py-2 text-xs text-[#00f0ff]">
                  <span>{c.success}</span>
                  {mailLink}
                </div>
              )}
            </div>

            <button type="submit" disabled={status === 'sending'} className="disabled:cursor-wait disabled:opacity-60 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#00f0ff] px-4 py-2 text-xs font-semibold text-[#06070d] transition-colors hover:bg-[#33f3ff] sm:min-h-0 sm:w-auto">
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{status === 'sending' ? c.sending : canSendDirect ? c.send : c.submit}</span>
            </button>
          </form>
        </GlassCard>
      </div>
    </section>
  );
}
