import React from 'react';
import { Link, useLocation } from 'wouter';
import {
  Home, PieChart, ArrowLeftRight, Send, Download, CreditCard, GitFork,
  Clock, Bell, Wallet2, Settings, TrendingUp, User, EyeOff, Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWalletStore, selectActiveWallet } from '@/store/walletStore';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { walletAddress } from '@/lib/mock-data';
import { NETWORK_MAP } from '@/lib/web3';

const NAV_ITEMS = [
  { icon: Home, label: 'Dashboard', href: '/app' },
  { icon: PieChart, label: 'Portfolio', href: '/app/portfolio' },
  { icon: TrendingUp, label: 'Market', href: '/app/market' },
  { icon: ArrowLeftRight, label: 'Swap', href: '/app/swap' },
  { icon: Send, label: 'Send', href: '/app/send' },
  { icon: Download, label: 'Receive', href: '/app/receive' },
  { icon: CreditCard, label: 'Buy', href: '/app/buy' },
  { icon: GitFork, label: 'Bridge', href: '/app/bridge' },
  { icon: Clock, label: 'History', href: '/app/history' },
  { icon: Bell, label: 'Notifications', href: '/app/notifications' },
  { icon: Wallet2, label: 'Wallet', href: '/app/wallet' },
  { icon: Settings, label: 'Settings', href: '/app/settings' },
];

const MOBILE_NAV = [
  { icon: Home, label: 'Dashboard', href: '/app' },
  { icon: PieChart, label: 'Portfolio', href: '/app/portfolio' },
  { icon: TrendingUp, label: 'Market', href: '/app/market' },
  { icon: ArrowLeftRight, label: 'Swap', href: '/app/swap' },
  { icon: Settings, label: 'Settings', href: '/app/settings' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const store = useWalletStore();
  const activeWallet = selectActiveWallet(store);
  const { activeNetworkId, setActiveNetwork } = useWalletStore();
  const { user } = useAuthStore();
  const { hideBalances, toggleHideBalances } = useSettingsStore();

  const activePageLabel = NAV_ITEMS.find(item => item.href === location)?.label ?? 'GOBlock';
  const displayAddress = activeWallet?.address
    ? `${activeWallet.address.slice(0, 6)}...${activeWallet.address.slice(-4)}`
    : walletAddress;

  const network = NETWORK_MAP[activeNetworkId];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-[280px] border-r border-border glass bg-opacity-30 fixed top-0 bottom-0 left-0 z-50">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center relative">
              <div className="w-4 h-4 bg-white rounded-full" />
              <div className="absolute inset-0 rounded-full box-glow animate-pulse" />
            </div>
            <span className="font-bold text-xl tracking-tight">GOBlock</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-0.5 overflow-y-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.label} href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer',
                  isActive
                    ? 'bg-primary text-white font-medium box-glow shadow-md'
                    : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                )}
                data-testid={`sidebar-nav-${item.label.toLowerCase()}`}>
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Wallet card + profile */}
        <div className="p-4 mt-auto border-t border-border space-y-3">
          <div className="glass-card p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{activeWallet?.name ?? 'Main Wallet'}</span>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_rgba(22,199,132,0.6)]" />
                <button onClick={toggleHideBalances} className="text-muted-foreground hover:text-white transition-colors">
                  {hideBalances ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
              </div>
            </div>
            <p className="font-mono text-xs">{displayAddress}</p>
            {network && (
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: network.color }} />
                <span className="text-xs text-muted-foreground">{network.name}</span>
              </div>
            )}
          </div>

          {/* Profile link */}
          {user && (
            <Link href="/app/profile"
              className="flex items-center gap-2 p-2 rounded-xl hover:bg-white/5 transition-colors text-muted-foreground hover:text-white">
              <div className="w-7 h-7 rounded-full bg-primary/30 flex items-center justify-center text-xs font-bold text-primary">
                {(user.username || user.email).slice(0, 1).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{user.username || user.email.split('@')[0]}</p>
                <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
              </div>
              <User className="w-3 h-3 flex-shrink-0" />
            </Link>
          )}

          <div className="text-xs text-center text-muted-foreground">GOBlock v1.0.0</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-[280px] pb-[80px] md:pb-0 min-h-screen relative">
        {/* Header */}
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 md:px-8 md:py-4 flex items-center justify-between">
          <h1 className="font-semibold text-lg md:text-xl hidden md:block">{activePageLabel}</h1>
          <div className="md:hidden flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full" />
            </div>
            <span className="font-bold text-lg">{activePageLabel}</span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Network selector */}
            <div className="hidden md:flex items-center gap-2">
              <select
                value={activeNetworkId}
                onChange={e => setActiveNetwork(e.target.value)}
                className="appearance-none bg-transparent glass px-3 py-1.5 rounded-full border border-border text-sm cursor-pointer hover:bg-white/5 transition-colors focus:outline-none"
              >
                {['ethereum', 'base', 'arbitrum', 'optimism', 'polygon', 'bnb', 'avalanche'].map(id => {
                  const n = NETWORK_MAP[id];
                  return n ? <option key={id} value={id} style={{ background: '#1a1a1a' }}>{n.name}</option> : null;
                })}
              </select>
            </div>

            {/* Address */}
            <div className="glass px-3 py-1.5 rounded-full border border-border text-xs font-mono cursor-pointer hover:bg-white/5 transition-colors hidden sm:block">
              {displayAddress}
            </div>

            {/* Notifications */}
            <Link href="/app/notifications"
              className="w-9 h-9 rounded-full glass border border-border flex items-center justify-center relative cursor-pointer hover:bg-white/5 transition-colors">
              <Bell className="w-4 h-4" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
            </Link>

            {/* Profile */}
            {user && (
              <Link href="/app/profile"
                className="w-9 h-9 rounded-full bg-primary/30 flex items-center justify-center text-sm font-bold text-primary hover:bg-primary/40 transition-colors">
                {(user.username || user.email).slice(0, 1).toUpperCase()}
              </Link>
            )}
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-[1200px] mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border flex items-center justify-around py-2 px-2 z-50">
        {MOBILE_NAV.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.label} href={item.href}
              className="flex flex-col items-center gap-1 cursor-pointer w-16 py-1"
              data-testid={`mobile-nav-${item.label.toLowerCase()}`}>
              <div className={cn(
                'p-2 rounded-full transition-all duration-200',
                isActive ? 'bg-primary text-white box-glow' : 'text-muted-foreground'
              )}>
                <item.icon className="w-5 h-5" />
              </div>
              <span className={cn('text-[9px] font-medium', isActive ? 'text-primary font-bold' : 'text-muted-foreground')}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
