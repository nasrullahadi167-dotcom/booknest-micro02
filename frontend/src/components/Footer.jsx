import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 mt-16 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gold-500 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-navy-950" />
            </div>
            <span className="text-lg font-extrabold text-white">
              Book<span className="text-gold-400">Nest</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Platform toko buku online modern berbasis arsitektur Microservices: Book Catalog Service,
            Order Service, dan Payment Service yang terhubung melalui API Gateway dengan autentikasi
            JWT HS256 dan observability penuh.
          </p>
        </div>

        <div>
          <h3 className="text-white font-bold text-sm mb-3">Navigasi</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-gold-400 transition-colors">Beranda</Link></li>
            <li><Link to="/catalog" className="hover:text-gold-400 transition-colors">Katalog Buku</Link></li>
            <li><Link to="/cart" className="hover:text-gold-400 transition-colors">Keranjang Belanja</Link></li>
            <li><Link to="/orders" className="hover:text-gold-400 transition-colors">Riwayat Pesanan</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-bold text-sm mb-3">Arsitektur Layanan</h3>
          <ul className="space-y-2 text-xs text-slate-400 font-mono">
            <li>API Gateway :3000</li>
            <li>Catalog Service :3001</li>
            <li>Order Service :3002 (JWT)</li>
            <li>Payment Service :3003 (JWT)</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} BookNest Online Bookstore — Proyek Microservices Akademik
      </div>
    </footer>
  );
}
