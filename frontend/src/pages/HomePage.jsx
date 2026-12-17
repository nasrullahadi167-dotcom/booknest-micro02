import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Sparkles, ShieldCheck, Layers, BookMarked } from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../api/client';
import BookCard from '../components/BookCard';

export default function HomePage() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await catalogApi.listBooks();
        if (!active) return;
        setBooks(res.data || []);
        setCategories(res.meta?.categories || []);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/catalog?search=${encodeURIComponent(q)}` : '/catalog');
  }

  const popularBooks = books.filter((b) => b.isFeatured).slice(0, 4);
  const latestBooks = [...books]
    .sort((a, b) => (b.publishedYear || 0) - (a.publishedYear || 0))
    .slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Toko Buku Online Berbasis Arsitektur Microservices</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Temukan Buku Terbaik untuk{' '}
              <span className="text-gold-400">Wawasan & Masa Depan</span> Anda.
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Jelajahi koleksi buku pengembangan diri, sastra klasik Indonesia, fiksi pilihan,
              hingga literasi keuangan dengan pengalaman belanja cepat dan transparan di BookNest.
            </p>

            {/* Hero Search */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl pt-1">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul buku, penulis, atau kategori..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-gold-400 shadow-lg"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm transition-colors shadow-lg shrink-0"
              >
                Cari Buku
              </button>
            </form>

            <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Koleksi Kurasi</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Harga Resmi Backend</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-gold-400 shrink-0" />
                <span>3 Domain Services</span>
              </div>
            </div>
          </div>

          {/* Hero Showcase Covers */}
          <div className="lg:col-span-5 hidden lg:grid grid-cols-2 gap-4">
            {books.slice(0, 4).map((b, idx) => (
              <Link
                key={b.id}
                to={`/books/${b.id}`}
                className={`bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 hover:-translate-y-1 transition-all ${
                  idx % 2 === 1 ? 'mt-5' : ''
                }`}
              >
                <img
                  src={b.coverUrl}
                  alt={b.title}
                  className="w-full h-44 object-contain rounded-lg"
                />
                <p className="text-xs font-bold text-white mt-2.5 truncate">{b.title}</p>
                <p className="text-[11px] text-slate-300 truncate">{b.author}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 mt-14">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            Gagal memuat katalog dari API Gateway: {error}
          </div>
        )}

        {/* Categories Section */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-navy-900">Jelajahi Kategori Buku</h2>
              <p className="text-sm text-slate-500 mt-1">
                Pilih topik bacaan favorit Anda langsung dari Book Catalog Service.
              </p>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:text-gold-600"
            >
              Semua Katalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-gold-400 hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center font-extrabold text-sm mb-3 group-hover:bg-gold-500 group-hover:text-navy-950 transition-colors">
                  {cat.name.slice(0, 2).toUpperCase()}
                </div>
                <h3 className="font-bold text-navy-900 text-sm">{cat.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{cat.bookCount} buku tersedia</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Books */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-navy-900">Buku Populer Pilihan</h2>
              <p className="text-sm text-slate-500 mt-1">
                Judul terlaris yang paling banyak dicari pembaca BookNest.
              </p>
            </div>
            <Link
              to="/catalog?sort=rating"
              className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:text-gold-600"
            >
              Lihat Semua <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </section>

        {/* Latest Books */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-navy-900">Koleksi Terbaru</h2>
              <p className="text-sm text-slate-500 mt-1">
                Rilis terbaru dan rekomendasi literatur modern di BookNest.
              </p>
            </div>
            <Link
              to="/catalog?sort=latest"
              className="inline-flex items-center gap-1 text-sm font-bold text-navy-700 hover:text-gold-600"
            >
              Eksplorasi <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {!loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {latestBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
