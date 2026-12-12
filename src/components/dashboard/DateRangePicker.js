"use client";

import { useMemo, useState } from "react";

const toDate = (value) => new Date(`${value}T00:00:00`);
const toValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const monthLabel = (date) => date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
const displayDate = (value) => toDate(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

export default function DateRangePicker({ dateFrom, dateTo, onDateFromChange, onDateToChange, mobile = false }) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => toDate(dateFrom));
  const [pendingStart, setPendingStart] = useState(null);
  const days = useMemo(() => {
    const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      return day;
    });
  }, [viewDate]);

  const openCalendar = () => {
    setViewDate(toDate(dateFrom));
    setPendingStart(null);
    setOpen((value) => !value);
  };

  const chooseDate = (date) => {
    const value = toValue(date);
    if (!pendingStart) {
      setPendingStart(value);
      onDateFromChange(value);
      onDateToChange(value);
      return;
    }
    const start = value < pendingStart ? value : pendingStart;
    const end = value < pendingStart ? pendingStart : value;
    onDateFromChange(start);
    onDateToChange(end);
    setPendingStart(null);
    setOpen(false);
  };

  const isInRange = (date) => {
    const value = toValue(date);
    return value >= dateFrom && value <= dateTo;
  };

  return <div className={`${mobile ? "dashboard-mobile-date-filter" : "dashboard-date-filter"} date-range-picker`}>
    <button type="button" className="date-range-trigger" onClick={openCalendar} aria-expanded={open}>
      <span className="material-symbols-outlined">date_range</span>
      <span className="date-range-trigger-value">{displayDate(dateFrom)} <span>—</span> {displayDate(dateTo)}</span>
      <span className="material-symbols-outlined date-range-chevron">{open ? "expand_less" : "expand_more"}</span>
    </button>
    {open && <div className="date-range-popover">
      <div className="date-range-calendar-head">
        <button type="button" aria-label="Bulan sebelumnya" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}><span className="material-symbols-outlined">chevron_left</span></button>
        <strong>{monthLabel(viewDate)}</strong>
        <button type="button" aria-label="Bulan berikutnya" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}><span className="material-symbols-outlined">chevron_right</span></button>
      </div>
      <div className="date-range-weekdays">{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((day) => <span key={day}>{day}</span>)}</div>
      <div className="date-range-days">{days.map((day) => {
        const value = toValue(day);
        const selected = value === dateFrom || value === dateTo;
        return <button type="button" key={value} onClick={() => chooseDate(day)} className={`${day.getMonth() !== viewDate.getMonth() ? "outside-month" : ""} ${isInRange(day) ? "in-range" : ""} ${selected ? "selected" : ""}`} aria-label={displayDate(value)}>{day.getDate()}</button>;
      })}</div>
      <div className="date-range-hint">{pendingStart ? "Pilih tanggal akhir" : "Pilih tanggal awal, lalu tanggal akhir"}</div>
    </div>}
  </div>;
}
