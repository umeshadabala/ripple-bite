import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-[#0F3D2E] text-[#FBF6EC] hover:bg-[#16533F] border border-transparent',
      secondary:
        'bg-[#FFFFFF] text-[#14201A] border border-[rgba(20,32,26,0.14)] hover:bg-[#DDEFE3]',
      accent:
        'bg-[#F28C38] text-[#14201A] hover:bg-[#EC7E24] border border-[rgba(20,32,26,0.08)] font-semibold',
      ghost:
        'bg-transparent text-[#14201A] hover:bg-[#DDEFE3]/70 border border-transparent',
      danger: 'bg-[#D64545] text-white hover:bg-[#B83232] border border-transparent',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3.5 text-xs rounded-full gap-1.5',
      md: 'h-10 px-4 text-sm rounded-full gap-2',
      lg: 'h-12 px-6 text-[15px] rounded-full gap-2',
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
