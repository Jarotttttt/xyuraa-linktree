import type { Localized, ProjectCategory } from '../types';

export interface Project {
  id: string;
  category: ProjectCategory;
  /** Kosongkan title untuk menampilkan kartu "Segera Hadir". */
  title: string;
  summary: Localized;
  stack: string[];
  repoUrl?: string;
  demoUrl?: string;
  status?: 'wip' | 'released';
}

const blank = { id: '', en: '' };

// Isi entri di bawah dengan proyek nyata. Tidak perlu menyentuh komponen.
export const PROJECTS: readonly Project[] = [
  { id: 'web-1', category: 'web', title: '', summary: blank, stack: ['React', 'JavaScript', 'HTML', 'CSS'] },
  { id: 'mobile-1', category: 'mobile', title: '', summary: blank, stack: ['Kotlin', 'Jetpack Compose', 'React Native'] },
  { id: 'automation-1', category: 'automation', title: '', summary: blank, stack: ['Rust', 'Python', 'Browser Extension API'] },
  { id: 'bots-1', category: 'bots', title: '', summary: blank, stack: ['JavaScript', 'Python', 'Bot API'] },
];
