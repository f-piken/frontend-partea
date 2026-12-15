"use client";

export default function KpiCards({ metrics }) {
  const cards = [
    { label: "Omzet", value: metrics.revenue, sub: "Total penjualan", icon: "payments", tone: "primary" },
    { label: "Transaksi", value: metrics.orders, sub: "Jumlah struk", icon: "receipt_long", tone: "secondary" },
    { label: "Pengeluaran", value: metrics.expenses, sub: "Total biaya operasional", icon: "trending_down", tone: "error" },
    { label: "Omzet - Pengeluaran", value: metrics.net, sub: "Hasil bersih periode ini", icon: "account_balance_wallet", tone: "success" },
  ];
  // margin hanya dikirim server untuk pemilik
  if (metrics.margin !== undefined) cards.push({ label: "Total Margin", value: metrics.margin, sub: "Harga jual dikurangi HPP", icon: "percent", tone: "success" });
    return <section className="kpi-grid kpi-row" style={{ "--kpi-count": cards.length }} aria-label="Ringkasan keuangan">
    <style>{`
      @media (min-width: 1024px) {
        .kpi-grid.kpi-row { grid-template-columns: repeat(var(--kpi-count), minmax(0, 1fr)); gap: 12px; }
        .kpi-row .kpi-card { min-width: 0; padding: 16px; }
        .kpi-row .kpi-value { font-size: clamp(16px, 1.6vw, 28px); white-space: nowrap; }
      }
    `}</style>
    {cards.map((card) => <article className="dashboard-card kpi-card" key={card.label}>
      <div className="kpi-card-top"><span>{card.label}</span><span className={`material-symbols-outlined tone-${card.tone}`}>{card.icon}</span></div>
      <strong className={`kpi-value ${card.tone === "primary" ? "tone-primary" : ""}`}>{card.value}</strong>
      <p>{card.sub}</p>
    </article>)}
  </section>;
}
