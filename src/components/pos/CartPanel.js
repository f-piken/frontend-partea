"use client";

import { formatRp } from "../../lib/products";
import PaymentSection from "./PaymentSection";
import CashWithdrawalSection from "./CashWithdrawalSection";

export default function CartPanel({
  orderNumber,
  cart,
  orderType,
  onOrderTypeChange,
  onUpdateQty,
  onClearCart,
  withdrawalAmount,
  onWithdrawalAmountChange,
  onAddWithdrawal,
  totals,
  paymentMethod,
  onPaymentMethodChange,
  cashTendered,
  onCashTenderedChange,
  change,
  onCheckout,
}) {
  const tendered = cashTendered === "exact" ? totals.total : Number(cashTendered || 0);
  const insufficientCash = paymentMethod === "Tunai" && tendered < totals.total;

  return (
    <aside className="cart-panel">
      <div className="cart-heading">
        <div>
          <h2>Pesanan #KS-{orderNumber}</h2>
          <p>{totals.totalQty} item di keranjang</p>
        </div>
        <button className="clear-button" type="button" onClick={onClearCart} disabled={!cart.length}>
          Kosongkan
        </button>
      </div>

      <div className="order-toggle">
        {["Dine-in", "Takeaway"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onOrderTypeChange(type)}
            className={orderType === type ? "selected" : ""}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="cart-items">
        {cart.length ? cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <div className="cart-item-info">
              <strong>{item.name}</strong>
              <span>{formatRp(item.price)}</span>
            </div>
            <div className="quantity-control">
              <button type="button" aria-label={`Kurangi ${item.name}`} onClick={() => onUpdateQty(item.id, -1)}>−</button>
              <span>{item.qty}</span>
              <button type="button" aria-label={`Tambah ${item.name}`} onClick={() => onUpdateQty(item.id, 1)}>+</button>
            </div>
          </div>
        )) : <p className="empty-cart">Pilih menu untuk mulai membuat transaksi.</p>}
      </div>

      <CashWithdrawalSection inputId="desktop-cash-withdrawal-amount" amount={withdrawalAmount} onAmountChange={onWithdrawalAmountChange} onAdd={onAddWithdrawal} />

      <div className="totals">
        <div><span>Subtotal</span><strong>{formatRp(totals.subtotal)}</strong></div>
        <div className="grand-total"><span>Total Bayar</span><strong>{formatRp(totals.total)}</strong></div>
      </div>

      <PaymentSection
        paymentMethod={paymentMethod}
        onPaymentMethodChange={onPaymentMethodChange}
        cashTendered={cashTendered}
        onCashTenderedChange={onCashTenderedChange}
        total={totals.total}
        change={change}
      />

      <button
        className="pay-button"
        type="button"
        onClick={onCheckout}
        disabled={!cart.length || insufficientCash}
      >
        <span className="material-symbols-outlined">check_circle</span>
        Bayar {formatRp(totals.total)}
      </button>
    </aside>
  );
}
