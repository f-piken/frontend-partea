"use client";

import "./dashboard.css";
import { useState, useEffect } from "react";
import { api } from "../../lib/useSync";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import KpiCards from "../../components/dashboard/KpiCards";
import SalesChart from "../../components/dashboard/SalesChart";
import PaymentBreakdown from "../../components/dashboard/PaymentBreakdown";
import LowStockAlert from "../../components/dashboard/LowStockAlert";
import RecentTransactions from "../../components/dashboard/RecentTransactions";
import DashboardMobile from "../../components/dashboard/DashboardMobile";

function localDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const rupiah = (value) => `Rp ${Math.round(value).toLocaleString("id-ID")}`;
const EMPTY = { metrics: { revenue: 0, orders: 0, expenses: 0, net: 0 }, bars: [], payments: [], recent: [], lowStock: [] };

function toView({ metrics, bars, payments, recent, lowStock }) {
  const max = Math.max(1, ...bars.map((b) => b.total));
  const paid = payments.reduce((sum, p) => sum + p.total, 0) || 1;
  const peak = bars.find((b) => b.total === max);
  return {
    metrics: {
      revenue: rupiah(metrics.revenue),
      revenueSub: "Total penjualan periode ini",
      orders: `${metrics.orders} Struk`,
      expenses: rupiah(metrics.expenses),
      net: rupiah(metrics.net),
      margin: metrics.margin === undefined ? undefined : rupiah(metrics.margin),
    },
    chart: {
      subtitle: bars.length ? "Omzet per waktu pada periode terpilih" : "Belum ada penjualan",
      peak: peak ? `Puncak: ${peak.label}` : "",
      bars: bars.map((b) => ({ label: b.label, pct: (b.total / max) * 90, value: rupiah(b.total) })),
    },
    payments: payments.map((p) => ({ name: p.name, percent: Math.round((p.total / paid) * 100), amount: rupiah(p.total) })),
    recent: recent.map((r) => ({ ...r, total: rupiah(r.total) })),
    lowStock,
  };
}

export default function DashboardPage() {
  const today = localDateValue(new Date());
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [data, setData] = useState(() => toView(EMPTY));

  useEffect(() => {
    let active = true;
    setData(toView(EMPTY));
    api(`dashboard?from=${dateFrom}&to=${dateTo}`)
      .then((result) => { if (active) setData(toView(result)); })
      .catch((e) => alert(`Gagal memuat dashboard: ${e.message}`));
    return () => { active = false; };
  }, [dateFrom, dateTo]);

  const handleDateFromChange = (value) => {
    setDateFrom(value);
    if (value > dateTo) setDateTo(value);
  };
  const handleDateToChange = (value) => {
    setDateTo(value);
    if (value < dateFrom) setDateFrom(value);
  };

  return <div className="dashboard-page">
    <div className="dashboard-desktop-view">
      <DashboardHeader dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={handleDateFromChange} onDateToChange={handleDateToChange} />
      <main className="dashboard-main">
        <KpiCards metrics={data.metrics} />
        <section className="dashboard-middle">
          <SalesChart data={data.chart} />
          <div className="dashboard-side">
            <PaymentBreakdown payments={data.payments} />
          </div>
        </section>
        <section className="dashboard-bottom dashboard-bottom-aligned">
          <RecentTransactions items={data.recent} />
          <LowStockAlert items={data.lowStock} />
        </section>
      </main>
    </div>
    <DashboardMobile dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={handleDateFromChange} onDateToChange={handleDateToChange} data={data} lowStock={data.lowStock} recentTransactions={data.recent} />
  </div>;
}
