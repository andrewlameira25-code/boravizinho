import type { ReactNode } from 'react';

interface AlertProps {
  variant?: 'error' | 'success' | 'info';
  children: ReactNode;
  action?: ReactNode;
}

const STYLES = {
  error: 'bg-red-50 border-red-200 text-red-700',
  success: 'bg-emerald-50 border-emerald-200 text-brand-green',
  info: 'bg-sky-50 border-sky-200 text-brand-blue',
} as const;

export function Alert({ variant = 'info', children, action }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`p-3.5 rounded-btn border text-sm flex flex-wrap items-center justify-between gap-3 ${STYLES[variant]}`}
    >
      <div className="font-medium break-words">{children}</div>
      {action}
    </div>
  );
}
