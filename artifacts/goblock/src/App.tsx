import { useEffect } from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';

import LandingPage from '@/pages/LandingPage';
import AppDashboard from '@/pages/AppDashboard';
import AppPortfolio from '@/pages/AppPortfolio';
import AppSwap from '@/pages/AppSwap';
import AppSend from '@/pages/AppSend';
import AppReceive from '@/pages/AppReceive';
import AppBuy from '@/pages/AppBuy';
import AppBridge from '@/pages/AppBridge';
import AppHistory from '@/pages/AppHistory';
import AppNotifications from '@/pages/AppNotifications';
import AppWallet from '@/pages/AppWallet';
import AppSettings from '@/pages/AppSettings';
import AppShell from '@/layouts/AppShell';

const queryClient = new QueryClient();

function AppRoutes() {
  return (
    <AppShell>
      <Switch>
        <Route path="/app" component={AppDashboard} />
        <Route path="/app/portfolio" component={AppPortfolio} />
        <Route path="/app/swap" component={AppSwap} />
        <Route path="/app/send" component={AppSend} />
        <Route path="/app/receive" component={AppReceive} />
        <Route path="/app/buy" component={AppBuy} />
        <Route path="/app/bridge" component={AppBridge} />
        <Route path="/app/history" component={AppHistory} />
        <Route path="/app/notifications" component={AppNotifications} />
        <Route path="/app/wallet" component={AppWallet} />
        <Route path="/app/settings" component={AppSettings} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/app" component={AppRoutes} />
      <Route path="/app/:rest*" component={AppRoutes} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
