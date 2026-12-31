import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  CheckSquare,
  Code2,
  FilePlus2,
  Heading1,
  Heading2,
  ImagePlus,
  MessageSquareQuote,
  Pin,
  Plus,
  Presentation,
  Quote,
  Square,
  Table2,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { useBilotionStore } from '../../store/useBilotionStore';
import { Block, BlockType, PageDocument } from '../../types';
import { formatRelativeTime } from '../../utils/workspace';
import { TextReveal } from '../../components/effects/MotionEffects';
import { SwipeToDismiss } from '../../components/gestures/GestureWrappers';
import { CoverGradient, EditorSkeleton } from '../../components/neo/NeoPrimitives';

const BLOCK_OPTIONS: { type: BlockType; label: string; desc: string; icon: React.ReactNode }[] = [
  { type: 'paragraph', label: 'Paragraf', desc: 'Teks biasa', icon: <Type aria-hidden="true" className="h-4 w-4" /> },
  { type: 'heading1', label: 'Heading 1', desc: 'Judul bagian besar', icon: <Heading1 aria-hidden="true" className="h-4 w-4" /> },
  { type: 'heading2', label: 'Heading 2', desc: 'Subjudul', icon: <Heading2 aria-hidden="true" className="h-4 w-4" /> },
  { type: 'todo', label: 'To-Do List', desc: 'Checklist geser untuk hapus', icon: <CheckSquare aria-hidden="true" className="h-4 w-4" /> },
  { type: 'quote', label: 'Kutipan', desc: 'Blok kutipan', icon: <Quote aria-hidden="true" className="h-4 w-4" /> },
  { type: 'callout', label: 'Callout', desc: 'Catatan sorotan', icon: <MessageSquareQuote aria-hidden="true" className="h-4 w-4" /> },
  { type: 'code', label: 'Blok Kode', desc: 'JetBrains Mono', icon: <Code2 aria-hidden="true" className="h-4 w-4" /> },
  { type: 'table', label: 'Tabel', desc: 'Tabel 3 kolom', icon: <Table2 aria-hidden="true" className="h-4 w-4" /> },
];

const TONES: PageDocument['coverTone'][] = ['indigo', 'slate', 'emerald', 'amber'];

