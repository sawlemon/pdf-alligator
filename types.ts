export interface PageText {
  pageNumber: number;
  text: string;
}

export interface ChapterDefinition {
  title: string;
  startPage: number; // 1-based index
  endPage: number; // 1-based index
  summary?: string;
}

export interface ProcessingStep {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  message: string;
}

export interface SplitResult {
  fileName: string;
  blob: Blob;
  pageCount: number;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  CONFIRMING = 'CONFIRMING',
  SPLITTING = 'SPLITTING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}