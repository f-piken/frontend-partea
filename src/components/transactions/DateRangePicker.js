"use client";
import { useState } from "react";

const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const label = (v) => new Date(`${v}T00:00:00`).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

const css = `
.drp{position:relative}
.drp-trigger{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 14px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;color:#111;font:inherit;cursor:pointer}
.drp-overlay{position:fixed;inset:0;z-index:60}
.drp-panel{position:absolute;right:0;top:calc(100% + 8px);z-index:61;width:320px;padding:14px;background:#fff;color:#111;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.18)}
.drp-nav,.drp-foot{display:flex;justify-content:space-between;align-items:center;gap:8px}
.drp-grid{display:grid;grid-template-columns:repeat(7,1fr);margin:10px 0;text-align:center}
.drp-grid small{color:#64748b;padding:4px 0}
.drp button.day{height:40px;border:0;background:none;color:inherit;cursor:pointer;border-radius:0}
.drp button.day.in{background:#f1e4de}
.drp button.day.edge{background:#932C17;color:#fff;border-radius:10px}
.drp-nav button,.drp-foot button{border:0;border-radius:999px;background:#f1f5f9;color:#111;padding:6px 14px;cursor:pointer}
@media (max-width:640px){.drp-trigger{width:100%}.drp-panel{position:fixed;left:8px;right:8px;top:auto;bottom:calc(80px + env(safe-area-inset-bottom,0px));width:auto}}
`;

export default function DateRangePicker({ from, to, onChange }) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState("");
  const [month, setMonth] = useState(() => new Date());

  const year = month.getFullYear();
  const m = month.getMonth();
  const offset = (new Date(year, m, 1).getDay() + 6) % 7; // Senin sebagai hari pertama
  const days = new Date(year, m + 1, 0).getDate();
  const a = start || from;
  const b = start ? start : to || from;

  function toggle() {
    if (!open) setMonth(from ? new Date(`${from}T00:00:00`) : new Date());
    setStart("");
    setOpen(!open);
  }
  function pick(value) {
    if (!start) return setStart(value);
    const [x, y] = [start, value].sort();
    onChange(x, y);
    setStart("");
    setOpen(false);
  }

  return (
    <div className="drp">
      <style>{css}</style>
      <button type="button" className="drp-trigger" onClick={toggle} aria-expanded={open}>
        <span className="material-symbols-outlined">calendar_month</span>
        {from || to ? (from === to ? label(from) : `${from ? label(from) : "Awal"} – ${to ? label(to) : "Sekarang"}`) : "Pilih rentang tanggal"}
      </button>
      {open && (
        <>
          <div className="drp-overlay" onClick={toggle} />
          <div className="drp-panel" role="dialog" aria-label="Pilih rentang tanggal">
            <div className="drp-nav">
              <button type="button" onClick={() => setMonth(new Date(year, m - 1, 1))} aria-label="Bulan sebelumnya">‹</button>
              <strong>{month.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</strong>
              <button type="button" onClick={() => setMonth(new Date(year, m + 1, 1))} aria-label="Bulan berikutnya">›</button>
            </div>
            <div className="drp-grid">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => <small key={d}>{d}</small>)}
              {Array.from({ length: offset }, (_, i) => <span key={`x${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const value = key(new Date(year, m, i + 1));
                const edge = value === a || value === b;
                return (
                  <button type="button" key={value} onClick={() => pick(value)} className={`day${edge ? " edge" : value > a && value < b ? " in" : ""}`}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="drp-foot">
              <small>{start ? "Pilih tanggal akhir" : "Pilih tanggal awal"}</small>
              <button type="button" onClick={() => { onChange("", ""); setStart(""); setOpen(false); }}>Reset</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
