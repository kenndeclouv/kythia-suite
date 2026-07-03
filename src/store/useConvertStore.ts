import { create } from 'zustand';

export interface FileItem {
  path: string;
  name: string;
  status: 'idle' | 'converting' | 'success' | 'error';
  error?: string;
  progress?: number;
  outputPath?: string;
  originalSize?: number;
  newSize?: number;
}

interface ConvertState {
  files: FileItem[];
  targetFormat: string;
  isConverting: boolean;
  quality: number;
  
  setFiles: (files: FileItem[] | ((prev: FileItem[]) => FileItem[])) => void;
  setTargetFormat: (format: string) => void;
  setIsConverting: (converting: boolean) => void;
  setQuality: (quality: number) => void;
  updateFileStatus: (path: string, status: FileItem['status'], error?: string) => void;
}

export const useConvertStore = create<ConvertState>((set) => ({
  files: [],
  targetFormat: 'mp4',
  isConverting: false,
  quality: 90,

  setFiles: (files) => set((state) => ({ 
    files: typeof files === 'function' ? files(state.files) : files 
  })),
  setTargetFormat: (targetFormat) => set({ targetFormat }),
  setIsConverting: (isConverting) => set({ isConverting }),
  setQuality: (quality) => set({ quality }),
  
  updateFileStatus: (path, status, error) => set((state) => ({
    files: state.files.map(f => f.path === path ? { ...f, status, error } : f)
  }))
}));
