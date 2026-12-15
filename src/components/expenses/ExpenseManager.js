"use client";

import { useEffect, useMemo, useState } from "react";
import { currentUser, useSync } from "../../lib/useSync";

const STORAGE_KEY = "partea-non-material-expenses-v1";
const CATEGORIES = ["Es Batu & Air", "Kemasan & Gelas", "Kebersihan", "Listrik & Gas", "Operasional", "Lainnya"];
const SOURCES = ["Kas Kecil", "Transfer", "QRIS"];
const INITIAL_EXPENSES = [
  { id: 1, item: "Es Batu Kristal (20 kg)", category: "Es Batu & Air", qty: "4 karung", vendor: "Agen Es Senopati", source: "Kas Kecil", date: "2026-12-12", amount: 60000 },
  { id: 2, item: "Air Mineral Galon Aqua (19L)", category: "Es Batu & Air", qty: "5 galon", vendor: "Depot Air Kebayoran", source: "Kas Kecil", date: "2026-12-12", amount: 105000 },
  { id: 3, item: "Cup Plastik 16oz + Tutup", category: "Kemasan & Gelas", qty: "2 pack", vendor: "Toko Kemasan Jaya", source: "Transfer", date: "2026-12-11", amount: 110000 },
  { id: 4, item: "Sedotan Kertas & Tissue Bar", category: "Kemasan & Gelas", qty: "3 box", vendor: "Toko Kemasan Jaya", source: "Kas Kecil", date: "2026-12-11", amount: 84000 },
  { id: 5, item: "Sabun Cuci Gelas & Lap Microfiber", category: "Kebersihan", qty: "2 paket", vendor: "Superindo Wolter", source: "Kas Kecil", date: "2026-12-10", amount: 70000 },
  { id: 6, item: "Token Listrik & Gas Elpiji 12kg", category: "Listrik & Gas", qty: "1 paket", vendor: "PLN & Agen Gas", source: "Transfer", date: "2026-12-09", amount: 720000 },
];
const EMPTY_FORM = { item: "", category: "Es Batu & Air", qty: "", vendor: "", source: "Kas Kecil", date: new Date().toLocaleDateString("en-CA"), amount: "" };
const money = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value || 0);
const dateLabel = (value) => new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));

