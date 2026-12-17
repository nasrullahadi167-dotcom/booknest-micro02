import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, ShoppingCart, ClipboardList, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { totalItems } = useCart();
  const { isAuthenticated, user, setAuthModalOpen, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-gold-400' : 'text-slate-200 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-navy-900/95 backdrop-blur-md border-b border-navy-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow">
            <BookOpen className="w-5 h-5 text-navy-950" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Book<span className="text-gold-400">Nest</span>
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-widest text-slate-400 -mt-1">
              Online Bookstore
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" className={linkClass} end>
            Beranda
          </NavLink>
          <NavLink to="/catalog" className={linkClass}>
            Katalog Buku
          </NavLink>
          <NavLink to="/orders" className={linkClass}>
            Riwayat Pesanan
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/orders"
            className="md:hidden p-2 rounded-xl text-slate-200 hover:bg-navy-800"
            title="Riwayat Pesanan"
          >
            <ClipboardList className="w-5 h-5" />
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold transition-colors"
          >
            <ShoppingCart className="w-4 h-4 text-gold-400" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalItems > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gold-500 text-navy-950 text-xs font-extrabold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2 pl-2 border-l border-navy-700">
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{user.name}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-navy-800 transition-colors"
                title="Keluar Demo JWT"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs sm:text-sm font-bold transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              <span>Login JWT</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
