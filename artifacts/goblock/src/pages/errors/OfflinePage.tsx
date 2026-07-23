import { motion } from 'framer-motion';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflinePage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background text-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
          <WifiOff className="w-12 h-12 text-muted-foreground" />
        </motion.div>
        <div>
          <h1 className="text-2xl font-bold mb-2">You're offline</h1>
          <p className="text-muted-foreground max-w-xs">
            No internet connection detected. Check your connection and try again.
          </p>
        </div>
        <button onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all mx-auto shadow-[0_0_20px_rgba(0,149,255,0.3)]">
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      </motion.div>
    </div>
  );
}
