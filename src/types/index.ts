export type BlockType =
  | 'heading1'
  | 'heading2'
  | 'paragraph'
  | 'quote'
  | 'todo'
  | 'code'
  | 'callout'
  | 'table'
  | 'image';

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  language?: string;
  table?: TableData;
  imageUrl?: string;
  imageName?: string;
}

export interface PageDocument {
  id: string;
  parentId: string | null;
  title: string;
  blocks: Block[];
  wordCount: number;
  isPinned: boolean;
  isArchived: boolean;
  coverTone: 'indigo' | 'slate' | 'emerald' | 'amber';
  updatedAt: number;
  createdAt: number;
}

export interface PageTemplate {
  id: string;
  name: string;
  description: string;
  coverTone: PageDocument['coverTone'];
  blocks: () => Block[];
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

export type ThemeMode = 'light' | 'dark';
export type ViewMode = 'dashboard' | 'editor' | 'presentation';
