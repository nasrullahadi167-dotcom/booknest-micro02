const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const categoriesData = [
  {
    name: 'Pengembangan Diri',
    slug: 'pengembangan-diri',
    description: 'Buku produktivitas, kebiasaan baik, filsafat praktis, dan pengembangan pola pikir.'
  },
  {
    name: 'Fiksi Indonesia',
    slug: 'fiksi-indonesia',
    description: 'Novel kontemporer dan kisah inspiratif karya penulis terbaik Indonesia.'
  },
  {
    name: 'Sastra & Sejarah',
    slug: 'sastra-sejarah',
    description: 'Karya sastra klasik, sejarah peradaban, dan refleksi kemanusiaan.'
  },
  {
    name: 'Bisnis & Keuangan',
    slug: 'bisnis-keuangan',
    description: 'Literasi finansial, investasi, manajemen kekayaan, dan strategi bisnis.'
  },
  {
    name: 'Teknologi',
    slug: 'teknologi',
    description: 'Rekayasa perangkat lunak, arsitektur sistem, dan pemrograman modern.'
  }
];

const booksData = [
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    isbn: '978-602-06-3317-6',
    description:
      'Panduan praktis dan berbasis riset tentang bagaimana perubahan kecil yang konsisten dapat menghasilkan dampak luar biasa. James Clear memaparkan kerangka empat hukum perubahan perilaku untuk membangun kebiasaan baik dan menghentikan kebiasaan buruk.',
    price: 108000,
    stock: 35,
    coverUrl: '/covers/atomic-habits.svg',
    publishedYear: 2019,
    rating: 4.9,
    isFeatured: true,
    categorySlug: 'pengembangan-diri'
  },
  {
    title: 'Filosofi Teras',
    author: 'Henry Manampiring',
    isbn: '978-602-412-518-9',
    description:
      'Sebuah pengantar ringan dan relevan tentang filsafat Stoisisme Yunani-Romawi kuno untuk membantu mengatasi emosi negatif, kecemasan modern, serta membangun mental yang tangguh di era serba cepat.',
    price: 98000,
    stock: 42,
    coverUrl: '/covers/filosofi-teras.svg',
    publishedYear: 2018,
    rating: 4.9,
    isFeatured: true,
    categorySlug: 'pengembangan-diri'
  },
  {
    title: 'Laskar Pelangi',
    author: 'Andrea Hirata',
    isbn: '978-979-3062-79-2',
    description:
      'Kisah mengharukan sepuluh anak Belitong dari keluarga sederhana yang berjuang menuntut ilmu di SD Muhammadiyah Gantong dengan segala keterbatasan, namun penuh semangat, persahabatan, dan mimpi besar.',
    price: 89000,
    stock: 28,
    coverUrl: '/covers/laskar-pelangi.svg',
    publishedYear: 2005,
    rating: 4.8,
    isFeatured: true,
    categorySlug: 'fiksi-indonesia'
  },
  {
    title: 'Bumi Manusia',
    author: 'Pramoedya Ananta Toer',
    isbn: '978-979-97312-3-4',
    description:
      'Bagian pertama Tetralogi Buru yang memotret pergolakan Minke, pemuda pribumi terpelajar di era Hindia Belanda awal abad ke-20, dalam memperjuangkan martabat manusia, cinta, dan kesadaran kebangsaan.',
    price: 125000,
    stock: 20,
    coverUrl: '/covers/bumi-manusia.svg',
    publishedYear: 1980,
    rating: 4.9,
    isFeatured: true,
    categorySlug: 'sastra-sejarah'
  },
  {
    title: 'Laut Bercerita',
    author: 'Leila S. Chudori',
    isbn: '978-602-424-694-5',
    description:
      'Novel fiksi sejarah yang bertutur tentang persahabatan, cinta, keluarga, dan kehilangan di masa kelam aktivisme mahasiswa 1998, diceritakan melalui sudut pandang Biru Laut dan adiknya Asmara Jati.',
    price: 115000,
    stock: 30,
    coverUrl: '/covers/laut-bercerita.svg',
    publishedYear: 2017,
    rating: 4.9,
    isFeatured: true,
    categorySlug: 'fiksi-indonesia'
  },
  {
    title: 'Rich Dad Poor Dad',
    author: 'Robert T. Kiyosaki',
    isbn: '978-602-03-3317-5',
    description:
      'Buku literasi keuangan klasik yang membandingkan pola pikir finansial dua sosok ayah—menjelaskan perbedaan aset dan liabilitas serta bagaimana membuat uang bekerja untuk Anda.',
    price: 95000,
    stock: 40,
    coverUrl: '/covers/rich-dad-poor-dad.svg',
    publishedYear: 2016,
    rating: 4.7,
    isFeatured: false,
    categorySlug: 'bisnis-keuangan'
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    isbn: '978-602-6486-57-8',
    description:
      'Sembilan belas cerita pendek yang mengeksplorasi cara unik manusia berpikir tentang uang, kesabaran, risiko, dan kebebasan finansial—menunjukkan bahwa mengelola uang lebih banyak soal perilaku daripada rumus.',
    price: 105000,
    stock: 38,
    coverUrl: '/covers/psychology-of-money.svg',
    publishedYear: 2021,
    rating: 4.9,
    isFeatured: true,
    categorySlug: 'bisnis-keuangan'
  },
  {
    title: 'Negeri 5 Menara',
    author: 'Ahmad Fuadi',
    isbn: '978-979-22-4861-6',
    description:
      'Perjalanan Alif Fikri dan lima sahabatnya di Pondok Madani yang dipersatukan oleh mantra Man Jadda Wajada—siapa yang bersungguh-sungguh pasti akan berhasil meraih mimpinya hingga lintas benua.',
    price: 88000,
    stock: 32,
    coverUrl: '/covers/negeri-5-menara.svg',
    publishedYear: 2009,
    rating: 4.8,
    isFeatured: false,
    categorySlug: 'fiksi-indonesia'
  },
  {
    title: 'Sapiens: Riwayat Singkat Umat Manusia',
    author: 'Yuval Noah Harari',
    isbn: '978-602-424-416-3',
    description:
      'Eksplorasi mendalam sejarah Homo sapiens mulai dari Revolusi Kognitif, Revolusi Pertanian, hingga era ilmu pengetahuan modern yang membentuk peradaban dunia hari ini.',
    price: 145000,
    stock: 18,
    coverUrl: '/covers/sapiens.svg',
    publishedYear: 2017,
    rating: 4.8,
    isFeatured: false,
    categorySlug: 'sastra-sejarah'
  },
  {
    title: 'Building Microservices',
    author: 'Sam Newman',
    isbn: '978-1-492-03402-5',
    description:
      'Referensi utama merancang, membangun, dan mengoperasikan sistem terdistribusi berbasis arsitektur microservices, mencakup dekomposisi domain, API Gateway, keamanan, dan observability.',
    price: 185000,
    stock: 15,
    coverUrl: '/covers/building-microservices.svg',
    publishedYear: 2021,
    rating: 4.9,
    isFeatured: false,
    categorySlug: 'teknologi'
  }
];

async function main() {
  console.log('[catalog-service] Seeding categories and books...');
  const categoryMap = new Map();

  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat
    });
    categoryMap.set(cat.slug, record.id);
  }

  for (const book of booksData) {
    const { categorySlug, ...fields } = book;
    const categoryId = categoryMap.get(categorySlug);
    await prisma.book.upsert({
      where: { isbn: fields.isbn },
      update: { ...fields, categoryId },
      create: { ...fields, categoryId }
    });
  }

  const totalBooks = await prisma.book.count();
  console.log(`[catalog-service] Seed complete. Total books in catalog: ${totalBooks}`);
}

main()
  .catch((err) => {
    console.error('[catalog-service] Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
