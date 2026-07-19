import React from 'react';
import { Link, useLocation } from 'wouter';
import { Home, PieChart, ArrowLeftRight, Send, Download, CreditCard, GitFork, Clock, Bell, Wallet2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { walletAddress } from '@/lib/mock-data';

const NAV_ITEMS = [
  { icon: Home, label: 'Dashboard', href: '/app' },
  { icon: PieChart, label: 'Portfolio', href: '/app/portfolio' },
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
  { icon: ArrowLeftRight, label: 'Swap', href: '/app/swap' },
  { icon: Clock, label: 'History', href: '/app/history' },
  { icon: Settings, label: 'Settings', href: '/app/settings' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const activePageLabel = NAV_ITEMS.find(item => item.href === location)?.label || 'GOBlock';

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-[280px] border-r border-border glass bg-opacity-30 fixed top-0 bottom-0 left-0 z-50">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center relative">
              <div className="w-4 h-4 bg-white rounded-full"></div>
              <div className="absolute inset-0 rounded-full box-glow animate-pulse"></div>
            </div>
            <span className="font-bold text-xl tracking-tight">GOBlock</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.label} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-primary text-white font-medium box-glow shadow-md"
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
                data-testid={`sidebar-nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-border">
          <div className="glass-card p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Main Wallet</span>
              <div className="w-2 h-2 rounded-full bg-success box-glow-success shadow-[0_0_8px_rgba(22,199,132,0.5)]"></div>
            </div>
            <div className="font-mono text-sm">{walletAddress}</div>
          </div>
          <div className="mt-4 text-xs text-center text-muted-foreground">
            GOBlock v1.0.0
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-[280px] pb-[80px] md:pb-0 min-h-screen relative">
        {/* Header */}
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 md:px-8 md:py-4 flex items-center justify-between">
          <h1 className="font-semibold text-lg md:text-xl hidden md:block">{activePageLabel}</h1>
          <div className="md:hidden flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <span className="font-bold text-lg">{activePageLabel}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 glass px-3 py-1.5 rounded-full border border-border text-sm cursor-pointer hover:bg-white/5 transition-colors">
              <div className="w-4 h-4 rounded-full bg-[#627EEA] flex items-center justify-center text-[10px] text-white">Ξ</div>
              <span>Ethereum</span>
            </div>
            <div className="glass px-3 py-1.5 rounded-full border border-border text-sm font-mono cursor-pointer hover:bg-white/5 transition-colors hidden sm:block">
              {walletAddress}
            </div>
            <Link href="/app/notifications" className="w-10 h-10 rounded-full glass border border-border flex items-center justify-center relative cursor-pointer hover:bg-white/5 transition-colors">
              <Bell className="w-5 h-5" />
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            </Link>
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-[1200px] mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border flex items-center justify-around py-3 px-2 z-50">
        {MOBILE_NAV.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.label} href={item.href} className="flex flex-col items-center gap-1 cursor-pointer w-16" data-testid={`mobile-nav-${item.label.toLowerCase()}`}>
              <div className={cn(
                "p-2 rounded-full transition-all duration-200",
                isActive ? "bg-primary text-white box-glow" : "text-muted-foreground"
              )}>
                <item.icon className="w-5 h-5" />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-colors",
                isActive ? "text-primary font-bold" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
