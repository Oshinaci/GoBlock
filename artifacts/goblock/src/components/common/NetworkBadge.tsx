import { cn } from '@/lib/utils';
import { SUPPORTED_NETWORKS } from '@/lib/web3';

interface NetworkBadgeProps {
  networkId: string;
  showName?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function NetworkBadge({ networkId, showName = true, size = 'md', className }: NetworkBadgeProps) {
  const network = SUPPORTED_NETWORKS.find(n => n.id === networkId);
  if (!network) return null;

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div
        className={cn(
          'rounded-full flex items-center justify-center font-bold flex-shrink-0',
          size === 'sm' ? 'w-4 h-4 text-[10px]' : 'w-5 h-5 text-xs'
        )}
        style={{ backgroundColor: `${network.color}30`, color: network.color }}
      >
        {network.icon}
      </div>
      {showName && (
        <span className={cn('font-medium', size === 'sm' ? 'text-xs' : 'text-sm')}>
          {network.name}
        </span>
      )}
    </div>
  );
}
