"use client";

export default function PaymentBreakdown({ payments }) {
  const tones = ["primary", "secondary", "tertiary", "success", "accent"];
  return <article className="dashboard-card payment-card">
    <h2>Pemasukan per Metode Pembayaran</h2>
    <div className="payment-list">
      {payments.map((payment, index) => <div className="payment-row" key={payment.name}>
        <div className="payment-label"><span>{payment.name}</span><strong>{payment.percent}% · {payment.amount}</strong></div>
        <div className="progress-track"><div className={`progress-fill ${tones[index % tones.length]}`} style={{ width: `${payment.percent}%` }} /></div>
      </div>)}
    </div>
  </article>;
}
