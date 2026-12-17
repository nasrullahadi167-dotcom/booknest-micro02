import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  Lock,
  KeyRound,
  CreditCard,
  History
} from 'lucide-react';
import { orderApi, paymentApi, extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatRupiah, PAYMENT_METHOD_LABELS } from '../utils/format';
import StatusBadge from '../components/StatusBadge';

export default function PaymentPage() {
  const { id, orderId: paramOrderId } = useParams();
  const { isAuthenticated, setAuthModalOpen } = useAuth();

  const [payment, setPayment] = useState(null);
  const [order, setOrder] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('QRIS');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      let activePayment = null;
      let resolvedOrderId = paramOrderId ? Number(paramOrderId) : null;

      if (id) {
        const payRes = await paymentApi.getPayment(id);
        activePayment = payRes.data;
        resolvedOrderId = activePayment.orderId;
      } else if (paramOrderId) {
        const listRes = await paymentApi.getPaymentsByOrder(paramOrderId);
        activePayment = (listRes.data && listRes.data[0]) || null;
      }

      setPayment(activePayment);

      if (resolvedOrderId) {
        const ordRes = await orderApi.getOrder(resolvedOrderId);
        setOrder(ordRes.data);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id, paramOrderId, isAuthenticated]);

  async function handleCreatePaymentForOrder() {
    if (!order) return;
    setProcessing(true);
    setError('');
    try {
      const res = await paymentApi.createPayment({
        orderId: order.id,
        method: selectedMethod
      });
      setPayment(res.data);
      setFeedback('Transaksi pembayaran baru berhasil dibuat di Payment Service.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  }

  async function handleSimulateStatus(nextStatus) {
    if (!payment) return;
    setProcessing(true);
    setError('');
    setFeedback('');
    try {
      const note =
        nextStatus === 'PAID'
          ? 'Simulasi pembayaran BERHASIL oleh pengguna di halaman Payment BookNest.'
          : 'Simulasi pembayaran GAGAL oleh pengguna di halaman Payment BookNest.';

      const res = await paymentApi.updatePaymentStatus(payment.id, nextStatus, note);
      setPayment(res.data);

      // Refresh order from Order Service to prove real-time inter-service sync
      if (res.data.orderId) {
        const ordRes = await orderApi.getOrder(res.data.orderId);
        setOrder(ordRes.data);
      }

      setFeedback(
        nextStatus === 'PAID'
          ? 'Pembayaran BERHASIL! Payment Service telah memperbarui status pesanan menjadi PAID di Order Service.'
          : 'Simulasi pembayaran GAGAL tercatat pada PaymentLog.'
      );
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-12 shadow-sm">
          <Lock className="w-12 h-12 text-amber-600 mx-auto mb-4" />
          <h1 className="text-2xl font-extrabold text-navy-900">Autentikasi JWT Diperlukan</h1>
          <p className="text-sm text-slate-500 mt-2">
            Payment Service dilindungi JWT HS256. Silakan login demo terlebih dahulu.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-gold-500 text-navy-950 font-bold text-sm"
          >
            <KeyRound className="w-4 h-4" /> Login Demo JWT
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-80 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Riwayat Pesanan
      </Link>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {feedback}
        </div>
      )}

      {!payment && order ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-5">
          <h1 className="text-2xl font-extrabold text-navy-900">
            Buat Pembayaran untuk Pesanan {order.orderNumber}
          </h1>
          <p className="text-sm text-slate-600">
            Total Tagihan: <strong className="text-navy-900">{formatRupiah(order.totalAmount)}</strong>
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Pilih Metode Pembayaran</label>
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {Object.entries(PAYMENT_METHOD_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleCreatePaymentForOrder}
            className="px-6 py-3 rounded-xl bg-navy-900 text-white font-bold text-sm"
          >
            {processing ? 'Membuat Transaksi...' : 'Buat Transaksi Pembayaran'}
          </button>
        </div>
      ) : payment ? (
        <>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-navy-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-gold-400 font-bold">
                  Simulasi Pembayaran BookNest
                </p>
                <h1 className="text-2xl font-extrabold mt-1 font-mono">{payment.transactionCode}</h1>
                <p className="text-xs text-slate-300 mt-1">
                  Dibuat pada {formatDateTime(payment.createdAt)}
                </p>
              </div>
              <StatusBadge status={payment.status} />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Nominal Pembayaran</p>
                  <p className="text-2xl font-extrabold text-navy-900 mt-1">
                    {formatRupiah(payment.amount)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Metode Pembayaran</p>
                  <p className="text-sm font-bold text-navy-900 mt-1.5 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-gold-500" />
                    {PAYMENT_METHOD_LABELS[payment.method] || payment.method}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Status Pesanan (Order Service)</p>
                  <div className="mt-1.5">
                    {order ? (
                      <div className="flex items-center gap-2">
                        <StatusBadge status={order.status} />
                        <span className="text-xs font-mono text-slate-500">{order.orderNumber}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">Order #{payment.orderId}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Simulation Actions */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-sm font-bold text-navy-900">Panel Simulasi Pembayaran</p>
                <p className="text-xs text-slate-600">
                  Gunakan tombol di bawah untuk menguji pembaruan status pembayaran (
                  <code className="font-mono">PUT /api/payments/{payment.id}/status</code>). Saat
                  pembayaran berhasil (<strong>PAID</strong>), Payment Service otomatis memanggil
                  Order Service untuk mengubah status pesanan menjadi <strong>PAID</strong>.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    disabled={processing || payment.status === 'PAID'}
                    onClick={() => handleSimulateStatus('PAID')}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {payment.status === 'PAID'
                      ? 'Pembayaran Sudah Lunas'
                      : 'Simulasi Pembayaran Berhasil (PAID)'}
                  </button>

                  <button
                    type="button"
                    disabled={processing || payment.status === 'PAID'}
                    onClick={() => handleSimulateStatus('FAILED')}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    Simulasi Pembayaran Gagal (FAILED)
                  </button>
                </div>
              </div>

              {/* Payment Log History */}
              <div>
                <h2 className="text-sm font-bold text-navy-900 mb-3 flex items-center gap-2">
                  <History className="w-4 h-4 text-gold-500" /> Riwayat Log Pembayaran (PaymentLog)
                </h2>
                <div className="space-y-2.5">
                  {(payment.logs || []).map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-4 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-navy-900">
                            {log.previousStatus ? `${log.previousStatus} → ${log.newStatus}` : log.newStatus}
                          </p>
                          <p className="text-slate-600 mt-0.5">{log.note}</p>
                        </div>
                      </div>
                      <span className="text-slate-400 shrink-0">{formatDateTime(log.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="font-bold text-navy-900">Data pembayaran tidak ditemukan.</p>
        </div>
      )}
    </div>
  );
}
