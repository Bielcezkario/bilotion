import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { useBilotionStore } from './store/useBilotionStore';
import {
  DesktopSidebar,
  MobileBottomNav,
  MobileNavDrawer,
  QuickActionFab,
  SearchModal,
  StickyHeader,
  ToastViewport,
} from './features/navigation/HeaderAndNav';
import { DashboardView } from './features/dashboard/DashboardView';
import { BlockEditorView } from './features/editor/BlockEditor';

export default function App() {
  const { theme, view, errorMessage, clearError } = useBilotionStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh]" style={{ backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}>
        <a
          href="#main-content"
          className="neo-button-accent sr-only fixed left-3 top-3 z-[60] px-4 py-2 text-sm font-semibold focus:not-sr-only"
        >
          Lewati ke konten utama
        </a>

        <StickyHeader />

        <div className="flex min-h-[calc(100dvh-4rem)]">
          <DesktopSidebar />

          <main id="main-content" className="min-w-0 flex-1">
            {errorMessage && (
              <div
                role="alert"
                className="mx-auto mt-4 flex max-w-5xl items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                }}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  aria-label="Tutup pesan galat"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            )}

            {view === 'dashboard' ? <DashboardView /> : <BlockEditorView />}
          </main>
        </div>

        <MobileNavDrawer />
        <MobileBottomNav />
        <QuickActionFab />
        <SearchModal />
        <ToastViewport />
      </div>
    </MotionConfig>
  );
}
