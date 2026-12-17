import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star, CheckCircle2, BookOpen, Minus, Plus } from 'lucide-react';
import { catalogApi, extractErrorMessage } from '../api/client';
import { formatRupiah } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await catalogApi.getBook(id);
        if (!active) return;
        setBook(res.data);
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
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10">
          <h1 className="text-2xl font-extrabold text-navy-900">Buku Tidak Ditemukan</h1>
          <p className="text-sm text-slate-500 mt-2">{error || 'ID buku tidak tersedia.'}</p>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  function handleBuyNow() {
    addToCart(book, quantity);
    navigate('/checkout');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog Buku
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Cover */}
        <div className="md:col-span-5 bg-slate-100 p-8 sm:p-12 flex items-center justify-center">
          <img
            src={book.coverUrl || '/covers/default-book.svg'}
            alt={book.title}
            className="w-full max-w-[300px] rounded-2xl shadow-xl"
          />
        </div>

        {/* Details */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            {book.category && (
              <span className="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-semibold">
                {book.category.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-500" />
              {Number(book.rating || 4.8).toFixed(1)}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-navy-900 leading-tight">{book.title}</h1>
          <p className="text-base text-slate-600 mt-1.5 font-medium">oleh {book.author}</p>

          <div className="mt-6 pb-6 border-b border-slate-100 flex items-baseline justify-between">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Harga Resmi Katalog</p>
              <p className="text-3xl font-extrabold text-navy-900 mt-1">{formatRupiah(book.price)}</p>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                  book.stock > 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {book.stock > 0 ? `Stok Tersedia: ${book.stock}` : 'Stok Habis'}
              </span>
            </div>
          </div>

          <div className="py-6 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gold-500" /> Sinopsis & Deskripsi
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{book.description}</p>

            <div className="grid grid-cols-2 gap-3 pt-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">ISBN</span>
                <span className="font-semibold text-slate-700 font-mono">{book.isbn}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block">Tahun Terbit</span>
                <span className="font-semibold text-slate-700">{book.publishedYear || '-'}</span>
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-slate-300 rounded-xl px-2 py-1.5 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-navy-900 text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(book.stock || 1, q + 1))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={book.stock <= 0}
              onClick={() => addToCart(book, quantity)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm transition-colors disabled:bg-slate-300"
            >
              <ShoppingBag className="w-4 h-4" /> Tambah ke Keranjang
            </button>

            <button
              type="button"
              disabled={book.stock <= 0}
              onClick={handleBuyNow}
              className="px-6 py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm transition-colors disabled:bg-slate-300"
            >
              Beli Langsung
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
