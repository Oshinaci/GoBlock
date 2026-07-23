import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import {
  Moon, Globe, DollarSign, Bell, Fingerprint, Lock, Clock, Shield,
  Zap, Info, LogOut, ChevronRight, RefreshCw, FileText
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { CurrencyType, LanguageType } from '@/types';

const CURRENCIES: { value: CurrencyType; label: string }[] = [
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — British Pound' },
  { value: 'JPY', label: 'JPY — Japanese Yen' },
  { value: 'CNY', label: 'CNY — Chinese Yuan' },
  { value: 'IDR', label: 'IDR — Indonesian Rupiah' },
  { value: 'SGD', label: 'SGD — Singapore Dollar' },
  { value: 'AUD', label: 'AUD — Australian Dollar' },
];

const LANGUAGES: { value: LanguageType; label: string }[] = [
  { value: 'en', label: '🇺🇸 English' },
  { value: 'id', label: '🇮🇩 Bahasa Indonesia' },
  { value: 'zh', label: '🇨🇳 中文' },
  { value: 'ja', label: '🇯🇵 日本語' },
  { value: 'ko', label: '🇰🇷 한국어' },
  { value: 'es', label: '🇪🇸 Español' },
  { value: 'fr', label: '🇫🇷 Français' },
  { value: 'de', label: '🇩🇪 Deutsch' },
];

const AUTO_LOCK_OPTIONS = [
  { value: 1, label: '1 minute' },
  { value: 5, label: '5 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
  { value: 0, label: 'Never' },
];

const SESSION_TIMEOUT_OPTIONS = [
  { value: 1, label: '1 hour' },
  { value: 4, label: '4 hours' },
  { value: 8, label: '8 hours' },
  { value: 24, label: '24 hours' },
  { value: 168, label: '1 week' },
];

const SLIPPAGE_OPTIONS = [
  { value: 0.1, label: '0.1%' },
  { value: 0.5, label: '0.5%' },
  { value: 1.0, label: '1.0%' },
  { value: 2.0, label: '2.0%' },
];

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 px-1">
      <Icon className="w-4 h-4 text-primary" />
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{title}</h2>
    </div>
  );
}

function SettingRow({ label, description, right }: { label: string; description?: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between p-4 gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{right}</div>
    </div>
  );
}

