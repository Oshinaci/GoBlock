import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, Zap, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const magicLinkSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

type LoginForm = z.infer<typeof loginSchema>;
type MagicLinkForm = z.infer<typeof magicLinkSchema>;

type Tab = 'email' | 'magic';

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { setUser, isOnboarded } = useAuthStore();
  const [tab, setTab] = useState<Tab>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [magicSent, setMagicSent] = useState(false);

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const magicForm = useForm<MagicLinkForm>({ resolver: zodResolver(magicLinkSchema) });

  const onLogin = async (data: LoginForm) => {
    setIsLoading(true);
    setError('');
    const { user, error: err } = await authService.signIn(data.email, data.password);
    setIsLoading(false);
    if (err) { setError(err); return; }
    if (user) {
      setUser(user);
      navigate(isOnboarded ? '/app' : '/onboarding');
    }
  };

  const onMagicLink = async (data: MagicLinkForm) => {
    setIsLoading(true);
    setError('');
    const { error: err } = await authService.signInWithMagicLink(data.email);
    setIsLoading(false);
    if (err) { setError(err); return; }
    setMagicSent(true);
  };

  const onGoogle = async () => {
    setError('');
    const { error: err } = await authService.signInWithGoogle();
    if (err) setError(err);
  };

  const onApple = async () => {
    setError('');
    const { error: err } = await authService.signInWithApple();
    if (err) setError(err);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-[0_0_20px_rgba(0,149,255,0.4)]">
              <div className="w-5 h-5 bg-white rounded-full" />
            </div>
            <span className="font-bold text-2xl tracking-tight">GOBlock</span>
          </Link>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your wallet</p>
        </div>

        {/* Demo mode banner */}
        {!isSupabaseConfigured && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass border border-amber-500/20 rounded-xl p-3 mb-4 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-300">Demo mode — any credentials will work. Add Supabase keys for real auth.</p>
          </motion.div>
        )}

        {/* Tab switcher */}
        <div className="glass-card p-1 flex gap-1 mb-6">
          {(['email', 'magic'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); setMagicSent(false); }}
              className={cn(
                'flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                tab === t ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-white'
              )}
            >
              {t === 'email' ? 'Email & Password' : 'Magic Link'}
            </button>
          ))}
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 text-destructive text-sm px-3 py-2 rounded-xl mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {tab === 'email' ? (
            <motion.form key="email" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
              onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input {...loginForm.register('email')} type="email" placeholder="Email address"
                  className="pl-10 h-12 bg-white/5 border-white/10 rounded-xl" />
                {loginForm.formState.errors.email && (
                  <p className="text-xs text-destructive mt-1">{loginForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input {...loginForm.register('password')} type={showPassword ? 'text' : 'password'} placeholder="Password"
                  className="pl-10 pr-10 h-12 bg-white/5 border-white/10 rounded-xl" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                {loginForm.formState.errors.password && (
                  <p className="text-xs text-destructive mt-1">{loginForm.formState.errors.password.message}</p>
                )}
              </div>
              <div className="text-right">
                <Link href="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <button type="submit" disabled={isLoading}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all duration-200 shadow-[0_0_20px_rgba(0,149,255,0.3)] hover:shadow-[0_0_30px_rgba(0,149,255,0.5)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Sign In'}
              </button>
            </motion.form>
          ) : magicSent ? (
            <motion.div key="sent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Check your email</h3>
              <p className="text-sm text-muted-foreground mb-4">We sent a magic link to your email. Click it to sign in.</p>
              <button onClick={() => setMagicSent(false)} className="text-sm text-primary hover:underline">Use a different email</button>
            </motion.div>
          ) : (
            <motion.form key="magic" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
              onSubmit={magicForm.handleSubmit(onMagicLink)} className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input {...magicForm.register('email')} type="email" placeholder="Email address"
                  className="pl-10 h-12 bg-white/5 border-white/10 rounded-xl" />
                {magicForm.formState.errors.email && (
                  <p className="text-xs text-destructive mt-1">{magicForm.formState.errors.email.message}</p>
                )}
              </div>
              <button type="submit" disabled={isLoading}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all duration-200 shadow-[0_0_20px_rgba(0,149,255,0.3)] disabled:opacity-50 flex items-center justify-center gap-2">
                {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>
                  <Zap className="w-4 h-4" /> Send Magic Link
                </>}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Social */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground px-2">or continue with</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <div className="space-y-3">
          <button onClick={onGoogle}
            className="w-full h-12 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all duration-200 flex items-center justify-center gap-3">
            <svg viewBox="0 0 24 24" className="w-5 h-5">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
          <button onClick={onApple}
            className="w-full h-12 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all duration-200 flex items-center justify-center gap-3">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
            </svg>
            Continue with Apple
          </button>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Don't have an account?{' '}
          <Link href="/register" className="text-primary hover:underline font-medium">Create one</Link>
        </p>
      </motion.div>
    </div>
  );
}
