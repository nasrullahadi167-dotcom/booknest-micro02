export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

export function formatDateTime(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export const PAYMENT_METHOD_LABELS = {
  VIRTUAL_ACCOUNT: 'Virtual Account (BCA / Mandiri / BNI)',
  QRIS: 'QRIS Instan',
  E_WALLET: 'E-Wallet (GoPay / OVO / Dana)',
  CREDIT_CARD: 'Kartu Kredit / Debit'
};
