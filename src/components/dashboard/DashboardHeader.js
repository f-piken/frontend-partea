"use client";

import DateRangePicker from "./DateRangePicker";

export default function DashboardHeader({ dateFrom, dateTo, onDateFromChange, onDateToChange }) {
  return (
    <header className="dashboard-header">
      <div className="dashboard-header-inner">
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon"><span className="material-symbols-outlined">analytics</span></div>
          <div><h1>Dashboard Kopi Sore</h1><p>Outlet Pusat · Pemilik: Budi · Shift Pagi (Rina)</p></div>
        </div>
        <DateRangePicker dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={onDateFromChange} onDateToChange={onDateToChange} />
        <div className="online-status"><i />Kasir Online</div>
      </div>
    </header>
  );
}
