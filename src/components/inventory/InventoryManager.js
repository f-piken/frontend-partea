"use client";

import { useEffect, useMemo, useState } from "react";
import { api, useSync } from "../../lib/useSync";

const defaultOutlets = ["Outlet Pusat", "Outlet Surabaya"];
const initialIngredients = [
  { id: 1, name: "Biji Kopi Arabika Gayo", category: "Kopi", stock: 4.5, min: 2, unit: "kg", step: 1, outlet: "Outlet Pusat" },
  { id: 2, name: "Susu UHT Full Cream", category: "Dairy", stock: 6, min: 10, unit: "liter", step: 2, outlet: "Outlet Pusat" },
  { id: 3, name: "Gula Aren Cair", category: "Pemanis", stock: 1.2, min: 2, unit: "liter", step: 1, outlet: "Outlet Surabaya" },
  { id: 4, name: "Bubuk Matcha Uji", category: "Non-Kopi", stock: 850, min: 300, unit: "gr", step: 200, outlet: "Outlet Pusat" },
  { id: 5, name: "Mentega Tawar (Croissant)", category: "Pastry", stock: 3.2, min: 1.5, unit: "kg", step: 1, outlet: "Outlet Surabaya" },
  { id: 6, name: "Sirup Lychee", category: "Non-Kopi", stock: 4, min: 2, unit: "botol", step: 1, outlet: "Outlet Surabaya" },
];
const emptyForm = { name: "", category: "Tambahan", stock: "", min: "2", price: "", unit: "pcs", step: "1", outlet: "Outlet Pusat" };
const numberFormat = (value) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value);

