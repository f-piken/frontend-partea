"use client";

import { formatRp } from "../../lib/products";

export default function ReceiptModal({ open, orderNumber, orderType, paymentMethod, total, change, onNewOrder }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="receipt-modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
        <div className="success-icon"><span className="material-symbols-outlined">check</span></div>
        <h2 id="receipt-title">Pembayaran Berhasil</h2>
        <p className="receipt-meta">Pesanan #KS-{orderNumber} · {orderType} · {paymentMethod}</p>
        <div className="receipt-totals">
          <div><span>Total Tagihan</span><strong>{formatRp(total)}</strong></div>
          <div><span>Kembalian</span><strong>{formatRp(change)}</strong></div>
        </div>
        <button className="pay-button" type="button" onClick={onNewOrder}>Transaksi Baru</button>
      </section>
    </div>
  );
}
