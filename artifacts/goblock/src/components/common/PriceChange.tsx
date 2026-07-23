import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PriceChangeProps {
  value: number;
  showIcon?: boolean;
  className?: string;
}

export function PriceChange({ value, showIcon = true, className }: PriceChangeProps) {
  const isPositive = value > 0;
  const isNeutral = value === 0;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-sm font-medium',
        isNeutral ? 'text-muted-foreground' : isPositive ? 'text-success' : 'text-danger',
        className
      )}
      style={{
        '--color-success': '#16C784',
        '--color-danger': '#EA3943',
      } as React.CSSProperties}
    >
      {showIcon && (
        isNeutral ? <Minus className="w-3 h-3" /> :
        isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />
      )}
      {isPositive ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}
