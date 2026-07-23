import { useState } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ChevronLeft, AlertCircle, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/services/authService';
import { Input } from '@/components/ui/input';

const schema = z.object({ email: z.string().email('Enter a valid email') });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [sentEmail, setSentEmail] = useState('');

  const form = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError('');
    const { error: err } = await authService.resetPassword(data.email);
    setIsLoading(false);
    if (err) { setError(err); return; }
    setSentEmail(data.email);
    setSent(true);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm relative z-10">
        <Link href="/login" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-white transition-colors mb-8">
          <ChevronLeft className="w-4 h-4" /> Back to login
        </Link>

        <div className="flex flex-col items-center mb-8">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-[0_0_20px_rgba(0,149,255,0.4)] mb-6">
            <div className="w-5 h-5 bg-white rounded-full" />
          </div>
          <h1 className="text-2xl font-bold">Reset password</h1>
          <p className="text-muted-foreground text-sm mt-1 text-center">Enter your email and we'll send a reset link</p>
        </div>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Send className="w-10 h-10 text-primary" />
              </motion.div>
              <h3 className="font-semibold text-xl mb-2">Check your email</h3>
              <p className="text-sm text-muted-foreground mb-1">We sent a reset link to</p>
              <p className="text-sm text-primary font-medium mb-6">{sentEmail}</p>
              <p className="text-xs text-muted-foreground mb-6">Didn't receive it? Check your spam folder or try again.</p>
              <button onClick={() => { setSent(false); setError(''); }}
                className="text-sm text-primary hover:underline">Try a different email</button>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 text-destructive text-sm px-3 py-2 rounded-xl mb-4">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input {...form.register('email')} type="email" placeholder="Email address"
                    className="pl-10 h-12 bg-white/5 border-white/10 rounded-xl" />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive mt-1">{form.formState.errors.email.message}</p>
                  )}
                </div>
                <button type="submit" disabled={isLoading}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all shadow-[0_0_20px_rgba(0,149,255,0.3)] disabled:opacity-50 flex items-center justify-center">
                  {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send Reset Link'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
