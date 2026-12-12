"use client";

import { formatRp } from "../../lib/products";

const methods = [
  { name: "Tunai", icon: "payments" },
  { name: "QRIS", icon: "qr_code_2" },
  { name: "ShopeePay", icon: "account_balance_wallet" },
  { name: "GoPay", icon: "account_balance_wallet" },
  { name: "OVO", icon: "account_balance_wallet" },
];

const cashOptions = [
  { label: "Uang Pas", value: "exact" },
  { label: "Rp10.000", value: 10000 },
  { label: "Rp20.000", value: 20000 },
  { label: "Rp50.000", value: 50000 },
  { label: "Rp100.000", value: 100000 },
];

export default function PaymentSection({ paymentMethod, onPaymentMethodChange, cashTendered, onCashTenderedChange, total, change }) {
  return (
    <>
      <div className="payment-section">
        <span className="field-label">Metode Pembayaran</span>
        <div className="payment-methods">
          {methods.map((method) => (
            <button key={method.name} type="button" onClick={() => onPaymentMethodChange(method.name)} className={paymentMethod === method.name ? "chosen" : ""}>
              <span className="material-symbols-outlined">{method.icon}</span>
              {method.name}
            </button>
          ))}
        </div>
      </div>

      {paymentMethod === "Tunai" && (
        <div className="cash-box">
          <div className="cash-heading"><span>Uang Diterima</span><strong>Kembalian: {formatRp(change)}</strong></div>
          <div className="cash-options">
            {cashOptions.map((option) => (
              <button key={option.label} type="button" onClick={() => onCashTenderedChange(option.value)} className={cashTendered === option.value ? "cash-selected" : ""}>{option.label}</button>
            ))}
          </div>
          <label className="cash-custom-label" htmlFor="cash-custom">Nominal tunai custom</label>
          <div className="cash-custom-input">
            <span>Rp</span>
            <input id="cash-custom" type="number" min="0" inputMode="numeric" placeholder="Masukkan nominal" value={typeof cashTendered === "string" && cashTendered !== "exact" ? cashTendered : ""} onChange={(event) => onCashTenderedChange(event.target.value)} />
          </div>
          <small className="cash-hint">Masukkan jumlah uang yang diterima dari pelanggan.</small>
        </div>
      )}
    </>
  );
}
