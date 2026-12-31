import { useMemo } from 'react';
import {
  FilePlus2,
  FileText,
  Pin,
  RefreshCw,
} from 'lucide-react';
import { useBilotionStore } from '../../store/useBilotionStore';
import {
  computeStreakDays,
  formatRelativeTime,
  PAGE_TEMPLATES,
} from '../../utils/workspace';
import {
  CountUp,
  MagneticWrapper,
  ParallaxBox,
  TextReveal,
  TiltCard,
} from '../../components/effects/MotionEffects';
import {
  PullToRefresh,
  StickyStackSection,
} from '../../components/gestures/GestureWrappers';
import { CoverGradient, NeoSkeleton } from '../../components/neo/NeoPrimitives';

export function DashboardView() {
  const {
    pages,
    openPage,
    createPage,
    togglePin,
    refreshWorkspace,
    isLoading,
    lastSyncedAt,
  } = useBilotionStore();

  const activePages = useMemo(() => pages.filter((p) => !p.isArchived), [pages]);
  const pinnedPages = useMemo(() => activePages.filter((p) => p.isPinned), [activePages]);
  const recentPages = useMemo(
    () => [...activePages].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6),
    [activePages]
  );

  // Real metrics computed strictly from stored workspace pages (R-17 / R-38)
  const totalWords = useMemo(
    () => activePages.reduce((sum, p) => sum + p.wordCount, 0),
    [activePages]
  );
  const streakDays = useMemo(() => computeStreakDays(pages), [pages]);

  return (
    <PullToRefresh onRefresh={refreshWorkspace}>
      <div className="mx-auto max-w-5xl space-y-10 px-4 pb-28 pt-6 sm:px-6 lg:pb-16 lg:pt-8">
        {/* Hero with Parallax + Text Reveal */}
        <ParallaxBox speed={0.28} className="neo-surface">
          <CoverGradient tone="indigo" className="p-6 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl space-y-2">
                <TextReveal
                  as="h1"
                  text="Ruang kerja catatan Anda."
                  className="font-heading text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl"
                />
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Tulis dokumen berbasis blok, simpan langsung di perangkat ini, dan buka kembali tanpa menunggu jaringan.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <MagneticWrapper maxOffset={10}>
                  <button
                    type="button"
                    onClick={() => createPage()}
                    className="neo-button-accent flex min-h-[44px] items-center gap-2 px-5 text-sm font-semibold"
                  >
                    <FilePlus2 aria-hidden="true" className="h-4 w-4" />
                    <span>Buat Catatan Baru</span>
                  </button>
                </MagneticWrapper>
              </div>
            </div>
          </CoverGradient>
        </ParallaxBox>

        {/* Real Stats Row (Count Up) */}
        <section aria-label="Ringkasan ruang kerja" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="neo-surface-sm p-5">
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Total Dokumen Aktif
            </p>
            {isLoading ? (
              <NeoSkeleton className="mt-2 h-8 w-20" />
            ) : (
              <p className="font-heading mt-1 text-3xl font-bold">
                <CountUp value={activePages.length} />
              </p>
            )}
          </div>
          <div className="neo-surface-sm p-5">
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Jumlah Kata Tersimpan
            </p>
            {isLoading ? (
              <NeoSkeleton className="mt-2 h-8 w-24" />
            ) : (
              <p className="font-heading mt-1 text-3xl font-bold">
                <CountUp value={totalWords} />
              </p>
            )}
          </div>
          <div className="neo-surface-sm p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Streak Aktif (Hari)
              </p>
              <button
                type="button"
                onClick={() => void refreshWorkspace()}
                disabled={isLoading}
                aria-label="Hitung ulang statistik lokal"
                className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={{ color: 'var(--text-secondary)' }}
              >
                <RefreshCw aria-hidden="true" className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {isLoading ? (
              <NeoSkeleton className="mt-2 h-8 w-16" />
            ) : (
              <p className="font-heading mt-1 text-3xl font-bold">
                <CountUp value={streakDays} suffix=" hari" />
              </p>
            )}
          </div>
        </section>

        {/* Sticky Stack: Pinned Pages */}
        <StickyStackSection topOffset={76}>
          <div className="neo-surface p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold">Disematkan</h2>
              <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                {pinnedPages.length} halaman
              </span>
            </div>

            {pinnedPages.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Belum ada catatan yang disematkan. Buka catatan lalu klik tombol sematkan untuk menaruhnya di sini.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {pinnedPages.map((page) => (
                  <TiltCard key={page.id}>
                    <div
                      className="flex h-full flex-col justify-between gap-3 rounded-xl border p-4"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openPage(page.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <h3 className="font-heading truncate text-base font-bold">
                            {page.title || 'Tanpa judul'}
                          </h3>
                          <p
                            className="mt-1 line-clamp-2 text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {page.blocks.find((b) => b.content.trim())?.content ||
                              'Halaman kosong. Klik untuk mulai menulis.'}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePin(page.id)}
                          aria-label={`Lepas sematan ${page.title}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                          style={{ color: 'var(--accent)' }}
                        >
                          <Pin aria-hidden="true" className="h-4 w-4 fill-current" />
                        </button>
                      </div>
                      <div
                        className="font-mono flex items-center justify-between text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <span>{page.wordCount} kata</span>
                        <span>{formatRelativeTime(page.updatedAt)}</span>
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>
        </StickyStackSection>

        {/* Sticky Stack: Recent Pages */}
        <StickyStackSection topOffset={92}>
          <div className="neo-surface p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold">Terakhir Diubah</h2>
              <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                Diperbarui {formatRelativeTime(lastSyncedAt)}
              </span>
            </div>

            {recentPages.length === 0 ? (
              <div className="space-y-3 py-4">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Belum ada catatan aktif di ruang kerja ini.
                </p>
                <button
                  type="button"
                  onClick={() => createPage()}
                  className="neo-button-accent inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-semibold"
                >
                  <FilePlus2 aria-hidden="true" className="h-4 w-4" />
                  <span>Buat Catatan Pertama</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {recentPages.map((page) => (
                  <TiltCard key={page.id}>
                    <button
                      type="button"
                      onClick={() => openPage(page.id)}
                      className="flex h-full w-full flex-col justify-between gap-3 rounded-xl border p-4 text-left transition-colors hover:border-[var(--accent)]"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <FileText
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0"
                            style={{ color: 'var(--accent)' }}
                          />
                          <h3 className="font-heading truncate text-sm font-bold">
                            {page.title || 'Tanpa judul'}
                          </h3>
                        </div>
                        <p
                          className="line-clamp-2 text-xs leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {page.blocks.find((b) => b.content.trim())?.content ||
                            'Halaman kosong.'}
                        </p>
                      </div>
                      <span
                        className="font-mono text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {page.wordCount} kata · {formatRelativeTime(page.updatedAt)}
                      </span>
                    </button>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>
        </StickyStackSection>

        {/* Scroll Snap Horizontal Carousel: Templates */}
        <section aria-label="Template catatan" className="space-y-4">
          <div className="flex items-end justify-between gap-3 px-1">
            <div>
              <h2 className="font-heading text-lg font-bold">Mulai dari Template</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Geser ke samping pada mobile untuk melihat semua format.
              </p>
            </div>
          </div>

          <div className="snap-carousel flex gap-4 overflow-x-auto pb-4">
            {PAGE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => createPage({ templateId: tpl.id })}
                className="neo-surface-sm flex min-w-[260px] max-w-[290px] shrink-0 flex-col justify-between gap-4 p-5 text-left transition-transform active:scale-[0.99] sm:min-w-[270px]"
              >
                <div className="space-y-2">
                  <CoverGradient tone={tpl.coverTone} className="h-14 w-full rounded-xl" />
                  <h3 className="font-heading text-base font-bold">{tpl.name}</h3>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {tpl.description}
                  </p>
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                  Pakai template ini
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </PullToRefresh>
  );
}
