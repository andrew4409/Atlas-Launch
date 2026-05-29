import { cn } from '@/lib/cn'

type BadgeVariant = 'default' | 'success' | 'warning' | 'info' | 'brand'

const variantStyles: Record<BadgeVariant, string> = {
  default:  'bg-slate-100 text-slate-600',
  success:  'bg-green-100 text-green-700',
  warning:  'bg-amber-100 text-amber-700',
  info:     'bg-blue-50  text-blue-700',
  brand:    'bg-indigo-50 text-indigo-600',
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        variantStyles[variant],
        className
      )}
      {...props}
    />
  )
}