export default function InventoryManager() {
  const [ingredients, setIngredients] = useState(initialIngredients);
  const [outlets, setOutlets] = useState(defaultOutlets);
  const [units, setUnits] = useState(["kg", "gr", "liter", "pcs", "botol"]);
  const [ready, setReady] = useState(false);
  useSync("inventory", ingredients, setIngredients);
  useEffect(() => {
    api("outlets").then(({ data }) => setOutlets(data.map((o) => o.name))).catch(() => {});
    api("units").then(({ data }) => setUnits(data.map((u) => u.symbol))).catch(() => {});
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("partea-pos-inventory-v1", JSON.stringify(ingredients)); }, [ingredients, ready]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filter, setFilter] = useState("Semua");
  const [selectedOutlet, setSelectedOutlet] = useState("Semua Outlet");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");

  const filteredIngredients = useMemo(() => ingredients.filter((item) => {
    const low = item.stock < item.min;
    const matchesFilter = filter === "Semua" || (filter === "Menipis" && low) || (filter === "Aman" && !low);
    return matchesFilter && (selectedOutlet === "Semua Outlet" || (item.outlet || "Outlet Pusat") === selectedOutlet) && item.name.toLowerCase().includes(query.toLowerCase());
  }), [ingredients, filter, query, selectedOutlet]);
  const lowStockCount = ingredients.filter((item) => item.stock < item.min).length;
  const allVisibleSelected = filteredIngredients.length > 0 && filteredIngredients.every((item) => selectedIds.includes(item.id));
  const selectedItems = ingredients.filter((item) => selectedIds.includes(item.id));

  function toggleOne(id) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }
  function toggleVisible() {
    const visibleIds = filteredIngredients.map((item) => item.id);
    setSelectedIds((current) => allVisibleSelected ? current.filter((id) => !visibleIds.includes(id)) : [...new Set([...current, ...visibleIds])]);
  }
  function openAdd() { setEditingId(null); setForm(emptyForm); setModal("add"); }
  function openEdit() {
    if (selectedItems.length !== 1) return;
    const item = selectedItems[0];
    setEditingId(item.id);
    setForm({ name: item.name, category: item.category, stock: String(item.stock), min: String(item.min), price: String(item.price ?? ""), unit: item.unit, step: String(item.step), outlet: item.outlet || "Outlet Pusat" });
    setModal("edit");
  }
  function saveIngredient(event) {
    event.preventDefault();
    const payload = {
      name: form.name.trim(), category: form.category.trim() || "Tambahan",
      stock: Math.max(0, Number(form.stock) || 0), min: Math.max(0, Number(form.min) || 0),
      price: Math.max(0, Number(form.price) || 0),
      unit: form.unit.trim() || "pcs", step: Math.max(0.1, Number(form.step) || 1), outlet: form.outlet,
    };
    if (!payload.name) return;
    if (modal === "edit") {
      setIngredients((items) => items.map((item) => item.id === editingId ? { ...item, ...payload } : item));
      setNotice("Data bahan baku berhasil diperbarui.");
    } else {
      setIngredients((items) => [{ id: Date.now(), ...payload }, ...items]);
      setNotice("Bahan baku baru berhasil ditambahkan.");
    }
    setModal(null); setSelectedIds([]);
  }
  function deleteSelected() {
    if (!selectedIds.length) return;
    const count = selectedIds.length;
    setIngredients((items) => items.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]); setModal(null); setNotice(`${count} bahan baku berhasil dihapus.`);
  }
  function restock(item) {
    setIngredients((items) => items.map((row) => row.id === item.id ? { ...row, stock: Math.round((row.stock + row.step) * 100) / 100 } : row));
    setNotice(`${item.name} berhasil direstok +${numberFormat(item.step)} ${item.unit}.`);
  }

  return (
    <main className="inventory-page">
      <header className="inventory-header"><div><p className="inventory-eyebrow">PARTEA POS · INVENTORI</p><h1>Manajemen Bahan Baku</h1><p className="inventory-subtitle">Pantau persediaan, kelola stok, dan lakukan restok sebelum operasional dimulai.</p></div><div className="inventory-header-status"><span className="material-symbols-outlined">warning</span><span><strong>{lowStockCount}</strong> stok menipis</span></div></header>
      <section className="inventory-summary" aria-label="Ringkasan stok"><article><span>Total Bahan</span><strong>{ingredients.length}</strong><small>Jenis bahan terdaftar</small></article><article><span>Stok Aman</span><strong>{ingredients.length - lowStockCount}</strong><small>Di atas batas minimum</small></article><article className={lowStockCount ? "inventory-summary-warning" : ""}><span>Perlu Restok</span><strong>{lowStockCount}</strong><small>Stok di bawah batas minimum</small></article></section>
      <section className="inventory-section">
        <div className="inventory-toolbar"><div><h2>Daftar Persediaan</h2><p>Pilih bahan untuk menampilkan aksi cepat di bagian bawah.</p></div><div className="inventory-toolbar-actions"><label className="inventory-search"><span className="material-symbols-outlined">search</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari bahan baku..." aria-label="Cari bahan baku" />{query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian"><span className="material-symbols-outlined">close</span></button>}</label><button type="button" className="inventory-primary-button" onClick={openAdd}><span className="material-symbols-outlined">add</span>Tambah Bahan</button></div></div>
        <div className="inventory-outlet-filter"><label>Outlet stok<select value={selectedOutlet} onChange={e=>setSelectedOutlet(e.target.value)}><option>Semua Outlet</option>{outlets.map(o=><option key={o}>{o}</option>)}</select></label></div><div className="inventory-filters" role="group" aria-label="Filter status stok">{["Semua", "Aman", "Menipis"].map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={filter === value ? "active" : ""}>{value === "Semua" ? "Semua Stok" : value === "Aman" ? "Stok Aman" : "Menipis"}</button>)}</div>
        <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th className="inventory-check-cell"><input type="checkbox" checked={allVisibleSelected} onChange={toggleVisible} aria-label="Pilih semua bahan yang terlihat" /></th><th>Nama Bahan</th><th>Outlet</th><th>Kategori</th><th>Sisa Stok</th><th>Batas Minimum</th><th>Status</th><th>Harga / Satuan</th><th className="inventory-action-heading">Aksi Cepat</th></tr></thead><tbody>
          {filteredIngredients.map((item) => { const low = item.stock < item.min; const checked = selectedIds.includes(item.id); return <tr key={item.id} className={checked ? "selected-row" : ""}><td className="inventory-check-cell"><input type="checkbox" checked={checked} onChange={() => toggleOne(item.id)} aria-label={`Pilih ${item.name}`} /></td><td><strong className="inventory-item-name">{item.name}</strong></td><td><span className="inventory-category">{item.outlet || "Outlet Pusat"}</span></td><td><span className="inventory-category">{item.category}</span></td><td><strong className={`inventory-stock ${low ? "low" : ""}`}>{numberFormat(item.stock)} <small>{item.unit}</small></strong></td><td className="inventory-muted">{numberFormat(item.min)} {item.unit}</td><td><span className={`inventory-status ${low ? "low" : "safe"}`}><i />{low ? "Menipis" : "Aman"}</span></td><td className="inventory-muted">Rp {numberFormat(item.price || 0)} / {item.unit}</td><td className="inventory-action-cell"><button type="button" className="inventory-restock-button" onClick={() => restock(item)}><span className="material-symbols-outlined">add</span>Restok +{numberFormat(item.step)}</button></td></tr>; })}
          {!filteredIngredients.length && <tr><td colSpan="9" className="inventory-empty"><span className="material-symbols-outlined">inventory_2</span><strong>Bahan tidak ditemukan</strong><span>Coba ubah kata kunci atau filter stok.</span></td></tr>}
        </tbody></table></div>
        <div className="inventory-table-footer"><span>Menampilkan {filteredIngredients.length} dari {ingredients.length} bahan</span><span><i className="inventory-dot" /> Tersimpan di database</span></div>
      </section>
      {notice && <div className="inventory-toast" role="status"><span className="material-symbols-outlined">check_circle</span>{notice}<button type="button" onClick={() => setNotice("")} aria-label="Tutup notifikasi"><span className="material-symbols-outlined">close</span></button></div>}
      {selectedIds.length > 0 && <div className="inventory-dynamic-island" role="region" aria-label="Aksi bahan terpilih"><div className="inventory-selection-count"><span className="material-symbols-outlined">check_circle</span><strong>{selectedIds.length}</strong><span>bahan dipilih</span></div><span className="inventory-island-divider" /><button type="button" className="inventory-island-edit" onClick={openEdit} disabled={selectedIds.length !== 1} title={selectedIds.length !== 1 ? "Pilih tepat satu bahan untuk mengedit" : "Edit bahan terpilih"}><span className="material-symbols-outlined">edit</span><span>Edit</span></button><button type="button" className="inventory-island-delete" onClick={() => setModal("delete")}><span className="material-symbols-outlined">delete</span><span>Hapus</span></button><button type="button" className="inventory-island-close" onClick={() => setSelectedIds([])} aria-label="Batal pilih"><span className="material-symbols-outlined">close</span></button></div>}
      {(modal === "add" || modal === "edit") && <div className="inventory-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><form className="inventory-modal" onSubmit={saveIngredient}><div className="inventory-modal-heading"><div><span className="inventory-modal-icon material-symbols-outlined">{modal === "add" ? "add_box" : "edit_note"}</span><div><h3>{modal === "add" ? "Tambah Bahan Baku" : "Edit Bahan Baku"}</h3><p>Lengkapi informasi persediaan bahan.</p></div></div><button type="button" onClick={() => setModal(null)} aria-label="Tutup"><span className="material-symbols-outlined">close</span></button></div>
        <label className="inventory-field"><span>Nama Bahan</span><input required autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Contoh: Sirup Karamel" /></label><div className="inventory-form-grid"><label className="inventory-field"><span>Outlet</span><select value={form.outlet} onChange={(event) => setForm({ ...form, outlet: event.target.value })}>{outlets.map(o=><option key={o}>{o}</option>)}</select></label><label className="inventory-field"><span>Kategori</span><input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Contoh: Dairy" /></label><label className="inventory-field"><span>Satuan</span><select required value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}>{units.map(u=><option key={u}>{u}</option>)}</select></label><label className="inventory-field"><span>{modal === "add" ? "Stok Awal" : "Sisa Stok"}</span><input required type="number" min="0" step="0.1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} placeholder="0" /></label><label className="inventory-field"><span>Batas Minimum</span><input required type="number" min="0" step="0.1" value={form.min} onChange={(event) => setForm({ ...form, min: event.target.value })} placeholder="0" /></label></div><label className="inventory-field"><span>Harga per {form.unit} (Rp)</span><input required type="number" min="0" step="any" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="Contoh: 150000" /></label><label className="inventory-field"><span>Jumlah Restok Cepat</span><input required type="number" min="0.1" step="0.1" value={form.step} onChange={(event) => setForm({ ...form, step: event.target.value })} /></label><div className="inventory-modal-actions"><button type="button" className="inventory-cancel-button" onClick={() => setModal(null)}>Batal</button><button type="submit" className="inventory-primary-button"><span className="material-symbols-outlined">save</span>Simpan {modal === "add" ? "Bahan" : "Perubahan"}</button></div></form></div>}
      {modal === "delete" && <div className="inventory-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><div className="inventory-confirm-modal"><span className="inventory-delete-icon material-symbols-outlined">delete</span><h3>Hapus bahan terpilih?</h3><p>{selectedIds.length} bahan baku akan dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.</p><div className="inventory-modal-actions"><button type="button" className="inventory-cancel-button" onClick={() => setModal(null)}>Batal</button><button type="button" className="inventory-confirm-delete" onClick={deleteSelected}>Ya, Hapus</button></div></div></div>}
    </main>
  );
}