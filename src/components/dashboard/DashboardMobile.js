"use client";

import DateRangePicker from "./DateRangePicker";

export default function DashboardMobile({ dateFrom, dateTo, onDateFromChange, onDateToChange, data, lowStock, recentTransactions }) {
  const shortPeak = data.chart.peak.replace("Puncak: ", "Puncak ");
  return <div className="dashboard-mobile">
    <header className="dashboard-mobile-header">
      <div className="dashboard-mobile-heading">
        <div className="dashboard-mobile-icon"><span className="material-symbols-outlined">analytics</span></div>
        <div className="dashboard-mobile-title"><h1>Dashboard Kopi Sore</h1><p>Outlet Pusat · Shift Pagi</p></div>
      </div>
      <DateRangePicker dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={onDateFromChange} onDateToChange={onDateToChange} mobile />
    </header>
    <main className="dashboard-mobile-main">
      <article className="dashboard-mobile-revenue"><span>Omzet</span><strong>{data.metrics.revenue}</strong><p>{data.metrics.revenueSub}</p></article>
      <section className="dashboard-mobile-kpis" aria-label="Ringkasan keuangan">
        <article><span>Transaksi</span><strong>{data.metrics.orders}</strong></article>
        <article><span>Pengeluaran</span><strong>{data.metrics.expenses}</strong></article>
        <article className="mobile-net-card"><span>Omzet - Pengeluaran</span><strong>{data.metrics.net}</strong></article>
        {data.metrics.margin !== undefined && <article><span>Total Margin</span><strong>{data.metrics.margin}</strong></article>}
      </section>
      <article className="dashboard-mobile-card dashboard-mobile-chart-card">
        <div className="dashboard-mobile-card-heading"><h2>Tren Penjualan</h2><span>{shortPeak}</span></div>
        <div className="dashboard-mobile-chart" aria-label="Grafik tren penjualan">
          {data.chart.bars.map((bar, index) => <div className="dashboard-mobile-bar-column" key={`${bar.label}-${index}`}>
            <div className={`dashboard-mobile-bar ${index >= 4 ? "highlight" : ""}`} style={{ height: `${bar.pct}%` }} /><span>{dateFrom === dateTo ? bar.label.slice(0, 2) : bar.label}</span>
          </div>)}
        </div>
      </article>
      <article className="dashboard-mobile-card dashboard-mobile-payment">
        <h2>Pemasukan per Metode Pembayaran</h2>
        {data.payments.map((payment, index) => <div className="mobile-payment-row" key={payment.name}>
          <div><span>{payment.name}</span><strong>{payment.amount}</strong></div>
          <div className="mobile-payment-track"><i style={{ width: `${payment.percent}%` }} /></div>
        </div>)}
      </article>
      <article className="dashboard-mobile-card dashboard-mobile-stock">
        <div className="dashboard-mobile-card-heading"><h2>Stok Menipis</h2><span className="dashboard-mobile-warning">{lowStock.length} Item</span></div>
        {lowStock.slice(0, 2).map((item) => <div className="dashboard-mobile-stock-row" key={item.name}><span>{item.name}</span><strong>{item.quantity.replace("liter", "L")}</strong></div>)}
      </article>
      <article className="dashboard-mobile-card dashboard-mobile-recent">
        <h2>Transaksi Terbaru</h2>
        <div className="recent-list">{recentTransactions.map((item) => <div className="recent-item" key={item.id}>
          <div><strong>#{item.id} · {item.type}</strong><p>{item.time} WIB · {item.items} item · {item.payment}</p></div><b>{item.total}</b>
        </div>)}</div>
      </article>
    </main>
  </div>;
}
