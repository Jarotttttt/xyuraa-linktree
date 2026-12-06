import { Fragment } from 'react';
import type { Rich } from '../../i18n/copy';

const TONE = {
  cyan: 'text-[#00f0ff]',
  pink: 'text-[#ff6ec7]',
  violet: 'text-[#c084fc]',
  white: 'font-semibold text-white',
} as const;

export function RichText({ content }: { content: Rich }) {
  return (
    <>
      {content.map((part, i) =>
        typeof part === 'string' ? (
          <Fragment key={i}>{part}</Fragment>
        ) : (
          <span key={i} className={TONE[part.tone]}>
            {part.text}
          </span>
        ),
      )}
    </>
  );
}
