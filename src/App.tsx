import { Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import type { ReactNode } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ToastProvider } from '@/components/Toast';
import GrainOverlay from '@/components/GrainOverlay';
import { PageSkeleton } from '@/components/Skeleton';
import { useStore } from '@/lib/store';
import Landing from '@/pages/Landing';
import SignIn from '@/pages/SignIn';
import Onboarding from '@/pages/Onboarding';
import CreatorDashboard from '@/pages/CreatorDashboard';
import ClipperDashboard from '@/pages/ClipperDashboard';
import Payouts from '@/pages/Payouts';
import CreatorStorefront from '@/pages/CreatorStorefront';
import NotFound from '@/pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Protected({ children }: { children: ReactNode }) {
  const currentUserId = useStore((s) => s.currentUserId);
  const location = useLocation();
  const [params] = useSearchParams();

  if (!currentUserId) {
    const next = params.get('next') ?? location.pathname + location.search;
    return <Navigate to={`/sign-in?next=${encodeURIComponent(next)}`} replace />;
  }
  return <>{children}</>;
}

function Shell() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <ScrollToTop />
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route
            path="/creator"
            element={
              <Protected>
                <CreatorDashboard />
              </Protected>
            }
          />
          <Route
            path="/clipper"
            element={
              <Protected>
                <ClipperDashboard />
              </Protected>
            }
          />
          <Route
            path="/payouts"
            element={
              <Protected>
                <Payouts />
              </Protected>
            }
          />
          <Route path="/c/:handle" element={<CreatorStorefront />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <GrainOverlay />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
