const fs = require('fs');
const path = require('path');

const outDir = path.resolve(__dirname, '../frontend/public/covers');
fs.mkdirSync(outDir, { recursive: true });

const covers = [
  {
    file: 'atomic-habits.svg',
    bg1: '#FEF9EF',
    bg2: '#F5E6CA',
    accent: '#D97706',
    text: '#0F172A',
    sub: '#475569',
    badge: 'BESTSELLER INTERNASIONAL',
    titleLines: ['ATOMIC', 'HABITS'],
    subtitle: 'Perubahan Kecil yang Memberikan Hasil Luar Biasa',
    author: 'JAMES CLEAR',
    motif: 'orbits'
  },
  {
    file: 'filosofi-teras.svg',
    bg1: '#FFFBEB',
    bg2: '#FDE68A',
    accent: '#1E3A5F',
    text: '#1E293B',
    sub: '#475569',
    badge: 'STOISISME MODERN',
    titleLines: ['FILOSOFI', 'TERAS'],
    subtitle: 'Filsafat Yunani-Romawi untuk Mental Tangguh',
    author: 'HENRY MANAMPIRING',
    motif: 'pillars'
  },
  {
    file: 'laskar-pelangi.svg',
    bg1: '#0F294A',
    bg2: '#1D4ED8',
    accent: '#F59E0B',
    text: '#FFFFFF',
    sub: '#CBD5E1',
    badge: 'FIKSI INSPIRATIF',
    titleLines: ['LASKAR', 'PELANGI'],
    subtitle: 'Kisah Sepuluh Anak Belitong Penuh Mimpi',
    author: 'ANDREA HIRATA',
    motif: 'rainbow'
  },
  {
    file: 'bumi-manusia.svg',
    bg1: '#3B1D14',
    bg2: '#7C2D12',
    accent: '#FBBF24',
    text: '#FEF3C7',
    sub: '#FDE68A',
    badge: 'TETRALOGI BURU I',
    titleLines: ['BUMI', 'MANUSIA'],
    subtitle: 'Karya Sastra Klasik Indonesia',
    author: 'PRAMOEDYA ANANTA TOER',
    motif: 'frame'
  },
  {
    file: 'laut-bercerita.svg',
    bg1: '#082F49',
    bg2: '#0369A1',
    accent: '#38BDF8',
    text: '#F8FAFC',
    sub: '#BAE6FD',
    badge: 'NOVEL SEJARAH',
    titleLines: ['LAUT', 'BERCERITA'],
    subtitle: 'Tentang Persahabatan, Cinta & Kehilangan',
    author: 'LEILA S. CHUDORI',
    motif: 'waves'
  },
  {
    file: 'rich-dad-poor-dad.svg',
    bg1: '#3B0764',
    bg2: '#6B21A8',
    accent: '#FBBF24',
    text: '#FFFFFF',
    sub: '#E9D5FF',
    badge: 'LITERASI FINANSIAL',
    titleLines: ['RICH DAD', 'POOR DAD'],
    subtitle: 'Apa yang Diajarkan Orang Kaya tentang Uang',
    author: 'ROBERT T. KIYOSAKI',
    motif: 'bars'
  },
  {
    file: 'psychology-of-money.svg',
    bg1: '#064E3B',
    bg2: '#0F766E',
    accent: '#F59E0B',
    text: '#FFFFFF',
    sub: '#A7F3D0',
    badge: 'KEUANGAN & PERILAKU',
    titleLines: ['THE PSYCHOLOGY', 'OF MONEY'],
    subtitle: 'Pelajaran Abadi mengenai Kekayaan & Kebahagiaan',
    author: 'MORGAN HOUSEL',
    motif: 'orbits'
  },
  {
    file: 'negeri-5-menara.svg',
    bg1: '#1E293B',
    bg2: '#334155',
    accent: '#F59E0B',
    text: '#F8FAFC',
    sub: '#CBD5E1',
    badge: 'MAN JADDA WAJADA',
    titleLines: ['NEGERI 5', 'MENARA'],
    subtitle: 'Sebuah Novel Pembangkit Semangat',
    author: 'AHMAD FUADI',
    motif: 'pillars'
  },
  {
    file: 'sapiens.svg',
    bg1: '#18181B',
    bg2: '#3F3F46',
    accent: '#EA580C',
    text: '#FAFAFA',
    sub: '#D4D4D8',
    badge: 'SEJARAH PERADABAN',
    titleLines: ['SAPIENS'],
    subtitle: 'Riwayat Singkat Umat Manusia',
    author: 'YUVAL NOAH HARARI',
    motif: 'orbits'
  },
  {
    file: 'building-microservices.svg',
    bg1: '#0F172A',
    bg2: '#1E3A5F',
    accent: '#F59E0B',
    text: '#FFFFFF',
    sub: '#93C5FD',
    badge: 'ARSITEKTUR SISTEM',
    titleLines: ['BUILDING', 'MICROSERVICES'],
    subtitle: 'Designing Fine-Grained Systems',
    author: 'SAM NEWMAN',
    motif: 'bars'
  },
  {
    file: 'default-book.svg',
    bg1: '#0F172A',
    bg2: '#1E3A5F',
    accent: '#F59E0B',
    text: '#FFFFFF',
    sub: '#CBD5E1',
    badge: 'BOOKNEST EDITION',
    titleLines: ['BOOKNEST', 'COLLECTION'],
    subtitle: 'Koleksi Pilihan Toko Buku Online',
    author: 'BOOKNEST',
    motif: 'frame'
  }
];

