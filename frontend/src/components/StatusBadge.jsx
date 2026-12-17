import React from 'react';

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  FAILED: 'bg-rose-100 text-rose-800 border-rose-200',
  CANCELLED: 'bg-slate-200 text-slate-700 border-slate-300'
};

const STATUS_LABELS = {
  PENDING: 'Menunggu Pembayaran',
  PAID: 'Lunas (PAID)',
  FAILED: 'Gagal (FAILED)',
  CANCELLED: 'Dibatalkan'
};

export default function StatusBadge({ status }) {
  const key = String(status || 'PENDING').toUpperCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.PENDING;
  const label = STATUS_LABELS[key] || key;

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}>
      {label}
    </span>
  );
}
