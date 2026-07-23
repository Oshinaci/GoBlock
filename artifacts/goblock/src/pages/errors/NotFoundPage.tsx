import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background text-center relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <span className="text-[20rem] font-black text-white/[0.02] leading-none">404</span>
      </div>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
        <div className="w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">🔍</span>
        </div>
        <h1 className="text-5xl font-black mb-4">404</h1>
        <h2 className="text-xl font-semibold mb-2">Page not found</h2>
        <p className="text-muted-foreground mb-8 max-w-xs">
          This page doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="flex items-center gap-3 justify-center">
          <button onClick={() => window.history.back()}
            className="flex items-center gap-2 px-5 py-2.5 glass border border-white/10 rounded-xl text-sm font-medium hover:bg-white/5 transition-all">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <Link href="/"
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(0,149,255,0.3)]">
            <Home className="w-4 h-4" /> Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
