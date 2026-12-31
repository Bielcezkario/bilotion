import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileText,
  Home,
  Menu,
  Moon,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useBilotionStore } from '../../store/useBilotionStore';
import { PageDocument } from '../../types';
import { MagneticWrapper } from '../../components/effects/MotionEffects';
import { SwipeToDismiss } from '../../components/gestures/GestureWrappers';
import { useReducedMotionPref } from '../../hooks/useMediaQuery';

export function StickyHeader() {
  const {
    theme,
    toggleTheme,
    setSearchOpen,
    setSidebarOpen,
    goDashboard,
    view,
    pages,
    activePageId,
    refreshWorkspace,
    isLoading,
  } = useBilotionStore();

  const activePage = pages.find((p) => p.id === activePageId);

  return (
    <header className="neo-sticky-header sticky top-0 z-30 flex h-16 items-center justify-between gap-2 px-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Buka navigasi catatan"
          className="neo-button flex h-11 w-11 shrink-0 items-center justify-center lg:hidden"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={goDashboard}
          className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-1 text-left"
        >
          <span
            aria-hidden="true"
            className="neo-button-accent font-heading flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold"
          >
            B
          </span>
          <span className="font-heading truncate text-base font-bold tracking-tight sm:text-lg">
            Bilotion
          </span>
        </button>

        {view !== 'dashboard' && activePage && (
          <span
            className="hidden truncate text-sm sm:inline"
            style={{ color: 'var(--text-secondary)' }}
          >
            / {activePage.title || 'Tanpa judul'}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <MagneticWrapper maxOffset={8}>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari catatan (Ctrl+K)"
            className="neo-button flex h-11 items-center gap-2 px-3 text-sm font-medium"
          >
            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Cari</span>
            <kbd
              className="font-mono hidden rounded px-1.5 py-0.5 text-[11px] sm:inline"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              Ctrl K
            </kbd>
          </button>
        </MagneticWrapper>

        <button
          type="button"
          onClick={() => void refreshWorkspace()}
          aria-label="Sinkronkan catatan lokal"
          disabled={isLoading}
          className="neo-button hidden h-11 w-11 items-center justify-center sm:flex"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          />
        </button>

        <MagneticWrapper maxOffset={8}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
            className="neo-button flex h-11 w-11 items-center justify-center"
          >
            {theme === 'light' ? (
              <Moon aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Sun aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </MagneticWrapper>
      </div>
    </header>
  );
}

function SidebarContent({
  collapsed,
  onCloseMobile,
}: {
  collapsed: boolean;
  onCloseMobile?: () => void;
}) {
  const {
    pages,
    activePageId,
    view,
    goDashboard,
    openPage,
    createPage,
    toggleSidebarCollapsed,
    restorePage,
    deletePagePermanently,
  } = useBilotionStore();

  const [showArchive, setShowArchive] = useState(false);

  const activePages = useMemo(() => pages.filter((p) => !p.isArchived), [pages]);
  const archivedPages = useMemo(() => pages.filter((p) => p.isArchived), [pages]);
  const pinnedPages = useMemo(() => activePages.filter((p) => p.isPinned), [activePages]);
  const rootPages = useMemo(() => activePages.filter((p) => p.parentId === null), [activePages]);

  const renderTree = (list: PageDocument[], depth = 0) =>
    list.map((page) => {
      const children = activePages.filter((c) => c.parentId === page.id);
      const isCurrent = view !== 'dashboard' && activePageId === page.id;
      return (
        <div key={page.id}>
          <button
            type="button"
            onClick={() => openPage(page.id)}
            aria-current={isCurrent ? 'page' : undefined}
            title={page.title || 'Tanpa judul'}
            className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm transition-colors ${
              isCurrent ? 'neo-inset-sm font-semibold' : 'hover:opacity-90'
            }`}
            style={{
              paddingLeft: collapsed ? '0.75rem' : `${0.75 + depth * 0.85}rem`,
              color: isCurrent ? 'var(--accent)' : 'var(--text-primary)',
            }}
          >
            <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{page.title || 'Tanpa judul'}</span>}
          </button>
          {!collapsed && children.length > 0 && renderTree(children, depth + 1)}
        </div>
      );
    });

  return (
    <div className="flex h-full flex-col justify-between gap-4 p-3">
      <div className="space-y-4 overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          {!collapsed && (
            <span
              className="px-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-secondary)' }}
            >
              Navigasi
            </span>
          )}
          {onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup navigasi"
              className="neo-button flex h-11 w-11 items-center justify-center"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
              aria-expanded={!collapsed}
              className="neo-button flex h-10 w-10 items-center justify-center"
            >
              {collapsed ? (
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              ) : (
                <ChevronLeft aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <nav aria-label="Ruang kerja Bilotion" className="space-y-1.5">
          <button
            type="button"
            onClick={goDashboard}
            aria-current={view === 'dashboard' ? 'page' : undefined}
            title="Beranda"
            className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm ${
              view === 'dashboard' ? 'neo-inset-sm font-semibold' : ''
            }`}
            style={{ color: view === 'dashboard' ? 'var(--accent)' : 'var(--text-primary)' }}
          >
            <Home aria-hidden="true" className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Beranda</span>}
          </button>

          <button
            type="button"
            onClick={() => createPage()}
            title="Catatan Baru"
            className="neo-button-accent flex min-h-[44px] w-full items-center justify-center gap-2 px-3 text-sm font-semibold"
          >
            <FilePlus2 aria-hidden="true" className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Catatan Baru</span>}
          </button>
        </nav>

        {pinnedPages.length > 0 && (
          <div className="space-y-1">
            {!collapsed && (
              <p
                className="flex items-center gap-1.5 px-2 pt-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Pin aria-hidden="true" className="h-3.5 w-3.5" /> Disematkan
              </p>
            )}
            {renderTree(pinnedPages)}
          </div>
        )}

        <div className="space-y-1">
          {!collapsed && (
            <p
              className="px-2 pt-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-secondary)' }}
            >
              Semua Halaman
            </p>
          )}
          {rootPages.length === 0 ? (
            !collapsed && (
              <p className="px-3 py-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Belum ada catatan aktif. Buat catatan pertama di atas.
              </p>
            )
          ) : (
            renderTree(rootPages)
          )}
        </div>

        {!collapsed && archivedPages.length > 0 && (
          <div className="space-y-1 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => setShowArchive((v) => !v)}
              aria-expanded={showArchive}
              className="flex min-h-[40px] w-full items-center justify-between px-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>Arsip ({archivedPages.length})</span>
              <ChevronRight
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform ${showArchive ? 'rotate-90' : ''}`}
              />
            </button>
            {showArchive &&
              archivedPages.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs"
                >
                  <span className="truncate" style={{ color: 'var(--text-secondary)' }}>
                    {p.title || 'Tanpa judul'}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => restorePage(p.id)}
                      className="rounded px-2 py-1 font-medium"
                      style={{ color: 'var(--accent)' }}
                    >
                      Pulihkan
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePagePermanently(p.id)}
                      aria-label={`Hapus permanen ${p.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {!collapsed && (
        <div
          className="border-t px-2 pt-3 text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          Tersimpan lokal di browser ini.
        </div>
      )}
    </div>
  );
}

export function DesktopSidebar() {
  const { sidebarCollapsed } = useBilotionStore();
  return (
    <aside
      className={`sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 border-r transition-[width] duration-200 lg:block ${
        sidebarCollapsed ? 'w-[76px]' : 'w-64'
      }`}
      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg)' }}
    >
      <SidebarContent collapsed={sidebarCollapsed} />
    </aside>
  );
}

export function MobileNavDrawer() {
  const { sidebarOpen, setSidebarOpen } = useBilotionStore();
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    drawerRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [sidebarOpen, setSidebarOpen]);

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <motion.div
            ref={drawerRef}
            tabIndex={-1}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative h-full w-72 max-w-[85vw] shadow-xl outline-none"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            <SidebarContent collapsed={false} onCloseMobile={() => setSidebarOpen(false)} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function MobileBottomNav() {
  const { view, searchOpen, sidebarOpen, goDashboard, setSearchOpen, setSidebarOpen, createPage } =
    useBilotionStore();

  const activeKey = sidebarOpen
    ? 'pages'
    : searchOpen
    ? 'search'
    : view === 'editor' || view === 'presentation'
    ? 'new'
    : 'home';

  const items = [
    { key: 'home', label: 'Beranda', icon: Home, onClick: goDashboard },
    { key: 'new', label: 'Baru', icon: FilePlus2, onClick: () => createPage() },
    { key: 'search', label: 'Cari', icon: Search, onClick: () => setSearchOpen(true) },
    { key: 'pages', label: 'Halaman', icon: Menu, onClick: () => setSidebarOpen(true) },
  ] as const;

  return (
    <nav
      aria-label="Navigasi bawah mobile"
      className="neo-surface fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            className="relative flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors"
            style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            {isActive && (
              <motion.span
                layoutId="active-dock-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="neo-inset-sm absolute inset-0 rounded-full"
              />
            )}
            <Icon aria-hidden="true" className="relative z-10 h-5 w-5 shrink-0" />
            <AnimatePresence initial={false}>
              {isActive && (
                <motion.span
                  key="label"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 overflow-hidden whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </nav>
  );
}

/* 7. Floating Action Button (FAB) with radial/stacked quick menu */
export function QuickActionFab() {
  const { createPage, setSearchOpen } = useBilotionStore();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotionPref();

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2.5 lg:bottom-6 lg:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
            className="flex flex-col items-end gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen(true);
              }}
              className="neo-button flex min-h-[44px] items-center gap-2 px-4 text-sm font-medium"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              <span>Pencarian Cepat</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                createPage({ templateId: 'tpl-meeting' });
              }}
              className="neo-button flex min-h-[44px] items-center gap-2 px-4 text-sm font-medium"
            >
              <FileText aria-hidden="true" className="h-4 w-4" />
              <span>Dari Template Rapat</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                createPage();
              }}
              className="neo-button-accent flex min-h-[44px] items-center gap-2 px-4 text-sm font-semibold"
            >
              <FilePlus2 aria-hidden="true" className="h-4 w-4" />
              <span>Catatan Baru</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Tutup menu aksi cepat' : 'Buka menu aksi cepat'}
        className="neo-button-accent flex h-14 w-14 items-center justify-center rounded-full"
      >
        <Plus
          aria-hidden="true"
          className={`h-6 w-6 transition-transform duration-200 ${open ? 'rotate-45' : ''}`}
        />
      </button>
    </div>
  );
}

