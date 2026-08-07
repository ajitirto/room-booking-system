import { forwardRef, useContext, type SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { FieldIdContext } from './Input'

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  const fieldId = useContext(FieldIdContext)
  return (
    <select
      ref={ref}
      id={fieldId ?? props.id}
      className={cn(
        'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900',
        'focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
})
Select.displayName = 'Select'
