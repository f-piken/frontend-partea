"use client";

import "./dashboard.css";
import { useMemo, useState } from "react";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import KpiCards from "../../components/dashboard/KpiCards";
import SalesChart from "../../components/dashboard/SalesChart";
import PaymentBreakdown from "../../components/dashboard/PaymentBreakdown";
import LowStockAlert from "../../components/dashboard/LowStockAlert";
import RecentTransactions from "../../components/dashboard/RecentTransactions";
import DashboardMobile from "../../components/dashboard/DashboardMobile";
import { dashboardData } from "../../data/dashboard";

function localDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatRupiah(value) {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export default function DashboardPage() {
  const today = localDateValue(new Date());
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);

  const period = useMemo(() => {
    const from = new Date(`${dateFrom}T00:00:00`);
    const to = new Date(`${dateTo}T00:00:00`);
    const days = Math.max(1, Math.round((to - from) / 86400000) + 1);
    return days === 1 ? "hari" : days <= 7 ? "minggu" : "bulan";
  }, [dateFrom, dateTo]);

  const data = useMemo(() => {
    const selected = dashboardData[period];
    const revenue = Number(selected.metrics.revenue.replace(/[^0-9]/g, ""));
    const expenses = selected.metrics.expensesValue;
    return {
      ...selected,
      metrics: {
        ...selected.metrics,
        net: formatRupiah(revenue - expenses),
      },
    };
  }, [period]);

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
          <RecentTransactions items={dashboardData.recentTransactions} />
          <LowStockAlert items={dashboardData.lowStock} />
        </section>
      </main>
    </div>
    <DashboardMobile dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={handleDateFromChange} onDateToChange={handleDateToChange} data={data} lowStock={dashboardData.lowStock} recentTransactions={dashboardData.recentTransactions} />
  </div>;
}
