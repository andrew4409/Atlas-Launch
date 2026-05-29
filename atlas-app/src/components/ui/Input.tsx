import { type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, id, name, className, ...props }: InputProps) {
  const inputId = id ?? name
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        className={cn(
          'px-3 py-2.5 border rounded-lg text-sm outline-none transition-colors w-full',
          error
            ? 'border-red-400 focus:ring-2 focus:ring-red-200'
            : 'border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100',
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
