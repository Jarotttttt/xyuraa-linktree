import type { ProjectCategory, SkillCategory } from '../types';

export type { Locale } from '../types';

/** Teks kaya: string biasa atau potongan berwarna. Menggantikan JSX duplikat per bahasa. */
export type Rich = ReadonlyArray<string | { text: string; tone: 'cyan' | 'pink' | 'violet' | 'white' }>;

export interface Dictionary {
  nav: { home: string; skills: string; projects: string; contact: string };
  controls: { language: string; fxFull: string; fxContrast: string; fxTooltip: string };
  home: {
    greeting: string;
    kicker: string;
    avatarAlt: string;
    bio: Rich[];
    focusTitle: string;
    focusText: string;
    projectsCta: string;
    extraTitle: string;
    extraItems: string[];
  };
  skills: {
    title: string;
    subtitle: string;
    tabs: Record<'all' | SkillCategory, string>;
    groups: Record<SkillCategory, string>;
    detailTitle: string;
  };
  projects: {
    title: string;
    subtitle: string;
    filters: Record<'all' | ProjectCategory, string>;
    categories: Record<ProjectCategory, string>;
    placeholderTitle: string;
    placeholderSummary: string;
    placeholderStatus: string;
    statuses: { wip: string; released: string };
    open: string;
    close: string;
    stackLabel: string;
    repo: string;
    demo: string;
    placeholderHint: string;
  };
  contact: {
    title: string;
    subtitle: string;
    channels: string;
    copyEmail: string;
    copyTelegram: string;
    copied: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    validationError: string;
    success: string;
    openMail: string;
    send: string;
    sending: string;
    sentOk: string;
    sendError: string;
  };
}