export default function AppSettings() {
  const [, navigate] = useLocation();
  const settings = useSettingsStore();
  const { logout } = useAuthStore();

  const handleSignOut = async () => {
    await authService.signOut();
    logout();
    navigate('/');
  };

  const handleSave = () => toast.success('Settings saved');

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-8 space-y-8">

      {/* Appearance */}
      <section>
        <SectionHeader icon={Moon} title="Appearance" />
        <div className="glass-card divide-y divide-border/50">
          <SettingRow label="Theme" description="Currently locked to Dark mode"
            right={
              <div className="flex gap-1 glass border border-white/10 rounded-xl p-1">
                {['dark', 'light', 'system'].map(t => (
                  <button key={t} onClick={() => { settings.updateSettings({ theme: t as 'dark' | 'light' | 'system' }); handleSave(); }}
                    className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
                      settings.theme === t ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white')}>
                    {t}
                  </button>
                ))}
              </div>
            } />
          <SettingRow label="Language"
            right={
              <Select value={settings.language} onValueChange={(v: LanguageType) => { settings.updateSettings({ language: v }); handleSave(); }}>
                <SelectTrigger className="w-44 h-9 bg-white/5 border-white/10 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                </SelectContent>
              </Select>
            } />
          <SettingRow label="Currency"
            right={
              <Select value={settings.currency} onValueChange={(v: CurrencyType) => { settings.updateSettings({ currency: v }); handleSave(); }}>
                <SelectTrigger className="w-44 h-9 bg-white/5 border-white/10 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            } />
          <SettingRow label="Hide Balances" description="Mask portfolio values"
            right={<Switch checked={settings.hideBalances} onCheckedChange={v => { settings.toggleHideBalances(); handleSave(); }} />} />
        </div>
      </section>

      {/* Notifications */}
      <section>
        <SectionHeader icon={Bell} title="Notifications" />
        <div className="glass-card divide-y divide-border/50">
          {([
            { key: 'priceAlerts', label: 'Price Alerts', desc: 'Get notified on significant price moves' },
            { key: 'transactionUpdates', label: 'Transaction Updates', desc: 'Confirmations, failures, and receipts' },
            { key: 'securityAlerts', label: 'Security Alerts', desc: 'Always on for your protection' },
            { key: 'marketNews', label: 'Market News', desc: 'Weekly market insights and updates' },
            { key: 'pushEnabled', label: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'emailEnabled', label: 'Email Notifications', desc: 'Receive updates via email' },
          ] as const).map(({ key, label, desc }) => (
            <SettingRow key={key} label={label} description={desc}
              right={
                <Switch
                  checked={settings.notifications[key]}
                  disabled={key === 'securityAlerts'}
                  onCheckedChange={v => { settings.updateNotifications({ [key]: v }); handleSave(); }}
                />
              } />
          ))}
        </div>
      </section>

      {/* Security */}
      <section>
        <SectionHeader icon={Shield} title="Security" />
        <div className="glass-card divide-y divide-border/50">
          <SettingRow label="Biometric Login" description="Touch ID / Face ID (requires device support)"
            right={
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground glass border border-white/10 px-2 py-0.5 rounded-full">Coming soon</span>
                <Switch checked={settings.biometricEnabled} onCheckedChange={v => { settings.updateSettings({ biometricEnabled: v }); handleSave(); }} />
              </div>
            } />
          <SettingRow label="Auto Lock" description="Lock wallet after inactivity"
            right={
              <Select value={String(settings.autoLockTimeout)}
                onValueChange={v => { settings.updateSettings({ autoLockTimeout: Number(v) }); handleSave(); }}>
                <SelectTrigger className="w-36 h-9 bg-white/5 border-white/10 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AUTO_LOCK_OPTIONS.map(o => <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            } />
          <SettingRow label="Session Timeout" description="Auto sign out after this period"
            right={
              <Select value={String(settings.sessionTimeout)}
                onValueChange={v => { settings.updateSettings({ sessionTimeout: Number(v) }); handleSave(); }}>
                <SelectTrigger className="w-36 h-9 bg-white/5 border-white/10 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SESSION_TIMEOUT_OPTIONS.map(o => <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            } />
          <button onClick={() => navigate('/forgot-password')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="text-left">
              <p className="text-sm font-medium">Change Password</p>
              <p className="text-xs text-muted-foreground">Update your account password</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </section>

      {/* Wallet Defaults */}
      <section>
        <SectionHeader icon={Zap} title="Wallet Defaults" />
        <div className="glass-card divide-y divide-border/50">
          <SettingRow label="Slippage Tolerance" description="Max price slippage for swaps"
            right={
              <div className="flex gap-1">
                {SLIPPAGE_OPTIONS.map(o => (
                  <button key={o.value} onClick={() => { settings.updateSettings({ slippageTolerance: o.value }); handleSave(); }}
                    className={cn('px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all',
                      settings.slippageTolerance === o.value ? 'bg-primary text-white' : 'glass border border-white/10 text-muted-foreground hover:text-white')}>
                    {o.label}
                  </button>
                ))}
              </div>
            } />
          <SettingRow label="Gas Preference" description="Default transaction speed"
            right={
              <div className="flex gap-1 glass border border-white/10 rounded-xl p-1">
                {(['slow', 'standard', 'fast'] as const).map(g => (
                  <button key={g} onClick={() => { settings.updateSettings({ gasPreference: g }); handleSave(); }}
                    className={cn('px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
                      settings.gasPreference === g ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white')}>
                    {g}
                  </button>
                ))}
              </div>
            } />
        </div>
      </section>

      {/* About */}
      <section>
        <SectionHeader icon={Info} title="About" />
        <div className="glass-card divide-y divide-border/50">
          <SettingRow label="Version" right={<span className="text-sm text-muted-foreground">GOBlock v1.0.0</span>} />
          <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Terms of Service</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Privacy Policy</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
          <button onClick={() => { localStorage.clear(); toast.success('Cache cleared'); }}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Clear Cache</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section>
        <div className="glass-card border border-destructive/20 divide-y divide-destructive/10">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="w-full flex items-center justify-center gap-3 p-4 text-destructive hover:bg-destructive/5 transition-colors font-medium">
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle>Sign out of GOBlock?</AlertDialogTitle>
                <AlertDialogDescription>You'll need to sign back in to access your wallet.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-white/5 border-white/10">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleSignOut} className="bg-destructive hover:bg-destructive/90">Sign Out</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>
    </motion.div>
  );
}
