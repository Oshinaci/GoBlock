import { ChevronLeft } from 'lucide-react';
import { useLocation } from 'wouter';

interface BackButtonProps {
  href?: string;
  label?: string;
}

export function BackButton({ href, label = 'Back' }: BackButtonProps) {
  const [, navigate] = useLocation();

  return (
    <button
      onClick={() => href ? navigate(href) : window.history.back()}
      className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
    >
      <ChevronLeft className="w-4 h-4" />
      {label}
    </button>
  );
}
