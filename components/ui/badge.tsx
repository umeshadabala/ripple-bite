import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'neutral' | 'forest' | 'orange' | 'success' | 'warning';
}

export function Badge({
  className,
  variant = 'neutral',
  ...props
}: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    neutral: 'bg-[rgba(20,32,26,0.06)] text-[#14201A] border-transparent',
    forest: 'bg-[#DDEFE3] text-[#0F3D2E] border-[rgba(20,32,26,0.08)]',
    orange: 'bg-[rgba(242,140,56,0.16)] text-[#A8540D] border-transparent',
    success: 'bg-[#DDEFE3] text-[#0F3D2E] border-[rgba(43,181,160,0.3)]',
    warning: 'bg-[rgba(214,69,69,0.12)] text-[#D64545] border-transparent',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 text-[11.5px] font-semibold rounded-full border whitespace-nowrap',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