export const COPY: Record<'id' | 'en', Dictionary> = {
  id: {
    nav: { home: 'Beranda', skills: 'Keahlian', projects: 'Proyek', contact: 'Kontak' },
    controls: {
      language: 'Ganti bahasa',
      fxFull: 'Atmosfer Penuh',
      fxContrast: 'Kontras Tinggi',
      fxTooltip: 'Sesuaikan efek kanvas dan ketebalan kaca untuk kenyamanan baca',
    },
    home: {
      greeting: 'Halo! Gua Xyuraa',
      kicker: 'Software Developer · 18 Tahun · Builder',
      avatarAlt: 'Xyuraa — avatar robot pixel',
      bio: [
        [
          'Gua ',
          { text: 'Xyuraa', tone: 'cyan' },
          ', developer berusia ',
          { text: '18 tahun', tone: 'white' },
          ' yang fokus pada ',
          { text: 'pengembangan web & mobile', tone: 'cyan' },
          ' serta ',
          { text: 'automation tools', tone: 'pink' },
          '. Gua senang mengeksplorasi berbagai teknologi dan mengubah ide menjadi browser extension, bot WhatsApp & Telegram, serta software yang benar-benar bisa digunakan.',
        ],
        [
          'Gua juga suka bereksperimen dengan ',
          { text: 'Rust, Python, JavaScript, Java, dan Kotlin', tone: 'violet' },
          '—mulai dari React, React Native, dan Jetpack Compose hingga dasar sistem operasi ',
          { text: 'Linux', tone: 'cyan' },
          '. Selalu penasaran, selalu membangun hal baru.',
        ],
      ],
      focusTitle: 'Fokus Karya',
      focusText:
        'Gua tertarik untuk terus mempelajari hal-hal baru, bereksperimen dengan teknologi, dan mengubah ide menjadi produk atau tools yang benar-benar bisa digunakan.',
      projectsCta: 'Lihat Proyek',
      extraTitle: 'Data Singkat',
      extraItems: [
        'Usia 18 tahun',
        'Web, Mobile, Automation & Bot',
        'Dasar-dasar sistem operasi Linux',
        'Eksplorasi & bangun tools nyata',
      ],
    },
    skills: {
      title: 'Keahlian & Teknologi',
      subtitle: 'Pilih kategori atau klik teknologi untuk melihat ekosistem dan penerapannya.',
      tabs: { all: 'Semua', web: 'Web', mobile: 'Mobile', languages: 'Bahasa', automation: 'Otomasi', bots: 'Bots', system: 'Linux' },
      groups: {
        web: 'Web Development',
        mobile: 'Mobile',
        languages: 'Bahasa Pemrograman',
        automation: 'Otomasi & Tools',
        bots: 'Bot Development',
        system: 'Sistem',
      },
      detailTitle: 'Cakupan Penerapan',
    },
    projects: {
      title: 'Proyek',
      subtitle: 'Karya web, mobile, otomasi, dan bot. Klik kartu untuk melihat detail.',
      filters: { all: 'Semua', web: 'Web', mobile: 'Mobile', automation: 'Automation & Ext', bots: 'Bots' },
      categories: {
        web: 'Web Development',
        mobile: 'Mobile Development',
        automation: 'Automation & Extension',
        bots: 'WhatsApp & Telegram Bot',
      },
      placeholderTitle: '[Judul Proyek — Segera Hadir]',
      placeholderSummary: 'Slot ini menunggu proyek nyata. Isi di src/data/projects.ts.',
      placeholderStatus: 'Segera Hadir',
      statuses: { wip: 'Dalam Pengembangan', released: 'Dirilis' },
      open: 'Lihat Detail',
      close: 'Tutup',
      stackLabel: 'Stack',
      repo: 'Repositori',
      demo: 'Demo',
      placeholderHint: 'Proyek ini belum diisi. Edit entri-nya di src/data/projects.ts.',
    },
    contact: {
      title: 'Kontak & Sosial Media',
      subtitle: 'Terhubung lewat YouTube, Instagram, TikTok, Telegram, atau kirim pesan langsung.',
      channels: 'Saluran & Sosial Media',
      copyEmail: 'Salin Email',
      copyTelegram: 'Salin Telegram',
      copied: 'Tersalin',
      formTitle: 'Kirim Pesan Langsung',
      nameLabel: 'Nama',
      namePlaceholder: 'Nama Anda',
      emailLabel: 'Email',
      emailPlaceholder: 'email@domain.com',
      messageLabel: 'Pesan',
      messagePlaceholder: 'Ceritakan ide, proyek, atau tools yang ingin didiskusikan...',
      submit: 'Siapkan Pesan',
      validationError: 'Harap isi nama, email valid, dan pesan minimal 10 karakter.',
      success: 'Pesan siap dikirim lewat aplikasi email Anda.',
      openMail: 'Buka Aplikasi Email',
      send: 'Kirim Pesan',
      sending: 'Mengirim…',
      sentOk: 'Pesan terkirim. Terima kasih, nanti gua balas!',
      sendError: 'Gagal mengirim. Coba lagi, atau kirim lewat aplikasi email.',
    },
  },
  en: {
    nav: { home: 'Home', skills: 'Skills', projects: 'Projects', contact: 'Contact' },
    controls: {
      language: 'Change language',
      fxFull: 'Full Atmosphere',
      fxContrast: 'High Contrast',
      fxTooltip: 'Adjust canvas effects and glass opacity for reading comfort',
    },
    home: {
      greeting: "Hi! I'm Xyuraa",
      kicker: 'Software Developer · Age 18 · Builder',
      avatarAlt: 'Xyuraa — pixel robot avatar',
      bio: [
        [
          "I'm ",
          { text: 'Xyuraa', tone: 'cyan' },
          ', an ',
          { text: '18-year-old', tone: 'white' },
          ' developer focused on ',
          { text: 'web & mobile development', tone: 'cyan' },
          ' and ',
          { text: 'automation tools', tone: 'pink' },
          '. I love exploring diverse technologies and turning ideas into browser extensions, WhatsApp & Telegram bots, and software people can actually use.',
        ],
        [
          'I also enjoy tinkering with ',
          { text: 'Rust, Python, JavaScript, Java, and Kotlin', tone: 'violet' },
          '—from React, React Native, and Jetpack Compose to ',
          { text: 'Linux', tone: 'cyan' },
          ' fundamentals. Always curious, always building.',
        ],
      ],
      focusTitle: 'Builder Focus',
      focusText:
        'I love learning new concepts, experimenting with technology, and turning raw ideas into real software products and tools.',
      projectsCta: 'View Projects',
      extraTitle: 'Quick Facts',
      extraItems: [
        '18 years old',
        'Web, Mobile, Automation & Bots',
        'Linux OS fundamentals',
        'Explore & ship usable tools',
      ],
    },
    skills: {
      title: 'Skills & Technology',
      subtitle: 'Filter by discipline or select any technology to inspect its applied context.',
      tabs: { all: 'All', web: 'Web', mobile: 'Mobile', languages: 'Languages', automation: 'Automation', bots: 'Bots', system: 'Linux' },
      groups: {
        web: 'Web Development',
        mobile: 'Mobile',
        languages: 'Languages',
        automation: 'Automation & Tools',
        bots: 'Bot Development',
        system: 'System',
      },
      detailTitle: 'Applied Context',
    },
    projects: {
      title: 'Projects',
      subtitle: 'Web, mobile, automation, and bot work. Click a card for details.',
      filters: { all: 'All', web: 'Web', mobile: 'Mobile', automation: 'Automation & Ext', bots: 'Bots' },
      categories: {
        web: 'Web Development',
        mobile: 'Mobile Development',
        automation: 'Automation & Extension',
        bots: 'WhatsApp & Telegram Bot',
      },
      placeholderTitle: '[Project Title — Coming Soon]',
      placeholderSummary: 'This slot is waiting for a real project. Fill it in src/data/projects.ts.',
      placeholderStatus: 'Coming Soon',
      statuses: { wip: 'In Progress', released: 'Released' },
      open: 'View Details',
      close: 'Close',
      stackLabel: 'Stack',
      repo: 'Repository',
      demo: 'Demo',
      placeholderHint: 'This project is not filled in yet. Edit its entry in src/data/projects.ts.',
    },
    contact: {
      title: 'Contact & Socials',
      subtitle: 'Connect via YouTube, Instagram, TikTok, Telegram, or send a direct message.',
      channels: 'Channels & Social Media',
      copyEmail: 'Copy Email',
      copyTelegram: 'Copy Telegram',
      copied: 'Copied',
      formTitle: 'Send a Direct Message',
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@domain.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Share the idea, tool, or project you want to build...',
      submit: 'Prepare Message',
      validationError: 'Please provide your name, a valid email, and at least 10 characters.',
      success: 'Message ready to send through your email app.',
      openMail: 'Open Email App',
      send: 'Send Message',
      sending: 'Sending…',
      sentOk: 'Message sent. Thanks, I’ll get back to you!',
      sendError: 'Could not send. Try again, or use your email app instead.',
    },
  },
};