/* Search Modal (Cmd/Ctrl + K) */
export function SearchModal() {
  const { searchOpen, setSearchOpen, pages, openPage, createPage } = useBilotionStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!useBilotionStore.getState().searchOpen);
      }
      if (e.key === 'Escape' && useBilotionStore.getState().searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = pages.filter((p) => !p.isArchived);
    if (!q) return active.slice(0, 6);
    return active.filter((p) => {
      const inTitle = p.title.toLowerCase().includes(q);
      const inBlocks = p.blocks.some((b) => b.content.toLowerCase().includes(q));
      return inTitle || inBlocks;
    });
  }, [pages, query]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian cepat catatan"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="neo-surface relative z-10 w-full max-w-lg p-4"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="bilotion-search" className="sr-only">
                Cari judul atau isi catatan
              </label>
              <div className="neo-inset-sm flex flex-1 items-center gap-2 px-3">
                <Search
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                />
                <input
                  ref={inputRef}
                  id="bilotion-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari judul atau isi catatan..."
                  className="h-11 w-full bg-transparent text-base outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Tutup pencarian"
                className="neo-button flex h-11 w-11 shrink-0 items-center justify-center"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-72 space-y-1.5 overflow-y-auto">
              {results.length === 0 ? (
                <div className="space-y-3 py-6 text-center">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Tidak ada catatan untuk "{query}".
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      createPage({ title: query || 'Catatan Baru' });
                    }}
                    className="neo-button-accent inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-semibold"
                  >
                    <FilePlus2 aria-hidden="true" className="h-4 w-4" />
                    <span>Buat catatan "{query || 'Baru'}"</span>
                  </button>
                </div>
              ) : (
                results.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      openPage(page.id);
                    }}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:opacity-90"
                    style={{ backgroundColor: 'var(--accent-soft)' }}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText aria-hidden="true" className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      <span className="truncate text-sm font-medium">
                        {page.title || 'Tanpa judul'}
                      </span>
                    </div>
                    <span
                      className="font-mono shrink-0 text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {page.wordCount} kata
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* Toast notifications (Swipe to Dismiss) */
export function ToastViewport() {
  const { toasts, dismissToast } = useBilotionStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 left-4 right-20 z-50 flex flex-col gap-2 lg:bottom-6 lg:left-auto lg:right-24 lg:w-80"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <SwipeToDismiss onDismiss={() => dismissToast(toast.id)} label="Geser untuk tutup">
              <div className="neo-surface-sm flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span>{toast.message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Tutup notifikasi"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </SwipeToDismiss>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
