import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import { formatRupiah } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function BookCard({ book }) {
  const { addToCart } = useCart();

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      <Link to={`/books/${book.id}`} className="relative bg-slate-100 p-4 flex items-center justify-center overflow-hidden">
        <img
          src={book.coverUrl || '/covers/default-book.svg'}
          alt={book.title}
          className="h-60 w-auto object-contain rounded-lg shadow-md group-hover:scale-[1.03] transition-transform duration-300"
        />
        {book.category && (
          <span className="absolute top-3 left-3 bg-navy-900/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
            {book.category.name}
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-1 text-gold-500 text-xs font-semibold mb-1.5">
          <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-500" />
          <span>{Number(book.rating || 4.8).toFixed(1)}</span>
          <span className="text-slate-400 font-normal ml-auto">Stok: {book.stock}</span>
        </div>

        <Link
          to={`/books/${book.id}`}
          className="font-bold text-navy-900 text-base leading-snug line-clamp-2 hover:text-gold-600 transition-colors"
        >
          {book.title}
        </Link>
        <p className="text-sm text-slate-500 mt-1 mb-3">{book.author}</p>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-lg font-extrabold text-navy-900">
            {formatRupiah(book.price)}
          </span>
          <button
            type="button"
            disabled={book.stock <= 0}
            onClick={() => addToCart(book, 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-navy-900 text-white hover:bg-gold-500 hover:text-navy-950 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {book.stock > 0 ? 'Keranjang' : 'Habis'}
          </button>
        </div>
      </div>
    </div>
  );
}
