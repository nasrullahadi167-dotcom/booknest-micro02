import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, QrCode, Wallet, Building2, Lock, KeyRound } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi, paymentApi, extractErrorMessage } from '../api/client';
import { formatRupiah } from '../utils/format';

const METHODS = [
  {
    id: 'VIRTUAL_ACCOUNT',
    label: 'Virtual Account',
    desc: 'Transfer otomatis BCA / Mandiri / BNI',
    icon: Building2
  },
  {
    id: 'QRIS',
    label: 'QRIS Instan',
    desc: 'Scan QR dengan aplikasi bank & e-wallet',
    icon: QrCode
  },
  {
    id: 'E_WALLET',
    label: 'E-Wallet',
    desc: 'GoPay, OVO, Dana, ShopeePay',
    icon: Wallet
  },
  {
    id: 'CREDIT_CARD',
    label: 'Kartu Kredit / Debit',
    desc: 'Visa / Mastercard simulasi',
    icon: CreditCard
  }
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { isAuthenticated, user, setAuthModalOpen } = useAuth();

  const [customerName, setCustomerName] = useState(user?.name || 'Anas Mahasiswa');
  const [customerEmail, setCustomerEmail] = useState(user?.email || 'anas@booknest.id');
  const [shippingAddress, setShippingAddress] = useState('Jl. Pendidikan No. 42, Bandung, Jawa Barat');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10">
          <h1 className="text-2xl font-extrabold text-navy-900">Tidak Ada Item untuk Checkout</h1>
          <p className="text-sm text-slate-500 mt-2">Pilih buku terlebih dahulu dari katalog.</p>
          <Link
            to="/catalog"
            className="inline-block mt-6 px-6 py-3 rounded-xl bg-navy-900 text-white text-sm font-bold"
          >
            Buka Katalog Buku
          </Link>
        </div>
      </div>
    );
  }

  async function handleCheckout(e) {
    e.preventDefault();
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      // 1. Create Order via API Gateway -> Order Service (which fetches official prices from Book Catalog Service)
      const orderPayload = {
        customerName,
        customerEmail,
        shippingAddress,
        items: items.map(({ book, quantity }) => ({
          bookId: book.id,
          quantity
        }))
      };
      const orderRes = await orderApi.createOrder(orderPayload);
      const createdOrder = orderRes.data;

      // 2. Create Payment via API Gateway -> Payment Service (which verifies order from Order Service)
      const paymentRes = await paymentApi.createPayment({
        orderId: createdOrder.id,
        method: paymentMethod
      });
      const createdPayment = paymentRes.data;

      clearCart();
      navigate(`/payment/${createdPayment.id}`);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-navy-900">Checkout Pesanan</h1>
        <p className="text-sm text-slate-500 mt-1">
          Order Service akan memverifikasi stok & menghitung ulang harga resmi langsung dari Book Catalog Service.
        </p>
      </div>

      {!isAuthenticated && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-900">
                Autentikasi JWT Diperlukan untuk Membuat Pesanan
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Order Service & Payment Service dilindungi JWT HS256. Klik Login Demo untuk mendapatkan token valid.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold shrink-0"
          >
            <KeyRound className="w-4 h-4 text-gold-400" /> Login Demo JWT
          </button>
        </div>
      )}

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">1. Informasi Pemesan & Pengiriman</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Alamat Pengiriman</label>
              <textarea
                rows={3}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">2. Metode Pembayaran (Simulasi)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {METHODS.map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${
                      active
                        ? 'border-gold-500 bg-amber-50/50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        active ? 'bg-gold-500 text-navy-950' : 'bg-slate-100 text-navy-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-navy-900">{m.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24 space-y-5">
            <h2 className="text-lg font-extrabold text-navy-900">Ringkasan Pembelian</h2>

            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
              {items.map(({ book, quantity }) => (
                <div key={book.id} className="py-3 flex items-center gap-3">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-12 h-16 object-contain rounded bg-slate-100 p-0.5 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-navy-900 truncate">{book.title}</p>
                    <p className="text-xs text-slate-500">
                      {quantity} × {formatRupiah(book.price)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-navy-900">
                    {formatRupiah(Number(book.price) * quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatRupiah(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Biaya Pengiriman</span>
                <span className="text-emerald-600 font-semibold">Gratis</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-navy-900 pt-2">
                <span>Total Pembayaran</span>
                <span>{formatRupiah(totalPrice)}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Keamanan Harga: Total akhir dihitung ulang oleh <strong>Order Service</strong> berdasarkan
                harga resmi dari <strong>Book Catalog Service</strong>.
              </span>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm transition-colors disabled:opacity-60"
            >
              {submitting ? 'Memproses Pesanan & Pembayaran...' : 'Buat Pesanan Sekarang'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