function BlockRow({
  pageId,
  block,
  onSlashTrigger,
  onEnterAfter,
}: {
  pageId: string;
  block: Block;
  onSlashTrigger: (blockId: string) => void;
  onEnterAfter: (blockId: string) => void;
}) {
  const { updateBlock, removeBlock } = useBilotionStore();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && block.type !== 'code') {
      e.preventDefault();
      onEnterAfter(block.id);
    } else if (e.key === 'Backspace' && block.content === '') {
      e.preventDefault();
      removeBlock(pageId, block.id);
    }
  };

  const handleChange = (value: string) => {
    if (value === '/') {
      updateBlock(pageId, block.id, { content: '' });
      onSlashTrigger(block.id);
      return;
    }
    updateBlock(pageId, block.id, { content: value });
  };

  const autoResize = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  if (block.type === 'todo') {
    return (
      <SwipeToDismiss onDismiss={() => removeBlock(pageId, block.id)} label="Geser untuk hapus tugas">
        <div
          className="flex items-start gap-3 rounded-xl px-2 py-2"
          style={{ backgroundColor: 'var(--bg)' }}
        >
          <button
            type="button"
            onClick={() => updateBlock(pageId, block.id, { checked: !block.checked })}
            aria-pressed={Boolean(block.checked)}
            aria-label={block.checked ? 'Tandai belum selesai' : 'Tandai selesai'}
            className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{ color: block.checked ? 'var(--accent)' : 'var(--text-secondary)' }}
          >
            {block.checked ? (
              <CheckSquare aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Square aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
          <input
            type="text"
            value={block.content}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tulis tugas... (ketik / untuk ubah blok)"
            className={`min-h-[44px] flex-1 bg-transparent text-base outline-none ${
              block.checked ? 'line-through opacity-65' : ''
            }`}
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={() => removeBlock(pageId, block.id)}
            aria-label="Hapus blok tugas"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg opacity-60 hover:opacity-100"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </SwipeToDismiss>
    );
  }

  if (block.type === 'code') {
    return (
      <div className="neo-inset p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            Bahasa:{' '}
            <input
              type="text"
              value={block.language ?? 'ts'}
              onChange={(e) => updateBlock(pageId, block.id, { language: e.target.value })}
              className="font-mono ml-1 w-20 bg-transparent outline-none"
              style={{ color: 'var(--accent)' }}
            />
          </label>
          <button
            type="button"
            onClick={() => removeBlock(pageId, block.id)}
            aria-label="Hapus blok kode"
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
        <textarea
          value={block.content}
          onChange={(e) => {
            updateBlock(pageId, block.id, { content: e.target.value });
            autoResize(e.target);
          }}
          rows={Math.max(3, block.content.split('\n').length)}
          placeholder="// Tulis potongan kode di sini..."
          className="font-mono w-full resize-none bg-transparent text-sm leading-relaxed outline-none"
          style={{ color: 'var(--text-primary)' }}
        />
      </div>
    );
  }

  if (block.type === 'image' && block.imageUrl) {
    return (
      <figure className="neo-surface-sm space-y-3 p-3 sm:p-4">
        <div className="neo-inset-sm overflow-hidden rounded-xl p-1.5">
          <img
            src={block.imageUrl}
            alt={block.imageName || 'Gambar yang diunggah'}
            className="max-h-[460px] w-full rounded-lg object-contain"
          />
        </div>
        <figcaption className="flex items-center justify-between gap-2 px-1">
          <span className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
            {block.imageName || 'Gambar'}
          </span>
          <button
            type="button"
            onClick={() => removeBlock(pageId, block.id)}
            aria-label="Hapus gambar"
            className="neo-button flex h-9 items-center gap-1.5 px-3 text-xs font-medium"
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Hapus gambar</span>
          </button>
        </figcaption>
      </figure>
    );
  }

  if (block.type === 'table' && block.table) {
    const table = block.table;
    const updateHeader = (colIdx: number, val: string) => {
      const headers = table.headers.map((h, i) => (i === colIdx ? val : h));
      updateBlock(pageId, block.id, { table: { ...table, headers } });
    };
    const updateCell = (rowIdx: number, colIdx: number, val: string) => {
      const rows = table.rows.map((r, ri) =>
        ri === rowIdx ? r.map((c, ci) => (ci === colIdx ? val : c)) : r
      );
      updateBlock(pageId, block.id, { table: { ...table, rows } });
    };
    const addRow = () => {
      updateBlock(pageId, block.id, {
        table: { ...table, rows: [...table.rows, table.headers.map(() => '')] },
      });
    };

    return (
      <div className="space-y-2">
        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
          <table className="w-full min-w-[440px] border-collapse text-sm">
            <thead>
              <tr style={{ backgroundColor: 'var(--accent-soft)' }}>
                {table.headers.map((h, ci) => (
                  <th key={ci} className="border-b px-3 py-2 text-left" style={{ borderColor: 'var(--border-subtle)' }}>
                    <input
                      type="text"
                      value={h}
                      onChange={(e) => updateHeader(ci, e.target.value)}
                      aria-label={`Header kolom ${ci + 1}`}
                      className="w-full bg-transparent text-sm font-semibold outline-none"
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border-b px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
                      <input
                        type="text"
                        value={cell}
                        onChange={(e) => updateCell(ri, ci, e.target.value)}
                        aria-label={`Baris ${ri + 1} kolom ${ci + 1}`}
                        placeholder="..."
                        className="w-full bg-transparent text-sm outline-none"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={addRow}
            className="text-xs font-semibold"
            style={{ color: 'var(--accent)' }}
          >
            + Tambah baris
          </button>
          <button
            type="button"
            onClick={() => removeBlock(pageId, block.id)}
            className="text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Hapus tabel
          </button>
        </div>
      </div>
    );
  }

  const isHeading1 = block.type === 'heading1';
  const isHeading2 = block.type === 'heading2';
  const isQuote = block.type === 'quote';
  const isCallout = block.type === 'callout';

  return (
    <div
      className={`group flex items-start gap-2 rounded-xl transition-colors ${
        isQuote ? 'border-l-4 pl-4 py-1' : ''
      } ${isCallout ? 'neo-inset-sm p-4' : ''}`}
      style={isQuote ? { borderColor: 'var(--accent)' } : undefined}
    >
      <textarea
        value={block.content}
        onChange={(e) => {
          handleChange(e.target.value);
          autoResize(e.target);
        }}
        onKeyDown={handleKeyDown}
        rows={1}
        placeholder={
          isHeading1
            ? 'Heading 1'
            : isHeading2
            ? 'Heading 2'
            : isQuote
            ? 'Tulis kutipan...'
            : isCallout
            ? 'Tulis catatan sorotan...'
            : "Tulis sesuatu, atau ketik '/' untuk menu blok"
        }
        className={`w-full resize-none bg-transparent leading-relaxed outline-none ${
          isHeading1
            ? 'font-heading text-2xl font-bold'
            : isHeading2
            ? 'font-heading text-xl font-bold'
            : isQuote
            ? 'text-base italic'
            : 'text-base'
        }`}
        style={{ color: 'var(--text-primary)' }}
      />
      <button
        type="button"
        onClick={() => removeBlock(pageId, block.id)}
        aria-label="Hapus blok"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg opacity-40 hover:opacity-100"
        style={{ color: 'var(--text-secondary)' }}
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}

export function BlockEditorView() {
  const {
    pages,
    activePageId,
    isLoading,
    view,
    setView,
    updatePageTitle,
    togglePin,
    archivePage,
    createPage,
    addBlock,
    updateBlock,
    updateCoverTone,
    pushToast,
  } = useBilotionStore();

  const [slashTargetId, setSlashTargetId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !page) return;
    if (!file.type.startsWith('image/')) {
      pushToast('File harus berupa gambar.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      pushToast('Ukuran gambar maksimal 5MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        pushToast('Gagal membaca file gambar.', 'error');
        return;
      }
      addBlock(page.id, 'image', undefined, {
        imageUrl: reader.result,
        imageName: file.name,
        content: '',
      });
      pushToast(`Gambar "${file.name}" ditambahkan.`, 'success');
    };
    reader.onerror = () => {
      pushToast('Gagal membaca file gambar.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const page = useMemo(() => pages.find((p) => p.id === activePageId), [pages, activePageId]);
  const childPages = useMemo(
    () => (page ? pages.filter((p) => !p.isArchived && p.parentId === page.id) : []),
    [pages, page]
  );

  if (isLoading) return <EditorSkeleton />;

  if (!page) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-xl font-bold">Pilih atau buat catatan</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Belum ada halaman yang dibuka saat ini.
        </p>
        <button
          type="button"
          onClick={() => createPage()}
          className="neo-button-accent mt-5 inline-flex min-h-[44px] items-center gap-2 px-5 text-sm font-semibold"
        >
          <FilePlus2 aria-hidden="true" className="h-4 w-4" />
          <span>Catatan Baru</span>
        </button>
      </div>
    );
  }

  /* Presentation Mode (Vertical Scroll Snap) */
  if (view === 'presentation') {
    return (
      <div className="snap-presentation fixed inset-0 z-50 overflow-y-auto" style={{ backgroundColor: 'var(--bg)' }}>
        <button
          type="button"
          onClick={() => setView('editor')}
          className="neo-button fixed right-4 top-4 z-50 flex min-h-[44px] items-center gap-2 px-4 text-sm font-semibold"
        >
          <X aria-hidden="true" className="h-4 w-4" />
          <span>Keluar Presentasi</span>
        </button>
        <section className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
          <TextReveal
            as="h1"
            text={page.title || 'Tanpa judul'}
            className="font-heading max-w-3xl text-3xl font-extrabold sm:text-5xl"
          />
          <p className="font-mono mt-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Gulir ke bawah untuk slide berikutnya ({page.blocks.length} blok)
          </p>
        </section>
        {page.blocks.map((block, index) => (
          <section
            key={block.id}
            className="flex min-h-[100dvh] flex-col items-center justify-center px-6"
          >
            <div className="neo-surface max-w-2xl p-8 sm:p-10">
              <p className="font-mono mb-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Slide {index + 1} / {page.blocks.length}
              </p>
              {block.type === 'image' && block.imageUrl ? (
                <img
                  src={block.imageUrl}
                  alt={block.imageName || 'Gambar presentasi'}
                  className="max-h-[60vh] w-full rounded-xl object-contain"
                />
              ) : (
                <p className="font-heading text-xl font-semibold leading-relaxed sm:text-2xl">
                  {block.content || (block.table ? block.table.headers.join(' | ') : '(Blok kosong)')}
                </p>
              )}
            </div>
          </section>
        ))}
      </div>
    );
  }

  const handleSelectBlockType = (type: BlockType) => {
    if (slashTargetId) {
      updateBlock(page.id, slashTargetId, {
        type,
        ...(type === 'todo' ? { checked: false } : {}),
        ...(type === 'code' ? { language: 'ts' } : {}),
        ...(type === 'table'
          ? {
              table: {
                headers: ['Kolom 1', 'Kolom 2', 'Kolom 3'],
                rows: [
                  ['', '', ''],
                  ['', '', ''],
                ],
              },
            }
          : {}),
      });
      setSlashTargetId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pb-32 pt-6 sm:px-6 lg:pb-16">
      {/* Cover Banner */}
      <CoverGradient
        tone={page.coverTone}
        className="neo-surface flex min-h-[120px] flex-col justify-between gap-4 p-5 sm:min-h-[144px] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2" role="group" aria-label="Pilih warna sampul">
            {TONES.map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => updateCoverTone(page.id, tone)}
                aria-label={`Warna sampul ${tone}`}
                aria-pressed={page.coverTone === tone}
                className={`h-7 w-7 rounded-full border-2 ${
                  page.coverTone === tone ? 'scale-110' : 'opacity-70'
                }`}
                style={{
                  borderColor: page.coverTone === tone ? 'var(--accent)' : 'transparent',
                  backgroundColor:
                    tone === 'indigo'
                      ? '#4F46E5'
                      : tone === 'slate'
                      ? '#475569'
                      : tone === 'emerald'
                      ? '#047857'
                      : '#B45309',
                }}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView('presentation')}
              className="neo-button flex h-10 items-center gap-1.5 px-3 text-xs font-semibold"
            >
              <Presentation aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Presentasi</span>
            </button>
            <button
              type="button"
              onClick={() => togglePin(page.id)}
              aria-pressed={page.isPinned}
              className="neo-button flex h-10 items-center gap-1.5 px-3 text-xs font-semibold"
              style={page.isPinned ? { color: 'var(--accent)' } : undefined}
            >
              <Pin aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{page.isPinned ? 'Disematkan' : 'Sematkan'}</span>
            </button>
            <button
              type="button"
              onClick={() => archivePage(page.id)}
              aria-label="Arsipkan halaman"
              className="neo-button flex h-10 w-10 items-center justify-center"
            >
              <Archive aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="font-mono flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span>{page.wordCount} kata</span>
          <span>·</span>
          <span>Diubah {formatRelativeTime(page.updatedAt)}</span>
        </div>
      </CoverGradient>

      {/* Title Input */}
      <div className="space-y-1">
        <label htmlFor="page-title-input" className="sr-only">
          Judul halaman
        </label>
        <input
          id="page-title-input"
          type="text"
          value={page.title}
          onChange={(e) => updatePageTitle(page.id, e.target.value)}
          placeholder="Judul halaman..."
          className="font-heading w-full bg-transparent text-2xl font-extrabold tracking-tight outline-none sm:text-4xl"
          style={{ color: 'var(--text-primary)' }}
        />
      </div>

      {/* Block Toolbar (add blocks directly) */}
      <div
        className="flex flex-wrap items-center gap-2 border-y py-3"
        style={{ borderColor: 'var(--border-subtle)' }}
        role="toolbar"
        aria-label="Tambah blok"
      >
        {BLOCK_OPTIONS.map((opt) => (
          <button
            key={opt.type}
            type="button"
            onClick={() => addBlock(page.id, opt.type)}
            className="neo-button flex h-9 items-center gap-1.5 px-3 text-xs font-medium"
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="neo-button flex h-9 items-center gap-1.5 px-3 text-xs font-medium"
          style={{ color: 'var(--accent)' }}
        >
          <ImagePlus aria-hidden="true" className="h-4 w-4" />
          <span>Upload Gambar</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageFileChange}
          className="sr-only"
          aria-label="Pilih file gambar maksimal 5MB"
        />
      </div>

      {/* Slash Command Picker */}
      {slashTargetId && (
        <div
          role="dialog"
          aria-label="Pilih tipe blok"
          className="neo-surface-sm space-y-2 p-3"
        >
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Ubah blok menjadi
            </span>
            <button
              type="button"
              onClick={() => setSlashTargetId(null)}
              aria-label="Tutup menu blok"
              className="flex h-8 w-8 items-center justify-center rounded-lg"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {BLOCK_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => handleSelectBlockType(opt.type)}
                className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors"
                style={{ backgroundColor: 'var(--accent-soft)' }}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Blocks */}
      <div className="space-y-3">
        {page.blocks.map((block) => (
          <BlockRow
            key={block.id}
            pageId={page.id}
            block={block}
            onSlashTrigger={(id) => setSlashTargetId(id)}
            onEnterAfter={(id) => addBlock(page.id, 'paragraph', id)}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => addBlock(page.id, 'paragraph')}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed text-sm font-medium transition-colors hover:border-[var(--accent)]"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
        <span>Tambah blok paragraf</span>
      </button>

      {/* Nested Subpages */}
      <section className="space-y-3 border-t pt-6" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-bold">Sub-halaman</h2>
          <button
            type="button"
            onClick={() => createPage({ parentId: page.id, title: 'Sub-halaman Baru' })}
            className="neo-button flex h-10 items-center gap-1.5 px-3 text-xs font-semibold"
          >
            <FilePlus2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Tambah sub-halaman</span>
          </button>
        </div>
        {childPages.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Belum ada sub-halaman di dalam catatan ini.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {childPages.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => useBilotionStore.getState().openPage(child.id)}
                className="neo-surface-sm flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="truncate text-sm font-semibold">
                  {child.title || 'Tanpa judul'}
                </span>
                <span className="font-mono shrink-0 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {child.wordCount} kata
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
