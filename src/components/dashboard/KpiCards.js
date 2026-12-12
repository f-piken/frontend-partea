"use client";

export default function KpiCards({ metrics }) {
  const cards = [
    { label: "Omzet", value: metrics.revenue, sub: "Total penjualan", icon: "payments", tone: "primary" },
    { label: "Transaksi", value: metrics.orders, sub: "Jumlah struk", icon: "receipt_long", tone: "secondary" },
    { label: "Pengeluaran", value: metrics.expenses, sub: "Total biaya operasional", icon: "trending_down", tone: "error" },
    { label: "Omzet - Pengeluaran", value: metrics.net, sub: "Hasil bersih periode ini", icon: "account_balance_wallet", tone: "success" },
  ];
  return <section className="kpi-grid" aria-label="Ringkasan keuangan">
    {cards.map((card) => <article className="dashboard-card kpi-card" key={card.label}>
      <div className="kpi-card-top"><span>{card.label}</span><span className={`material-symbols-outlined tone-${card.tone}`}>{card.icon}</span></div>
      <strong className={`kpi-value ${card.tone === "primary" ? "tone-primary" : ""}`}>{card.value}</strong>
      <p>{card.sub}</p>
    </article>)}
  </section>;
}
