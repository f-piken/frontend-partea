"use client";

export default function SalesChart({ data }) {
  return (
    <article className="dashboard-card sales-card">
      <div className="section-heading chart-heading">
        <div>
          <h2>Grafik Penjualan</h2>
          <p>{data.subtitle}</p>
        </div>
        <span className="peak-label">{data.peak}</span>
      </div>

      <div className="sales-chart" role="img" aria-label="Grafik omzet berdasarkan periode">
        {data.bars.map((bar, index) => (
          <div className="chart-column" key={`${bar.label}-${index}`}>
            <span className="chart-value">{bar.value}</span>
            <div className={`chart-bar ${index >= data.bars.length - 2 ? "highlight" : ""}`} style={{ height: `${bar.pct}%` }} />
            <span className="chart-label">{bar.label}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
