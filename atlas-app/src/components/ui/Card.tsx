import { cn } from '@/lib/cn'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean
  padded?: boolean
}

export function Card({ className, hoverable = false, padded = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-slate-200',
        padded && 'p-5',
        hoverable && 'hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer',
        className
      )}
      {...props}
    />
  )
}
