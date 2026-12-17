import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Lock, KeyRound, CreditCard, Trash2, RefreshCw } from 'lucide-react';
import { orderApi, extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatRupiah } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

export default function OrderHistoryPage() {
  const { isAuthenticated, setAuthModalOpen } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function fetchOrders() {
    if (!isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const res = await orderApi.listOrders();
      setOrders(res.data || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, [isAuthenticated]);

  async function handleCancelOrder(orderId) {
    try {
      await orderApi.updateOrderStatus(orderId, 'CANCELLED');
      fetchOrders();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function handleDeleteOrder(orderId) {
    try {
      await orderApi.deleteOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-12 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900">Halaman Dilindungi JWT</h1>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            Riwayat pesanan diambil dari <strong>Order Service</strong> (<code className="font-mono text-xs">GET /api/orders</code>) yang memerlukan token JWT HS256 valid.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold text-sm"
          >
            <KeyRound className="w-4 h-4" /> Login Demo JWT Sekarang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">Riwayat Pesanan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar seluruh transaksi pesanan yang tersimpan di Order Service.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-navy-900 hover:bg-slate-50 self-start"
        >
          <RefreshCw className="w-4 h-4" /> Muat Ulang
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-lg font-bold text-navy-900">Belum Ada Pesanan</p>
          <p className="text-sm text-slate-500 mt-1">
            Mulai belanja buku di katalog untuk membuat pesanan pertama Anda.
          </p>
          <Link
            to="/catalog"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold"
          >
            Buka Katalog Buku
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-extrabold text-navy-900 text-base">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-slate-400">#{order.id}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDateTime(order.createdAt)} • {order.customerName}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <span className="text-lg font-extrabold text-navy-900">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {(order.items || []).map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-md bg-slate-100 text-navy-900 font-bold text-xs flex items-center justify-center">
                        {item.quantity}x
                      </span>
                      <span className="font-semibold text-slate-800">{item.bookTitle}</span>
                      <span className="text-xs text-slate-400 hidden sm:inline">
                        ({formatRupiah(item.unitPrice)}/buku)
                      </span>
                    </div>
                    <span className="font-semibold text-slate-700">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
                <Link
                  to={`/payments/order/${order.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition-colors"
                >
                  <CreditCard className="w-3.5 h-3.5 text-gold-400" />
                  {order.status === 'PENDING' ? 'Bayar / Simulasi Pembayaran' : 'Lihat Detail Pembayaran'}
                </Link>

                {order.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => handleCancelOrder(order.id)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
                  >
                    Batalkan
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteOrder(order.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title="Hapus Pesanan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