export default function ExpenseManager() {
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [ready, setReady] = useState(false);
  useSync("expenses", expenses, setExpenses);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [selected, setSelected] = useState([]);
  const [modal, setModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState("");
  const [user, setUser] = useState(null);
  const [activeOutlet, setActiveOutlet] = useState("");

  useEffect(() => {
    const profile = currentUser();
    setUser(profile);
    const initialOutlet = profile?.outlet === "Semua Outlet" ? localStorage.getItem("partea-active-outlet-v1") || "" : profile?.outlet || "";
    setActiveOutlet(initialOutlet);
    const handleOutletChange = (event) => setActiveOutlet(event.detail?.outlet || "");
    window.addEventListener("partea:outlet-change", handleOutletChange);
    return () => window.removeEventListener("partea:outlet-change", handleOutletChange);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setExpenses(JSON.parse(saved));
    } catch { /* gunakan data awal jika penyimpanan tidak dapat dibaca */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses, ready]);

  const today = new Date().toLocaleDateString("en-CA");
  const monthPrefix = today.slice(0, 7);
  const filtered = useMemo(() => expenses.filter((entry) => {
    const text = `${entry.item} ${entry.vendor} ${entry.category}`.toLowerCase();
    return (category === "Semua" || entry.category === category) && text.includes(query.toLowerCase());
  }), [expenses, category, query]);
  const monthTotal = expenses.filter((entry) => entry.date.startsWith(monthPrefix)).reduce((sum, entry) => sum + Number(entry.amount), 0);
  const todayTotal = expenses.filter((entry) => entry.date === today).reduce((sum, entry) => sum + Number(entry.amount), 0);
  const cashCount = expenses.filter((entry) => entry.source === "Kas Kecil").length;
  const allVisibleSelected = filtered.length > 0 && filtered.every((entry) => selected.includes(entry.id));

  function openAdd() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, date: today });
    setModal("form");
  }
  function openEdit() {
    if (selected.length !== 1) return;
    const entry = expenses.find((item) => item.id === selected[0]);
    if (!entry) return;
    setEditingId(entry.id);
    setForm({ ...entry, amount: String(entry.amount) });
    setModal("form");
  }
  function saveExpense(event) {
    event.preventDefault();
    const payload = { ...form, item: form.item.trim(), qty: form.qty.trim(), vendor: form.vendor.trim(), amount: Math.max(0, Number(form.amount) || 0) };
    if (!payload.item || !payload.qty || !payload.vendor || payload.amount <= 0) return;
    if (!activeOutlet || activeOutlet === "Semua Outlet") { setNotice("Pilih outlet aktif melalui menu profil sebelum mencatat pengeluaran."); return; }
    payload.outlet = activeOutlet;
    if (editingId) {
      setExpenses((items) => items.map((item) => item.id === editingId ? { ...item, ...payload } : item));
      setNotice("Pengeluaran berhasil diperbarui.");
    } else {
      setExpenses((items) => [{ id: Date.now(), ...payload, cashier: user?.name || currentUser()?.name, outlet: activeOutlet }, ...items]);
      setNotice("Pengeluaran berhasil dicatat.");
    }
    setSelected([]);
    setModal(null);
  }
  function deleteSelected() {
    const count = selected.length;
    setExpenses((items) => items.filter((item) => !selected.includes(item.id)));
    setSelected([]);
    setModal(null);
    setNotice(`${count} pengeluaran berhasil dihapus.`);
  }
  function toggleOne(id) { setSelected((items) => items.includes(id) ? items.filter((value) => value !== id) : [...items, id]); }
  function toggleVisible() {
    setSelected((items) => allVisibleSelected ? items.filter((id) => !filtered.some((entry) => entry.id === id)) : [...new Set([...items, ...filtered.map((entry) => entry.id)])]);
  }

  return (
    <main className="expense-page">
      <header className="expense-header">
        <div><p className="expense-eyebrow">PARTEA POS · OPERASIONAL</p><h1>Pengeluaran Non-Bahan</h1><p className="expense-subtitle">Catat biaya operasional outlet di luar pembelian bahan baku.</p></div>
        <button type="button" className="expense-primary" onClick={openAdd}><span className="material-symbols-outlined">add</span>Catat Pengeluaran</button>
      </header>

      <section className="expense-summary" aria-label="Ringkasan pengeluaran">
        <article><div><span>Total Pengeluaran Bulan Ini</span><i className="material-symbols-outlined">payments</i></div><strong>{money(monthTotal)}</strong><small>Pengeluaran non-bahan tercatat</small></article>
        <article><div><span>Pengeluaran Hari Ini</span><i className="material-symbols-outlined">today</i></div><strong>{money(todayTotal)}</strong><small>{dateLabel(today)}</small></article>
        <article><div><span>Transaksi Kas Kecil</span><i className="material-symbols-outlined">account_balance_wallet</i></div><strong>{cashCount} transaksi</strong><small>Dibayar melalui kas kecil outlet</small></article>
      </section>

      <section className="expense-section">
        <div className="expense-toolbar"><div><h2>Riwayat Pengeluaran</h2><p>Kelola pembelian operasional seperti es batu, galon, kemasan, dan kebersihan.</p></div><label className="expense-search"><span className="material-symbols-outlined">search</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari barang atau supplier..." aria-label="Cari pengeluaran" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian"><span className="material-symbols-outlined">close</span></button>}</label></div>
        <div className="expense-filter-row"><div className="expense-filters" role="group" aria-label="Filter kategori">{["Semua", ...CATEGORIES].map((value) => <button key={value} type="button" onClick={() => setCategory(value)} className={category === value ? "active" : ""}>{value}</button>)}</div><span className="expense-count">{filtered.length} transaksi</span></div>
        <div className="expense-table-wrap"><table className="expense-table"><thead><tr><th className="expense-check"><input type="checkbox" checked={allVisibleSelected} onChange={toggleVisible} aria-label="Pilih semua pengeluaran" /></th><th>Barang / Keperluan</th><th>Kategori</th><th>Jumlah</th><th>Toko / Supplier</th><th>Sumber Dana</th><th>Petugas</th><th>Tanggal</th><th className="expense-amount-heading">Total Biaya</th></tr></thead><tbody>
          {filtered.map((entry) => <tr key={entry.id} className={selected.includes(entry.id) ? "selected" : ""}><td className="expense-check"><input type="checkbox" checked={selected.includes(entry.id)} onChange={() => toggleOne(entry.id)} aria-label={`Pilih ${entry.item}`} /></td><td><strong>{entry.item}</strong></td><td><span className="expense-category-tag">{entry.category}</span></td><td>{entry.qty}</td><td className="expense-muted">{entry.vendor}</td><td>{entry.source}</td><td>{entry.cashier || "—"}<br /><small>{entry.outlet}</small></td><td className="expense-muted">{dateLabel(entry.date)}</td><td className="expense-amount">{money(entry.amount)}</td></tr>)}
          {!filtered.length && <tr><td colSpan="9" className="expense-empty"><span className="material-symbols-outlined">receipt_long</span><strong>Pengeluaran tidak ditemukan</strong><small>Coba ubah kata kunci atau kategori pencarian.</small></td></tr>}
        </tbody></table></div>
        <div className="expense-footer"><span>Menampilkan {filtered.length} dari {expenses.length} transaksi</span><span>Tersimpan di database</span></div>
        <div className="expense-mobile-list">{filtered.map((entry) => <article key={entry.id} className={`expense-mobile-card${selected.includes(entry.id) ? " selected" : ""}`}><input type="checkbox" checked={selected.includes(entry.id)} onChange={() => toggleOne(entry.id)} aria-label={`Pilih ${entry.item}`} /><div className="expense-mobile-content"><div className="expense-mobile-title"><strong>{entry.item}</strong><b>{money(entry.amount)}</b></div><span>{entry.category} · {entry.qty}</span><span>{entry.vendor}</span><span>Petugas: {entry.cashier || "—"} · {entry.outlet}</span><div className="expense-mobile-meta"><small>{entry.source}</small><small>{dateLabel(entry.date)}</small></div></div></article>)}{!filtered.length && <div className="expense-mobile-empty">Belum ada pengeluaran yang cocok.</div>}</div>
      </section>

      {notice && <div className="expense-toast" role="status"><span className="material-symbols-outlined">check_circle</span>{notice}<button type="button" onClick={() => setNotice("")} aria-label="Tutup notifikasi"><span className="material-symbols-outlined">close</span></button></div>}
      {selected.length > 0 && <div className="expense-action-bar" role="region" aria-label="Aksi pengeluaran terpilih"><span><strong>{selected.length}</strong> dipilih</span><button type="button" onClick={openEdit} disabled={selected.length !== 1}><span className="material-symbols-outlined">edit</span>Edit</button><button type="button" className="danger" onClick={() => setModal("delete")}><span className="material-symbols-outlined">delete</span>Hapus</button><button type="button" className="expense-action-close" onClick={() => setSelected([])} aria-label="Batal pilih"><span className="material-symbols-outlined">close</span></button></div>}

      {modal === "form" && <div className="expense-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><form className="expense-modal" onSubmit={saveExpense}><div className="expense-modal-heading"><div><span className="material-symbols-outlined">{editingId ? "edit_note" : "receipt_long"}</span><div><h3>{editingId ? "Edit Pengeluaran" : "Catat Pengeluaran Baru"}</h3><p>Outlet pencatatan: <strong>{activeOutlet || "Belum dipilih"}</strong></p></div></div><button type="button" onClick={() => setModal(null)} aria-label="Tutup"><span className="material-symbols-outlined">close</span></button></div>
        <label className="expense-field"><span>Barang / Keperluan yang Dibeli</span><input required autoFocus value={form.item} onChange={(event) => setForm({ ...form, item: event.target.value })} placeholder="Contoh: Es Batu Kristal 20 kg" /></label>
        <div className="expense-form-grid"><label className="expense-field"><span>Kategori</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{CATEGORIES.map((value) => <option key={value}>{value}</option>)}</select></label><label className="expense-field"><span>Jumlah & Satuan</span><input required value={form.qty} onChange={(event) => setForm({ ...form, qty: event.target.value })} placeholder="Contoh: 4 karung" /></label><label className="expense-field"><span>Total Biaya (Rp)</span><input required type="number" min="1" step="500" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="Contoh: 60000" /></label><label className="expense-field"><span>Sumber Dana</span><select value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })}>{SOURCES.map((value) => <option key={value}>{value}</option>)}</select></label></div>
        <label className="expense-field"><span>Toko / Supplier</span><input required value={form.vendor} onChange={(event) => setForm({ ...form, vendor: event.target.value })} placeholder="Contoh: Agen Es Senopati" /></label><label className="expense-field"><span>Tanggal Pengeluaran</span><input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
        <div className="expense-modal-actions"><button type="button" className="expense-cancel" onClick={() => setModal(null)}>Batal</button><button type="submit" className="expense-primary"><span className="material-symbols-outlined">save</span>Simpan</button></div>
      </form></div>}
      {modal === "delete" && <div className="expense-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><div className="expense-delete-modal"><span className="material-symbols-outlined">delete</span><h3>Hapus pengeluaran terpilih?</h3><p>{selected.length} transaksi akan dihapus. Tindakan ini tidak dapat dibatalkan.</p><div className="expense-modal-actions"><button type="button" className="expense-cancel" onClick={() => setModal(null)}>Batal</button><button type="button" className="expense-delete-confirm" onClick={deleteSelected}>Ya, Hapus</button></div></div></div>}
    </main>
  );
}
