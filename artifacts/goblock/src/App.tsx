import { useEffect, lazy, Suspense } from 'react';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/providers/AuthProvider';
import { useAuthStore } from '@/store/authStore';
import { Skeleton } from '@/components/common/Skeleton';

// Eagerly loaded
import LandingPage from '@/pages/LandingPage';
import NotFoundPage from '@/pages/errors/NotFoundPage';
import ServerErrorPage from '@/pages/errors/ServerErrorPage';
import OfflinePage from '@/pages/errors/OfflinePage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

// Lazily loaded — all app pages
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage'));
const AppShell = lazy(() => import('@/layouts/AppShell'));
const AppDashboard = lazy(() => import('@/pages/AppDashboard'));
const AppPortfolio = lazy(() => import('@/pages/AppPortfolio'));
const AppMarket = lazy(() => import('@/pages/AppMarket'));
const AppTokenDetail = lazy(() => import('@/pages/AppTokenDetail'));
const AppSwap = lazy(() => import('@/pages/AppSwap'));
const AppSend = lazy(() => import('@/pages/AppSend'));
const AppReceive = lazy(() => import('@/pages/AppReceive'));
const AppBuy = lazy(() => import('@/pages/AppBuy'));
const AppBridge = lazy(() => import('@/pages/AppBridge'));
const AppHistory = lazy(() => import('@/pages/AppHistory'));
const AppNotifications = lazy(() => import('@/pages/AppNotifications'));
const AppWallet = lazy(() => import('@/pages/AppWallet'));
const AppSettings = lazy(() => import('@/pages/AppSettings'));
const AppProfile = lazy(() => import('@/pages/AppProfile'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 2 },
  },
});

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return null;
  return <Component />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AppShell>
        <Switch>
          <Route path="/app" component={AppDashboard} />
          <Route path="/app/portfolio" component={AppPortfolio} />
          <Route path="/app/market" component={AppMarket} />
          <Route path="/app/market/:id" component={AppTokenDetail} />
          <Route path="/app/swap" component={AppSwap} />
          <Route path="/app/send" component={AppSend} />
          <Route path="/app/receive" component={AppReceive} />
          <Route path="/app/buy" component={AppBuy} />
          <Route path="/app/bridge" component={AppBridge} />
          <Route path="/app/history" component={AppHistory} />
          <Route path="/app/notifications" component={AppNotifications} />
          <Route path="/app/wallet" component={AppWallet} />
          <Route path="/app/settings" component={AppSettings} />
          <Route path="/app/profile" component={AppProfile} />
          <Route component={NotFoundPage} />
        </Switch>
      </AppShell>
    </Suspense>
  );
}

function Router() {
  const { isAuthenticated, isOnboarded } = useAuthStore();

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/500" component={ServerErrorPage} />
      <Route path="/offline" component={OfflinePage} />

      {/* Onboarding */}
      <Route path="/onboarding">
        <Suspense fallback={<PageLoader />}>
          <OnboardingPage />
        </Suspense>
      </Route>

      {/* App routes */}
      <Route path="/app" component={AppRoutes} />
      <Route path="/app/:rest*" component={AppRoutes} />

      {/* 404 */}
      <Route component={NotFoundPage} />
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
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(20, 20, 24, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              backdropFilter: 'blur(12px)',
            },
          }}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
