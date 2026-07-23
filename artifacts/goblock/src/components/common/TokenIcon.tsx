import { cn } from '@/lib/utils';

interface TokenIconProps {
  symbol: string;
  logo: string;
  color: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 'w-7 h-7 text-sm',
  md: 'w-9 h-9 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-2xl',
};

export function TokenIcon({ logo, color, size = 'md', className }: TokenIconProps) {
  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-bold flex-shrink-0',
        sizeMap[size],
        className
      )}
      style={{ backgroundColor: `${color}20`, color }}
    >
      {logo}
    </div>
  );
}