function renderMotif(motif, accent) {
  if (motif === 'orbits') {
    return `
      <circle cx="290" cy="310" r="78" fill="none" stroke="${accent}" stroke-width="2" opacity="0.35"/>
      <circle cx="290" cy="310" r="48" fill="none" stroke="${accent}" stroke-width="2.5" opacity="0.6"/>
      <circle cx="290" cy="310" r="14" fill="${accent}" opacity="0.9"/>
      <circle cx="338" cy="310" r="6" fill="${accent}"/>
      <circle cx="230" cy="260" r="5" fill="${accent}" opacity="0.7"/>
    `;
  }
  if (motif === 'waves') {
    return `
      <path d="M 30 330 Q 110 280 190 330 T 370 330" fill="none" stroke="${accent}" stroke-width="4" opacity="0.7"/>
      <path d="M 30 355 Q 110 305 190 355 T 370 355" fill="none" stroke="${accent}" stroke-width="3" opacity="0.5"/>
      <path d="M 30 380 Q 110 330 190 380 T 370 380" fill="none" stroke="${accent}" stroke-width="2" opacity="0.35"/>
    `;
  }
  if (motif === 'rainbow') {
    return `
      <path d="M 70 370 A 130 130 0 0 1 330 370" fill="none" stroke="#F59E0B" stroke-width="10" opacity="0.85"/>
      <path d="M 95 370 A 105 105 0 0 1 305 370" fill="none" stroke="#38BDF8" stroke-width="8" opacity="0.75"/>
      <path d="M 120 370 A 80 80 0 0 1 280 370" fill="none" stroke="#34D399" stroke-width="7" opacity="0.7"/>
    `;
  }
  if (motif === 'pillars') {
    return `
      <rect x="75" y="275" width="18" height="105" rx="3" fill="${accent}" opacity="0.28"/>
      <rect x="125" y="255" width="18" height="125" rx="3" fill="${accent}" opacity="0.4"/>
      <rect x="175" y="235" width="18" height="145" rx="3" fill="${accent}" opacity="0.55"/>
      <rect x="225" y="255" width="18" height="125" rx="3" fill="${accent}" opacity="0.4"/>
      <rect x="275" y="275" width="18" height="105" rx="3" fill="${accent}" opacity="0.28"/>
      <rect x="60" y="382" width="250" height="6" rx="3" fill="${accent}" opacity="0.75"/>
    `;
  }
  if (motif === 'bars') {
    return `
      <rect x="65" y="330" width="32" height="55" rx="4" fill="${accent}" opacity="0.45"/>
      <rect x="115" y="300" width="32" height="85" rx="4" fill="${accent}" opacity="0.65"/>
      <rect x="165" y="265" width="32" height="120" rx="4" fill="${accent}" opacity="0.85"/>
      <rect x="215" y="235" width="32" height="150" rx="4" fill="${accent}" opacity="0.95"/>
      <rect x="265" y="280" width="32" height="105" rx="4" fill="${accent}" opacity="0.55"/>
    `;
  }
  return `
    <rect x="44" y="235" width="312" height="145" rx="10" fill="none" stroke="${accent}" stroke-width="2" opacity="0.55"/>
    <rect x="56" y="247" width="288" height="121" rx="6" fill="none" stroke="${accent}" stroke-width="1" opacity="0.35"/>
    <circle cx="200" cy="308" r="28" fill="${accent}" opacity="0.25"/>
  `;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

for (const c of covers) {
  const titleSvg = c.titleLines
    .map(
      (line, idx) =>
        `<text x="44" y="${128 + idx * 44}" font-family="Inter, Segoe UI, sans-serif" font-size="${line.length > 12 ? 30 : 38}" font-weight="800" fill="${c.text}" letter-spacing="0.5">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  const subtitleY = 128 + c.titleLines.length * 44 + 8;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" width="400" height="560">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="400" height="560" rx="14" fill="url(#bg)"/>
  <rect x="0" y="0" width="22" height="560" fill="url(#spine)"/>
  <rect x="44" y="42" width="190" height="24" rx="12" fill="${c.accent}" opacity="0.22"/>
  <text x="56" y="58" font-family="Inter, Segoe UI, sans-serif" font-size="11" font-weight="700" fill="${c.accent}" letter-spacing="1.2">${escapeXml(c.badge)}</text>
  ${titleSvg}
  <text x="44" y="${subtitleY}" font-family="Inter, Segoe UI, sans-serif" font-size="13" font-weight="500" fill="${c.sub}">${escapeXml(c.subtitle)}</text>
  ${renderMotif(c.motif, c.accent)}
  <line x1="44" y1="452" x2="356" y2="452" stroke="${c.accent}" stroke-width="2" opacity="0.5"/>
  <text x="44" y="486" font-family="Inter, Segoe UI, sans-serif" font-size="15" font-weight="700" fill="${c.text}" letter-spacing="1.4">${escapeXml(c.author)}</text>
  <text x="44" y="514" font-family="Inter, Segoe UI, sans-serif" font-size="11" font-weight="600" fill="${c.sub}" letter-spacing="1">BOOKNEST OFFICIAL EDITION</text>
</svg>`;

  fs.writeFileSync(path.join(outDir, c.file), svg, 'utf8');
}

console.log(`Generated ${covers.length} book covers in ${outDir}`);
