"use client";

import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "partea-pos-transactions-v1";
const money = (value) => `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
const dateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const displayDate = (value) => new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const displayDateTime = (value) => new Date(value).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function TransactionsManager() {
  const [transactions, setTransactions] = useState([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [preset, setPreset] = useState("all");
  const [payment, setPayment] = useState("Semua");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setTransactions(JSON.parse(saved));
    } catch (error) { console.error("Gagal membaca riwayat transaksi", error); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions, ready]);

  const filtered = useMemo(() => transactions.filter((tx) => {
    const matchesDate = (!from || tx.date >= from) && (!to || tx.date <= to);
    const matchesPayment = payment === "Semua" || tx.pay === payment;
    const searchable = `${tx.id} ${tx.type} ${tx.cashier || ""} ${(tx.items || []).map((item) => item.name).join(" ")}`.toLowerCase();
    return matchesDate && matchesPayment && (!query || searchable.includes(query.toLowerCase()));
  }), [transactions, from, to, payment, query]);

  const completed = filtered.filter((tx) => tx.status === "Selesai");
  const cancelled = filtered.filter((tx) => tx.status === "Dibatalkan");
  const revenue = completed.reduce((sum, tx) => sum + Number(tx.total || 0), 0);
  const average = completed.length ? Math.round(revenue / completed.length) : 0;

  function applyPreset(value) {
    setPreset(value);
    const today = new Date();
    const todayKey = dateKey(today);
    if (value === "today") { setFrom(todayKey); setTo(todayKey); }
    else if (value === "yesterday") { const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1); const key = dateKey(yesterday); setFrom(key); setTo(key); }
    else if (value === "week") { const start = new Date(today); start.setDate(today.getDate() - 6); setFrom(dateKey(start)); setTo(todayKey); }
    else { setFrom(""); setTo(""); }
  }

  return (
    <main className="transactions-page">
      <div className="transactions-container">
        <header className="transactions-header">
          <div><p className="transactions-eyebrow">MENU UTAMA / RIWAYAT PENJUALAN</p><h1>Daftar Transaksi</h1><p className="transactions-subtitle">Pantau seluruh riwayat pesanan kasir berdasarkan tanggal dan metode pembayaran.</p></div>
          <label className="transactions-search"><span className="material-symbols-outlined">search</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari no. struk, kasir, menu..." /></label>
        </header>

        <section className="transactions-filter-panel">
          <div className="transactions-presets" aria-label="Filter rentang tanggal">
            {[{ value: "all", label: "Semua Tanggal" }, { value: "today", label: "Hari Ini" }, { value: "yesterday", label: "Kemarin" }, { value: "week", label: "7 Hari Terakhir" }].map((item) => <button type="button" key={item.value} onClick={() => applyPreset(item.value)} className={preset === item.value ? "selected" : ""}>{item.label}</button>)}
          </div>
          <div className="transactions-date-fields"><label><span>Dari</span><input type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPreset(""); }} /></label><label><span>Sampai</span><input type="date" value={to} onChange={(event) => { setTo(event.target.value); setPreset(""); }} /></label></div>
        </section>

        <section className="transactions-kpis">
          <article><div><span>Total Omzet (Selesai)</span><i className="material-symbols-outlined">payments</i></div><strong>{money(revenue)}</strong><small>{from || to ? `${from ? displayDate(from) : "Awal"} – ${to ? displayDate(to) : "Sekarang"}` : "Seluruh periode"}</small></article>
          <article><div><span>Jumlah Transaksi</span><i className="material-symbols-outlined">receipt</i></div><strong>{filtered.length} Transaksi</strong><small>{completed.length} selesai · {cancelled.length} dibatalkan</small></article>
          <article><div><span>Rata-rata Nilai Struk</span><i className="material-symbols-outlined">trending_up</i></div><strong>{money(average)}</strong><small>Berdasarkan transaksi selesai</small></article>
        </section>

        <div className="transactions-list-toolbar"><div className="transactions-payment-filters">{["Semua", "QRIS", "Tunai", "ShopeePay", "GoPay", "OVO"].map((method) => <button key={method} type="button" className={payment === method ? "selected" : ""} onClick={() => setPayment(method)}>{method === "Semua" ? "Semua Metode" : method}</button>)}</div><span>Menampilkan {filtered.length} transaksi</span></div>

        <section className="transactions-table-wrap"><div className="transactions-table-scroll"><table className="transactions-table"><thead><tr><th>No. Struk</th><th>Tanggal &amp; Jam</th><th>Tipe Pesanan</th><th>Ringkasan Item</th><th>Metode</th><th>Status</th><th className="align-right">Total</th><th className="align-right">Aksi</th></tr></thead><tbody>
          {filtered.map((tx) => <tr key={tx.id}><td className="transaction-id">{tx.id}</td><td>{displayDateTime(tx.createdAt)}</td><td><strong>{tx.type}</strong><small>Kasir: {tx.cashier || "Rina"}</small></td><td>{(tx.items || []).map((item) => `${item.qty}× ${item.name}`).join(", ")}</td><td>{tx.pay}</td><td><span className={`transaction-status ${tx.status === "Selesai" ? "done" : "cancelled"}`}>{tx.status}</span></td><td className="align-right transaction-total">{money(tx.total)}</td><td className="align-right"><button className="transaction-detail-button" type="button" onClick={() => setSelected(tx)}>Detail</button></td></tr>)}
          {!filtered.length && <tr><td colSpan="8" className="transactions-empty"><span className="material-symbols-outlined">receipt_long</span><strong>{ready ? "Belum ada transaksi" : "Memuat transaksi..."}</strong><small>{ready ? "Transaksi yang sudah diselesaikan melalui Kasir akan muncul di sini." : "Mohon tunggu sebentar."}</small></td></tr>}
        </tbody></table></div></section>

        <section className="transactions-mobile-list">
          {filtered.map((tx) => <article className="transaction-mobile-card" key={tx.id} onClick={() => setSelected(tx)}><div className="transaction-mobile-top"><strong>{tx.id}</strong><span className={`transaction-status ${tx.status === "Selesai" ? "done" : "cancelled"}`}>{tx.status}</span></div><small className="transaction-mobile-date">{displayDateTime(tx.createdAt)}</small><p>{(tx.items || []).map((item) => `${item.qty}× ${item.name}`).join(", ")}</p><div className="transaction-mobile-bottom"><span>{tx.type} · {tx.pay}</span><strong>{money(tx.total)}</strong></div></article>)}
          {!filtered.length && <div className="transactions-mobile-empty"><span className="material-symbols-outlined">receipt_long</span><strong>Belum ada transaksi</strong><small>Transaksi yang selesai dari Kasir akan tampil di sini.</small></div>}
        </section>
      </div>

      {selected && <div className="transaction-detail-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}><section className="transaction-detail-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-detail-title">
        <header><div><h2 id="transaction-detail-title">{selected.id}</h2><p>{displayDateTime(selected.createdAt)} · {selected.type} · Kasir: {selected.cashier || "Rina"}</p></div><button type="button" aria-label="Tutup" onClick={() => setSelected(null)}><span className="material-symbols-outlined">close</span></button></header>
        <div className="transaction-detail-items">{(selected.items || []).map((item, index) => <div key={`${item.name}-${index}`}><span>{item.qty}× {item.name}</span><strong>{money(item.price * item.qty)}</strong></div>)}</div>
        <div className="transaction-detail-summary"><div><span>Metode Pembayaran</span><strong>{selected.pay}</strong></div><div><span>Status</span><strong>{selected.status}</strong></div>{selected.pay === "Tunai" && <><div><span>Uang Diterima</span><strong>{money(selected.cashTendered)}</strong></div><div><span>Kembalian</span><strong>{money(selected.change)}</strong></div></>}<div className="grand"><span>Total Bayar</span><strong>{money(selected.total)}</strong></div></div>
        <button className="transaction-modal-close" type="button" onClick={() => setSelected(null)}>Tutup Detail</button>
      </section></div>}
    </main>
  );
}
