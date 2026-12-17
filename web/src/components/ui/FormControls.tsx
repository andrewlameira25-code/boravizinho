import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';

export const fieldBaseClass =
  'w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm text-ink bg-white placeholder:text-gray-400 disabled:bg-gray-100';

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink mb-1">
      {children}
    </label>
  );
}

export function InputField(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldBaseClass} ${props.className ?? ''}`} />;
}

export function SelectField(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldBaseClass} ${props.className ?? ''}`} />;
}

export function TextareaField(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full p-3 rounded-btn border border-gray-300 text-sm text-ink bg-white placeholder:text-gray-400 disabled:bg-gray-100 ${props.className ?? ''}`}
    />
  );
}
