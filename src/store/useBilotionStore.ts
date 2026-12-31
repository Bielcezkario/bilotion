import { create } from 'zustand';
import { Block, BlockType, PageDocument, ThemeMode, ToastItem, ViewMode } from '../types';
import { countWordsInBlocks, createSeedPages, PAGE_TEMPLATES, uid } from '../utils/workspace';

const STORAGE_KEY = 'bilotion_workspace_v1';
const THEME_KEY = 'bilotion_theme_v1';

interface PersistedData {
  pages: PageDocument[];
  lastSyncedAt: number;
}

// shortcut: uses localStorage instead of IndexedDB, upgrade to Dexie when storing large binary embeds or >5MB
function loadWorkspace(): { data: PersistedData; error: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        data: { pages: createSeedPages(), lastSyncedAt: Date.now() },
        error: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    if (!Array.isArray(parsed.pages)) {
      throw new Error('Format data lokal tidak valid.');
    }
    return {
      data: {
        pages: parsed.pages,
        lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : Date.now(),
      },
      error: null,
    };
  } catch (err) {
    return {
      data: { pages: createSeedPages(), lastSyncedAt: Date.now() },
      error: err instanceof Error ? err.message : 'Gagal membaca penyimpanan lokal.',
    };
  }
}

function saveWorkspace(pages: PageDocument[], lastSyncedAt: number): string | null {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ pages, lastSyncedAt }));
    return null;
  } catch {
    return 'Gagal menyimpan ke penyimpanan lokal. Ruang browser mungkin penuh.';
  }
}

function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

interface BilotionState {
  pages: PageDocument[];
  activePageId: string | null;
  view: ViewMode;
  theme: ThemeMode;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  searchOpen: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  lastSyncedAt: number;
  toasts: ToastItem[];

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setView: (view: ViewMode) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setSearchOpen: (open: boolean) => void;
  clearError: () => void;

  openPage: (id: string) => void;
  goDashboard: () => void;
  refreshWorkspace: () => Promise<void>;

  createPage: (options?: { parentId?: string | null; templateId?: string; title?: string }) => string;
  updatePageTitle: (id: string, title: string) => void;
  togglePin: (id: string) => void;
  archivePage: (id: string) => void;
  restorePage: (id: string) => void;
  deletePagePermanently: (id: string) => void;
  updateCoverTone: (id: string, tone: PageDocument['coverTone']) => void;

  addBlock: (pageId: string, type: BlockType, afterBlockId?: string, initialPatch?: Partial<Block>) => string;
  updateBlock: (pageId: string, blockId: string, patch: Partial<Block>) => void;
  removeBlock: (pageId: string, blockId: string) => void;

  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
}

const initial = loadWorkspace();

function createDefaultBlock(type: BlockType): Block {
  if (type === 'table') {
    return {
      id: uid('b'),
      type,
      content: '',
      table: {
        headers: ['Kolom 1', 'Kolom 2', 'Kolom 3'],
        rows: [
          ['', '', ''],
          ['', '', ''],
        ],
      },
    };
  }
  if (type === 'todo') {
    return { id: uid('b'), type, content: '', checked: false };
  }
  if (type === 'code') {
    return { id: uid('b'), type, content: '', language: 'ts' };
  }
  return { id: uid('b'), type, content: '' };
}

