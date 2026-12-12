"use client";

import { formatRp } from "../../lib/products";
import CashWithdrawalSection from "./CashWithdrawalSection";

export default function MobileCheckout({ open, onClose, orderNumber, cart, orderType, onOrderTypeChange, onUpdateQty, onClearCart, totals, paymentMethod, onPaymentMethodChange, onCheckout, onNewOrder, receiptOpen, cashTendered, onCashTenderedChange, change, insufficientCash, withdrawalAmount, onWithdrawalAmountChange, onAddWithdrawal }) {
  if (receiptOpen) return null;
  const methods = ["Tunai", "QRIS", "ShopeePay", "GoPay", "OVO"];
  const cashOptions = [{ label: "Uang Pas", value: "exact" }, { label: "Rp10.000", value: 10000 }, { label: "Rp20.000", value: 20000 }, { label: "Rp50.000", value: 50000 }, { label: "Rp100.000", value: 100000 }];
  return (
    <>
      <div className="mobile-checkout-dock">
        <button type="button" onClick={onClose}>
          <span className="mobile-dock-left"><b>{totals.totalQty}</b><strong>Lihat Pesanan</strong></span>
          <strong>{formatRp(totals.total)}</strong>
        </button>
      </div>
      {open && <div className="mobile-cart-backdrop" role="presentation" onClick={onClose}>
        <section className="mobile-cart-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-cart-title" onClick={(event) => event.stopPropagation()}>
          <div className="mobile-cart-heading">
            <div><h2 id="mobile-cart-title">Pesanan #KS-{orderNumber}</h2><p>{totals.totalQty} item di keranjang</p></div>
            <div className="mobile-cart-heading-actions"><button className="mobile-clear-cart" type="button" onClick={onClearCart} disabled={!cart.length}>Kosongkan</button><button type="button" onClick={onClose} aria-label="Tutup keranjang"><span className="material-symbols-outlined">close</span></button></div>
          </div>
          <div className="mobile-order-toggle">{["Dine-in", "Takeaway"].map((type) => <button key={type} type="button" className={orderType === type ? "selected" : ""} onClick={() => onOrderTypeChange(type)}>{type}</button>)}</div>
          <div className="mobile-cart-items" aria-label="Daftar produk dalam keranjang">
            {cart.length ? cart.map((item) => (
              <div className="mobile-cart-item" key={item.id}>
                <div className="mobile-cart-item-product">
                  {item.img ? (
                    <img src={item.img} alt={item.name} loading="lazy" />
                  ) : (
                    <span className="mobile-cart-item-placeholder" aria-hidden="true">
                      <span className="material-symbols-outlined">restaurant</span>
                    </span>
                  )}
                  <div className="mobile-cart-item-info">
                    <strong>{item.name}</strong>
                    <span>{formatRp(item.price)} / item</span>
                    <b>{formatRp(item.price * item.qty)}</b>
                  </div>
                </div>
                <div className="mobile-qty" aria-label={`Jumlah ${item.name}`}>
                  <button type="button" onClick={() => onUpdateQty(item.id, -1)} aria-label={`Kurangi ${item.name}`}>−</button>
                  <b>{item.qty}</b>
                  <button type="button" onClick={() => onUpdateQty(item.id, 1)} aria-label={`Tambah ${item.name}`}>+</button>
                </div>
              </div>
            )) : <p className="mobile-cart-empty">Belum ada menu dipilih.</p>}
          </div>
          <CashWithdrawalSection inputId="mobile-cash-withdrawal-amount" amount={withdrawalAmount} onAmountChange={onWithdrawalAmountChange} onAdd={onAddWithdrawal} />
          <div className="mobile-cart-totals"><div><span>Subtotal</span><strong>{formatRp(totals.subtotal)}</strong></div><div className="total"><b>Total Bayar</b><strong>{formatRp(totals.total)}</strong></div></div>
          <div className="mobile-payment-methods">{methods.map((method) => <button key={method} type="button" className={paymentMethod === method ? "selected" : ""} onClick={() => onPaymentMethodChange(method)}>{method}</button>)}</div>
          {paymentMethod === "Tunai" && <div className="mobile-cash-box">
            <div className="mobile-cash-heading"><strong>Uang Diterima</strong><span>Kembalian: {formatRp(change)}</span></div>
            <div className="mobile-cash-options">{cashOptions.map((option) => <button key={option.label} type="button" className={cashTendered === option.value ? "selected" : ""} onClick={() => onCashTenderedChange(option.value)}>{option.label}</button>)}</div>
            <label htmlFor="mobile-cash-custom">Nominal tunai custom</label>
            <div className="mobile-cash-input"><span>Rp</span><input id="mobile-cash-custom" type="number" min="0" inputMode="numeric" placeholder="Masukkan nominal" value={typeof cashTendered === "string" && cashTendered !== "exact" ? cashTendered : ""} onChange={(event) => onCashTenderedChange(event.target.value)} /></div>
          </div>}
          <button className="mobile-pay-button" type="button" onClick={onCheckout} disabled={!cart.length || insufficientCash}>Bayar {formatRp(totals.total)}</button>
        </section>
      </div>}
    </>
  );
}
