import type { ElementType, ReactNode } from 'react';

interface GlassCardProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

/** Panel kaca standar. Dipakai di semua section supaya tampilan konsisten di satu tempat. */
export function GlassCard({ as: Tag = 'div', className = '', children }: GlassCardProps) {
  return <Tag className={`cyber-glass rounded-md p-4 sm:p-5 ${className}`}>{children}</Tag>;
}