export const useBilotionStore = create<BilotionState>((set, get) => {
  const persist = (pages: PageDocument[]) => {
    const lastSyncedAt = Date.now();
    const err = saveWorkspace(pages, lastSyncedAt);
    set({
      pages,
      lastSyncedAt,
      ...(err ? { errorMessage: err } : {}),
    });
  };

  return {
    pages: initial.data.pages,
    activePageId: initial.data.pages[0]?.id ?? null,
    view: 'dashboard',
    theme: loadTheme(),
    sidebarOpen: false,
    sidebarCollapsed: false,
    searchOpen: false,
    isLoading: false,
    errorMessage: initial.error,
    lastSyncedAt: initial.data.lastSyncedAt,
    toasts: [],

    setTheme: (theme) => {
      document.documentElement.setAttribute('data-theme', theme);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // ignore
      }
      set({ theme });
    },

    toggleTheme: () => {
      const next: ThemeMode = get().theme === 'light' ? 'dark' : 'light';
      get().setTheme(next);
    },

    setView: (view) => set({ view }),
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    toggleSidebarCollapsed: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    setSearchOpen: (searchOpen) => set({ searchOpen }),
    clearError: () => set({ errorMessage: null }),

    openPage: (id) => {
      set({ isLoading: true, activePageId: id, view: 'editor', sidebarOpen: false });
      window.setTimeout(() => {
        set({ isLoading: false });
      }, 220);
    },

    goDashboard: () => set({ view: 'dashboard', sidebarOpen: false }),

    refreshWorkspace: async () => {
      set({ isLoading: true });
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      const loaded = loadWorkspace();
      set({
        pages: loaded.data.pages,
        lastSyncedAt: Date.now(),
        errorMessage: loaded.error,
        isLoading: false,
      });
      get().pushToast(
        loaded.error ? 'Sinkronisasi lokal menemui kendala.' : 'Catatan lokal sudah diperbarui.',
        loaded.error ? 'error' : 'success'
      );
    },

    createPage: (options) => {
      const tpl = options?.templateId
        ? PAGE_TEMPLATES.find((t) => t.id === options.templateId)
        : undefined;
      const blocks = tpl ? tpl.blocks() : [createDefaultBlock('paragraph')];
      const now = Date.now();
      const id = uid('page');
      const newPage: PageDocument = {
        id,
        parentId: options?.parentId ?? null,
        title: options?.title ?? (tpl ? tpl.name : 'Catatan Baru'),
        blocks,
        wordCount: countWordsInBlocks(blocks),
        isPinned: false,
        isArchived: false,
        coverTone: tpl ? tpl.coverTone : 'indigo',
        updatedAt: now,
        createdAt: now,
      };
      const nextPages = [newPage, ...get().pages];
      persist(nextPages);
      set({ activePageId: id, view: 'editor', sidebarOpen: false });
      get().pushToast(`Catatan "${newPage.title}" dibuat.`, 'success');
      return id;
    },

    updatePageTitle: (id, title) => {
      const next = get().pages.map((p) =>
        p.id === id ? { ...p, title, updatedAt: Date.now() } : p
      );
      persist(next);
    },

    togglePin: (id) => {
      const target = get().pages.find((p) => p.id === id);
      if (!target) return;
      const next = get().pages.map((p) =>
        p.id === id ? { ...p, isPinned: !p.isPinned, updatedAt: Date.now() } : p
      );
      persist(next);
      get().pushToast(
        target.isPinned ? 'Sematkan dilepas.' : 'Catatan disematkan ke atas.',
        'info'
      );
    },

    archivePage: (id) => {
      const next = get().pages.map((p) =>
        p.id === id || p.parentId === id ? { ...p, isArchived: true, isPinned: false, updatedAt: Date.now() } : p
      );
      persist(next);
      if (get().activePageId === id) {
        set({ view: 'dashboard', activePageId: next.find((p) => !p.isArchived)?.id ?? null });
      }
      get().pushToast('Catatan dipindahkan ke arsip.', 'info');
    },

    restorePage: (id) => {
      const next = get().pages.map((p) =>
        p.id === id ? { ...p, isArchived: false, updatedAt: Date.now() } : p
      );
      persist(next);
      get().pushToast('Catatan dipulihkan dari arsip.', 'success');
    },

    deletePagePermanently: (id) => {
      const next = get().pages.filter((p) => p.id !== id && p.parentId !== id);
      persist(next);
      if (get().activePageId === id) {
        set({ view: 'dashboard', activePageId: next.find((p) => !p.isArchived)?.id ?? null });
      }
      get().pushToast('Catatan dihapus permanen.', 'info');
    },

    updateCoverTone: (id, coverTone) => {
      const next = get().pages.map((p) =>
        p.id === id ? { ...p, coverTone, updatedAt: Date.now() } : p
      );
      persist(next);
    },

    addBlock: (pageId, type, afterBlockId, initialPatch) => {
      const block = { ...createDefaultBlock(type), ...initialPatch };
      const next = get().pages.map((p) => {
        if (p.id !== pageId) return p;
        const idx = afterBlockId ? p.blocks.findIndex((b) => b.id === afterBlockId) : -1;
        const blocks =
          idx === -1
            ? [...p.blocks, block]
            : [...p.blocks.slice(0, idx + 1), block, ...p.blocks.slice(idx + 1)];
        return { ...p, blocks, wordCount: countWordsInBlocks(blocks), updatedAt: Date.now() };
      });
      persist(next);
      return block.id;
    },

    updateBlock: (pageId, blockId, patch) => {
      const next = get().pages.map((p) => {
        if (p.id !== pageId) return p;
        const blocks = p.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b));
        return { ...p, blocks, wordCount: countWordsInBlocks(blocks), updatedAt: Date.now() };
      });
      persist(next);
    },

    removeBlock: (pageId, blockId) => {
      const next = get().pages.map((p) => {
        if (p.id !== pageId) return p;
        const filtered = p.blocks.filter((b) => b.id !== blockId);
        const blocks = filtered.length > 0 ? filtered : [createDefaultBlock('paragraph')];
        return { ...p, blocks, wordCount: countWordsInBlocks(blocks), updatedAt: Date.now() };
      });
      persist(next);
    },

    pushToast: (message, tone = 'info') => {
      const id = uid('toast');
      set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, tone }] }));
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 4200);
    },

    dismissToast: (id) => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    },
  };
});
