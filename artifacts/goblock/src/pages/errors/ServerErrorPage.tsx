import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { RefreshCw, Home } from 'lucide-react';

export default function ServerErrorPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background text-center relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <span className="text-[20rem] font-black text-destructive/[0.05] leading-none">500</span>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
        <div className="w-24 h-24 rounded-3xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">⚡</span>
        </div>
        <h1 className="text-5xl font-black mb-4">500</h1>
        <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground mb-8 max-w-xs">
          Our servers are having trouble. We're working on it. Please try again in a moment.
        </p>
        <div className="flex items-center gap-3 justify-center">
          <button onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(0,149,255,0.3)]">
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
          <Link href="/"
            className="flex items-center gap-2 px-5 py-2.5 glass border border-white/10 rounded-xl text-sm font-medium hover:bg-white/5 transition-all">
            <Home className="w-4 h-4" /> Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
