import type { Localized, SkillCategory } from '../types';

export interface SkillItem {
  id: string;
  name: string;
  /** Satu skill boleh muncul di beberapa kategori (mis. Kotlin = mobile + bahasa). */
  categories: SkillCategory[];
  ecosystem: string;
  summary: Localized;
  useCases: Localized<string[]>;
}

export const SKILL_TABS = ['all', 'web', 'mobile', 'languages', 'automation', 'bots', 'system'] as const;
export const SKILL_GROUP_ORDER: SkillCategory[] = ['web', 'languages', 'mobile', 'automation', 'bots', 'system'];

export const SKILLS_DATA: readonly SkillItem[] = [
  {
    id: 'rust',
    name: 'Rust',
    categories: ['languages'],
    ecosystem: 'Cargo · CLI · Systems',
    summary: {
      id: 'Digunakan untuk membangun automation tools berkecepatan tinggi, utilitas CLI, dan eksperimen software yang aman secara memori.',
      en: 'Used to build high-speed automation tools, CLI utilities, and memory-safe software experiments.',
    },
    useCases: {
      id: ['CLI automation utilities', 'Eksperimen performa tinggi', 'Parsing & pemrosesan file cepat'],
      en: ['CLI automation utilities', 'High-performance experiments', 'Fast file parsing & processing'],
    },
  },
  {
    id: 'python',
    name: 'Python',
    categories: ['languages'],
    ecosystem: 'Scripting · Automation · Bots',
    summary: {
      id: 'Andalan untuk scripting cepat, workflow otomasi, scraping, serta prototyping bot Telegram.',
      en: 'Go-to language for rapid scripting, automation workflows, scraping, and Telegram bot prototyping.',
    },
    useCases: {
      id: ['Task & workflow automation', 'Integrasi API Telegram bot', 'Utilitas produktivitas harian'],
      en: ['Task & workflow automation', 'Telegram bot API integration', 'Daily productivity utilities'],
    },
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    categories: ['web', 'languages'],
    ecosystem: 'ESNext · DOM · Node.js',
    summary: {
      id: 'Fondasi utama untuk aplikasi web interaktif, browser extension, serta runtime bot WhatsApp & Telegram.',
      en: 'Core foundation for interactive web apps, browser extensions, and WhatsApp & Telegram bot runtimes.',
    },
    useCases: {
      id: ['Aplikasi web modern', 'Browser extension scripts', 'Event-driven chat bots'],
      en: ['Modern web applications', 'Browser extension scripts', 'Event-driven chat bots'],
    },
  },
  {
    id: 'react',
    name: 'React',
    categories: ['web'],
    ecosystem: 'Hooks · SPA · Component UI',
    summary: {
      id: 'Membangun antarmuka web modular yang responsif, interaktif, dan terstruktur rapi.',
      en: 'Building responsive, interactive, and cleanly structured modular web interfaces.',
    },
    useCases: {
      id: ['Single-page applications', 'Dashboard & developer tools', 'Komponen UI interaktif'],
      en: ['Single-page applications', 'Dashboards & developer tools', 'Interactive UI components'],
    },
  },
  {
    id: 'html-css',
    name: 'HTML & CSS',
    categories: ['web'],
    ecosystem: 'Semantic Markup · Responsive Layout',
    summary: {
      id: 'Struktur semantik, tata letak modern, glassmorphism, dan animasi antarmuka yang ringan.',
      en: 'Semantic structure, modern layouts, glassmorphism, and lightweight interface animations.',
    },
    useCases: {
      id: ['Layout responsif lintas layar', 'UI extension popup', 'Micro-interactions CSS'],
      en: ['Cross-viewport responsive layouts', 'Extension popup UI', 'CSS micro-interactions'],
    },
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    categories: ['mobile', 'languages'],
    ecosystem: 'Android · Coroutines · Modern JVM',
    summary: {
      id: 'Bahasa utama untuk eksplorasi pengembangan aplikasi Android native dengan sintaks modern dan ringkas.',
      en: 'Primary language for native Android app exploration with clean, expressive modern syntax.',
    },
    useCases: {
      id: ['Aplikasi Android native', 'Arsitektur modern Kotlin', 'Integrasi utilitas mobile'],
      en: ['Native Android applications', 'Modern Kotlin architecture', 'Mobile utility integration'],
    },
  },
  {
    id: 'jetpack-compose',
    name: 'Jetpack Compose',
    categories: ['mobile'],
    ecosystem: 'Declarative Android UI · Material',
    summary: {
      id: 'Membangun UI Android secara deklaratif dengan state management yang bersih dan komponen reaktif.',
      en: 'Crafting declarative Android interfaces with clean state management and reactive components.',
    },
    useCases: {
      id: ['Antarmuka Android deklaratif', 'Komponen animasi mobile', 'State-driven screens'],
      en: ['Declarative Android UI', 'Animated mobile components', 'State-driven screens'],
    },
  },
  {
    id: 'react-native',
    name: 'React Native',
    categories: ['mobile'],
    ecosystem: 'Cross-Platform · Mobile JS',
    summary: {
      id: 'Mengembangkan aplikasi mobile lintas platform menggunakan paradigma komponen React.',
      en: 'Developing cross-platform mobile applications using the React component paradigm.',
    },
    useCases: {
      id: ['Aplikasi mobile Android & iOS', 'Prototipe produk cepat', 'Navigasi & UI mobile'],
      en: ['Android & iOS mobile apps', 'Rapid product prototyping', 'Mobile navigation & UI'],
    },
  },
  {
    id: 'java',
    name: 'Java',
    categories: ['mobile', 'languages'],
    ecosystem: 'JVM · OOP · Android Fundamentals',
    summary: {
      id: 'Pemahaman kuat konsep berorientasi objek, ekosistem JVM, dan dasar pengembangan Android.',
      en: 'Solid grasp of object-oriented design, the JVM ecosystem, and Android fundamentals.',
    },
    useCases: {
      id: ['Dasar aplikasi Android', 'Pemrograman berorientasi objek', 'Tools berbasis JVM'],
      en: ['Android foundations', 'Object-oriented programming', 'JVM-based tooling'],
    },
  },
  {
    id: 'automation-extensions',
    name: 'Automation & Browser Extensions',
    categories: ['automation'],
    ecosystem: 'WebExtensions · Scripts · Workflow Tools',
    summary: {
      id: 'Mengubah tugas berulang menjadi automation tools, ekstensi browser, dan software utility yang siap pakai.',
      en: 'Turning repetitive workflows into practical automation tools, browser extensions, and software utilities.',
    },
    useCases: {
      id: ['Ekstensi Chrome/Firefox', 'Automasi tugas berulang', 'Utilitas produktivitas'],
      en: ['Chrome/Firefox extensions', 'Repetitive task automation', 'Productivity utilities'],
    },
  },
  {
    id: 'wa-tg-bots',
    name: 'WhatsApp & Telegram Bots',
    categories: ['bots'],
    ecosystem: 'Command Handlers · Webhooks · Media',
    summary: {
      id: 'Merancang bot interaktif untuk WhatsApp dan Telegram dengan command parser, notifikasi otomatis, dan integrasi API.',
      en: 'Designing interactive WhatsApp and Telegram bots with command parsers, automated alerts, and API bridges.',
    },
    useCases: {
      id: ['Bot perintah grup & pribadi', 'Otomasi notifikasi real-time', 'Integrasi layanan eksternal'],
      en: ['Group & personal command bots', 'Real-time alert automation', 'External service bridges'],
    },
  },
  {
    id: 'linux',
    name: 'Linux Fundamentals',
    categories: ['system'],
    ecosystem: 'Shell · Permissions · Process Env',
    summary: {
      id: 'Pemahaman dasar sistem operasi Linux untuk lingkungan pengembangan, skrip shell, dan pengelolaan proses.',
      en: 'Foundational Linux fluency for development environments, shell scripting, and process management.',
    },
    useCases: {
      id: ['Navigasi terminal & shell', 'Manajemen service & skrip', 'Lingkungan dev harian'],
      en: ['Terminal & shell workflows', 'Service & script management', 'Daily dev environment'],
    },
  },
];
