import type { ContactForm } from './validateContact';

const formId = import.meta.env.VITE_FORMSPREE_ID?.trim();

/** true bila endpoint Formspree dikonfigurasi lewat VITE_FORMSPREE_ID; kalau tidak, form memakai mailto. */
export const canSendDirect = Boolean(formId);

export async function sendMessage(form: ContactForm, honeypot: string): Promise<'sent' | 'error'> {
  if (!formId) return 'error';
  try {
    const res = await fetch(`https://formspree.io/f/${formId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim(), _gotcha: honeypot }),
    });
    return res.ok ? 'sent' : 'error';
  } catch {
    return 'error';
  }
}
