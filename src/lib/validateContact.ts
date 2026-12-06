export interface ContactForm {
  name: string;
  email: string;
  message: string;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_MESSAGE_LENGTH = 10;

export function isValidContact(form: ContactForm): boolean {
  return (
    form.name.trim().length > 0 &&
    EMAIL_RE.test(form.email.trim()) &&
    form.message.trim().length >= MIN_MESSAGE_LENGTH
  );
}

export function buildMailto(to: string, form: ContactForm): string {
  const subject = encodeURIComponent(`Portfolio inquiry from ${form.name.trim()}`);
  const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`);
  return `mailto:${to}?subject=${subject}&body=${body}`;
}
