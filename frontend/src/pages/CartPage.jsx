import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Minus, Plus, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../utils/format';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-12 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-navy-700 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900">Keranjang Belanja Masih Kosong</h1>
          <p className="text-sm text-slate-500 mt-2">
            Tambahkan buku favorit Anda dari katalog untuk melanjutkan ke proses pemesanan.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold"
          >
            Jelajahi Katalog Buku <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">Keranjang Belanja</h1>
          <p className="text-sm text-slate-500 mt-1">{totalItems} buku siap dipesan</p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700"
        >
          Kosongkan Keranjang
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map(({ book, quantity }) => (
            <div
              key={book.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm"
            >
              <Link to={`/books/${book.id}`} className="shrink-0">
                <img
                  src={book.coverUrl || '/covers/default-book.svg'}
                  alt={book.title}
                  className="w-20 h-28 object-contain rounded-lg bg-slate-100 p-1"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/books/${book.id}`}
                  className="font-bold text-navy-900 hover:text-gold-600 text-base block truncate"
                >
                  {book.title}
                </Link>
                <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>
                <p className="text-sm font-bold text-navy-700 mt-2">
                  {formatRupiah(book.price)} <span className="text-xs font-normal text-slate-400">/ buku</span>
                </p>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                <div className="inline-flex items-center border border-slate-300 rounded-xl px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(book.id, quantity - 1)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(book.id, quantity + 1)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[110px]">
                  <p className="text-xs text-slate-400">Subtotal</p>
                  <p className="font-extrabold text-navy-900">
                    {formatRupiah(Number(book.price) * quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(book.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  title="Hapus item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24 space-y-5">
            <h2 className="text-lg font-extrabold text-navy-900">Ringkasan Keranjang</h2>

            <div className="space-y-2.5 text-sm border-y border-slate-100 py-4">
              <div className="flex justify-between text-slate-600">
                <span>Total Buku</span>
                <span className="font-semibold">{totalItems} item</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Ongkos Kirim</span>
                <span className="font-semibold text-emerald-600">Gratis</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-navy-900 pt-2">
                <span>Estimasi Total</span>
                <span>{formatRupiah(totalPrice)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              Lanjut ke Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/catalog"
              className="block text-center text-xs font-semibold text-slate-500 hover:text-navy-900"
            >
              Tambah Buku Lainnya
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
