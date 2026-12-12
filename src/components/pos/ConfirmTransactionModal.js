"use client";

import { formatRp } from "../../lib/products";

export default function ConfirmTransactionModal({ open, orderNumber, orderType, paymentMethod, cashTendered, change, cart, totals, onCancel, onConfirm }) {
  if (!open) return null;

  const paidAmount = paymentMethod === "Tunai"
    ? (cashTendered === "exact" ? totals.total : Number(cashTendered || 0))
    : totals.total;

  return (
    <div className="modal-backdrop transaction-confirm-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="receipt-modal transaction-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-transaction-title">
        <div className="confirm-icon"><span className="material-symbols-outlined">receipt_long</span></div>
        <h2 id="confirm-transaction-title">Konfirmasi Transaksi</h2>
        <p className="receipt-meta">Pesanan #KS-{orderNumber} · {orderType} · {paymentMethod}</p>

        <div className="confirm-product-list">
          <div className="confirm-list-heading"><strong>Periksa Detail Pesanan</strong><span>{totals.totalQty} item</span></div>
          {cart.map((item) => (
            <div className="confirm-product-row" key={item.id}>
              <div className="confirm-product-name"><strong>{item.name}</strong><span>{item.qty} × {formatRp(item.price)}</span></div>
              <b>{formatRp(item.price * item.qty)}</b>
            </div>
          ))}
        </div>

        <div className="confirm-payment-breakdown">
          <div><span>Subtotal</span><strong>{formatRp(totals.subtotal)}</strong></div>
          <div className="confirm-total"><span>Total Pembayaran</span><strong>{formatRp(totals.total)}</strong></div>
          <div><span>{paymentMethod === "Tunai" ? "Uang diterima" : "Metode pembayaran"}</span><strong>{paymentMethod === "Tunai" ? formatRp(paidAmount) : paymentMethod}</strong></div>
          {paymentMethod === "Tunai" && <div><span>Kembalian</span><strong>{formatRp(change)}</strong></div>}
        </div>

        <p className="confirm-question">Pastikan pesanan dan pembayaran sudah benar sebelum transaksi diselesaikan.</p>
        <div className="confirm-actions">
          <button className="confirm-cancel" type="button" onClick={onCancel}>Periksa Kembali</button>
          <button className="pay-button" type="button" onClick={onConfirm}>Ya, Selesaikan</button>
        </div>
      </section>
    </div>
  );
}
