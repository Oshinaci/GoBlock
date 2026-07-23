import { motion } from 'framer-motion';

export default function MaintenancePage() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-sm">
        <motion.div
          animate={{ rotate: [0, 10, -10, 10, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          className="text-6xl mx-auto w-fit">🔧</motion.div>
        <div>
          <h1 className="text-2xl font-bold mb-2">Under Maintenance</h1>
          <p className="text-muted-foreground">
            GOBlock is currently undergoing scheduled maintenance. We'll be back shortly.
          </p>
        </div>
        <div className="glass-card p-4 text-sm text-muted-foreground">
          Expected back online in approximately <span className="text-primary font-medium">30 minutes</span>
        </div>
      </motion.div>
    </div>
  );
}
