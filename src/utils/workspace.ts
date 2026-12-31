import type { Block, PageDocument, PageTemplate } from '../types/index.ts';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function countWordsInBlocks(blocks: Block[]): number {
  const parts: string[] = [];
  for (const b of blocks) {
    if (b.content) parts.push(b.content);
    if (b.table) {
      parts.push(...b.table.headers);
      for (const row of b.table.rows) parts.push(...row);
    }
  }
  const text = parts.join(' ').trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

/** Compute real daily streak from page updatedAt timestamps (no fabricated numbers). */
export function computeStreakDays(pages: PageDocument[]): number {
  const active = pages.filter((p) => !p.isArchived);
  if (active.length === 0) return 0;
  const dayKey = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  const uniqueDays = new Set(active.map((p) => dayKey(p.updatedAt)));
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  // If user has no edits today yet, allow counting consecutive days ending yesterday.
  if (!uniqueDays.has(dayKey(cursor.getTime()))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueDays.has(dayKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Kemarin';
  if (diffDay < 30) return `${diffDay} hari lalu`;
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const PAGE_TEMPLATES: PageTemplate[] = [
  {
    id: 'tpl-meeting',
    name: 'Catatan Rapat',
    description: 'Agenda ringkas, keputusan utama, dan daftar tindak lanjut.',
    coverTone: 'indigo',
    blocks: () => [
      { id: uid('b'), type: 'callout', content: 'Tujuan rapat: tulis hasil utama yang ingin dicapai dalam satu kalimat.' },
      { id: uid('b'), type: 'heading2', content: 'Agenda' },
      { id: uid('b'), type: 'paragraph', content: '1. Ringkasan progres sejak pertemuan terakhir.' },
      { id: uid('b'), type: 'heading2', content: 'Tindak Lanjut' },
      { id: uid('b'), type: 'todo', content: 'Kirim ringkasan keputusan ke seluruh peserta', checked: false },
      { id: uid('b'), type: 'todo', content: 'Jadwalkan tinjauan berikutnya', checked: false },
    ],
  },
  {
    id: 'tpl-research',
    name: 'Riset & Referensi',
    description: 'Struktur catatan bacaan dengan kutipan dan tabel perbandingan.',
    coverTone: 'emerald',
    blocks: () => [
      { id: uid('b'), type: 'heading2', content: 'Pertanyaan Utama' },
      { id: uid('b'), type: 'paragraph', content: 'Apa masalah yang sedang ditelusuri dalam riset ini?' },
      { id: uid('b'), type: 'quote', content: 'Salin kutipan penting dari sumber asli beserta tahunnya.' },
      {
        id: uid('b'),
        type: 'table',
        content: '',
        table: {
          headers: ['Sumber', 'Temuan', 'Catatan'],
          rows: [
            ['Sumber 1', '', ''],
            ['Sumber 2', '', ''],
          ],
        },
      },
    ],
  },
  {
    id: 'tpl-spec',
    name: 'Catatan Teknis',
    description: 'Format arsitektur ringkas lengkap dengan blok kode dan checklist rilis.',
    coverTone: 'slate',
    blocks: () => [
      { id: uid('b'), type: 'heading2', content: 'Konteks' },
      { id: uid('b'), type: 'paragraph', content: 'Jelaskan masalah teknis dan batasan sistem yang relevan.' },
      { id: uid('b'), type: 'code', language: 'ts', content: 'export function example(input: string): string {\n  return input.trim();\n}' },
      { id: uid('b'), type: 'todo', content: 'Uji skenario edge case sebelum merge', checked: false },
    ],
  },
  {
    id: 'tpl-draft',
    name: 'Draf Artikel',
    description: 'Kerangka tulisan dari tesis utama hingga poin penutup.',
    coverTone: 'amber',
    blocks: () => [
      { id: uid('b'), type: 'quote', content: 'Satu kalimat inti yang ingin diingat pembaca.' },
      { id: uid('b'), type: 'heading2', content: 'Pembuka' },
      { id: uid('b'), type: 'paragraph', content: 'Mulai langsung dari situasi nyata atau data yang konkret.' },
      { id: uid('b'), type: 'heading2', content: 'Poin Utama' },
      { id: uid('b'), type: 'paragraph', content: 'Uraikan argumen secara runtut dengan contoh.' },
    ],
  },
];

export function createSeedPages(): PageDocument[] {
  const now = Date.now();
  const dayMs = 86_400_000;
  const welcomeId = 'page_welcome';
  const guideBlocks: Block[] = [
    {
      id: 'b_w1',
      type: 'callout',
      content: 'Ketik / di baris mana pun untuk membuka menu blok (Heading, Quote, To-Do, Kode, Callout, atau Tabel). Semua perubahan tersimpan lokal di browser.',
    },
    { id: 'b_w2', type: 'heading2', content: 'Coba gestur dan navigasi' },
    { id: 'b_w3', type: 'todo', content: 'Geser item To-Do ke kanan atau kiri pada layar sentuh untuk menghapusnya', checked: false },
    { id: 'b_w4', type: 'todo', content: 'Tekan Cmd/Ctrl + K untuk mencari catatan secara instan', checked: true },
    { id: 'b_w5', type: 'todo', content: 'Ubah tema Light (Cloud) ke Dark (Obsidian) lewat tombol di header', checked: false },
    { id: 'b_w6', type: 'quote', content: 'Ruang kerja yang tenang membantu Anda fokus pada ide, bukan pada tombol yang terlalu ramai.' },
    {
      id: 'b_w7',
      type: 'code',
      language: 'ts',
      content: '// Skema inti PageDocument di Bilotion\ninterface PageDocument {\n  id: string;\n  parentId: string | null;\n  title: string;\n  wordCount: number;\n  updatedAt: number;\n}',
    },
  ];
  const archBlocks: Block[] = [
    { id: 'b_a1', type: 'paragraph', content: 'Dokumen ini menyimpan ringkasan keputusan teknis Bilotion versi web MVP sebelum integrasi Tauri v2 dan Capacitor.' },
    {
      id: 'b_a2',
      type: 'table',
      content: '',
      table: {
        headers: ['Lapisan', 'Teknologi', 'Status'],
        rows: [
          ['UI & Token', 'React 19 + Tailwind v4', 'Aktif'],
          ['Animasi', 'Framer Motion + reduced-motion', 'Aktif'],
          ['Penyimpanan', 'LocalStorage (siap migrasi Dexie)', 'Aktif'],
        ],
      },
    },
  ];
  const subBlocks: Block[] = [
    { id: 'b_s1', type: 'heading2', content: 'Daftar periksa kontras Light Mode' },
    { id: 'b_s2', type: 'paragraph', content: 'Teks sekunder diubah dari #64748B (3.76:1) ke #475569 (5.99:1), dan aksen utama diubah dari #6366F1 (3.53:1) ke #4F46E5 (4.97:1) agar memenuhi WCAG AA.' },
  ];

  return [
    {
      id: welcomeId,
      parentId: null,
      title: 'Panduan Awal Bilotion',
      blocks: guideBlocks,
      wordCount: countWordsInBlocks(guideBlocks),
      isPinned: true,
      isArchived: false,
      coverTone: 'indigo',
      updatedAt: now,
      createdAt: now - dayMs,
    },
    {
      id: 'page_arch',
      parentId: null,
      title: 'Arsitektur Ringkas MVP',
      blocks: archBlocks,
      wordCount: countWordsInBlocks(archBlocks),
      isPinned: true,
      isArchived: false,
      coverTone: 'slate',
      updatedAt: now - 3_600_000,
      createdAt: now - dayMs * 2,
    },
    {
      id: 'page_contrast',
      parentId: 'page_arch',
      title: 'Verifikasi Kontras WCAG',
      blocks: subBlocks,
      wordCount: countWordsInBlocks(subBlocks),
      isPinned: false,
      isArchived: false,
      coverTone: 'emerald',
      updatedAt: now - dayMs,
      createdAt: now - dayMs * 2,
    },
  ];
}
