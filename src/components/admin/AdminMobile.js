"use client";
import { useMemo, useState } from "react";

const initialIngredients = [
  { id: 1, name: "Biji Kopi Arabika Gayo", category: "Kopi", stock: 4.5, min: 2, unit: "kg", step: 1 },
  { id: 2, name: "Susu UHT Full Cream", category: "Dairy", stock: 6, min: 10, unit: "liter", step: 2 },
  { id: 3, name: "Gula Aren Cair", category: "Pemanis", stock: 1.2, min: 2, unit: "liter", step: 1 },
  { id: 4, name: "Bubuk Matcha Uji", category: "Non-Kopi", stock: 850, min: 300, unit: "gr", step: 200 },
  { id: 5, name: "Mentega Tawar (Croissant)", category: "Pastry", stock: 3.2, min: 1.5, unit: "kg", step: 1 },
  { id: 6, name: "Sirup Lychee", category: "Non-Kopi", stock: 4, min: 2, unit: "botol", step: 1 },
];
const initialMenus = [
  { id: 1, name: "Es Kopi Susu Sore", price: 26000, active: true, img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&q=80" },
  { id: 2, name: "Matcha Latte Dingin", price: 32000, active: true, img: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=300&q=80" },
  { id: 3, name: "Butter Croissant", price: 24000, active: true, img: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300&q=80" },
  { id: 4, name: "Cappuccino Panas", price: 28000, active: true, img: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=300&q=80" },
  { id: 5, name: "Cromboloni Cokelat", price: 34000, active: true, img: "https://images.unsplash.com/photo-1608198093002-ad4e005484df?w=300&q=80" },
  { id: 6, name: "Rice Bowl Ayam Teriyaki", price: 42000, active: true, img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80" },
  { id: 7, name: "Americano Dingin", price: 22000, active: true, img: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=300&q=80" },
  { id: 8, name: "Lychee Tea Segar", price: 25000, active: false, img: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=300&q=80" },
];
const rupiah = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default function AdminMobile() {
  const [tab, setTab] = useState("bahan");
  const [ingredients, setIngredients] = useState(initialIngredients);
  const [menus, setMenus] = useState(initialMenus);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [stock, setStock] = useState("");
  const [notice, setNotice] = useState("");
  const lowCount = ingredients.filter(x => x.stock < x.min).length;
  const visibleIngredients = useMemo(() => ingredients.filter(x => x.name.toLowerCase().includes(query.toLowerCase())), [ingredients, query]);
  const visibleMenus = useMemo(() => menus.filter(x => x.name.toLowerCase().includes(query.toLowerCase())), [menus, query]);
  const toggle = id => setSelected(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  const clear = () => setSelected([]);
  function editSelected() {
    if (selected.length !== 1) return;
    const item = ingredients.find(x => x.id === selected[0]);
    if (!item) return;
    setEditing(item.id); setName(item.name); setStock(String(item.stock));
  }
  function saveEdit(e) {
    e.preventDefault();
    setIngredients(v => v.map(x => x.id === editing ? { ...x, name: name.trim(), stock: Math.max(0, Number(stock) || 0) } : x));
    setEditing(null); clear(); setNotice("Bahan berhasil diperbarui.");
  }
  function deleteSelected() {
    setIngredients(v => v.filter(x => !selected.includes(x.id)));
    setNotice(`${selected.length} bahan berhasil dihapus.`); clear();
  }
  return <div className="admin-mobile-only">
    <header className="admin-mobile-header">
      <div className="admin-mobile-brand"><span className="material-symbols-outlined">inventory_2</span><div><h1>Kopi Sore Admin</h1><p>Pemilik: Budi</p></div><span className="admin-low-pill">{lowCount} Menipis</span></div>
      <nav className="admin-mobile-tabs" aria-label="Navigasi admin">
        {[ ["bahan","Bahan"],["menu","Menu"],["laporan","Laporan"] ].map(([key,label]) => <button key={key} onClick={() => { setTab(key); setQuery(""); clear(); }} className={tab===key?"active":""}>{label}</button>)}
      </nav>
      {tab !== "laporan" && <label className="admin-mobile-search"><span className="material-symbols-outlined">search</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={tab === "bahan" ? "Cari bahan baku..." : "Cari menu..."}/></label>}
    </header>
    <main className="admin-mobile-content">
      {tab === "bahan" && <section className="admin-mobile-list">
        {visibleIngredients.map(item => { const low=item.stock<item.min, checked=selected.includes(item.id); return <article key={item.id} className={`admin-ingredient-card ${checked?"selected":""}`}>
          <input type="checkbox" checked={checked} onChange={()=>toggle(item.id)} aria-label={`Pilih ${item.name}`}/>
          <div className="admin-ingredient-info"><span className={`admin-stock-status ${low?"low":"safe"}`}>{low?"Menipis":"Aman"}</span><h3>{item.name}</h3><p>{item.stock} {item.unit} <span>· {item.category}</span></p></div>
          <button className="admin-restock" onClick={()=>setIngredients(v=>v.map(x=>x.id===item.id?{...x,stock:Math.round((x.stock+x.step)*10)/10}:x))}>+{item.step}</button>
        </article>; })}
        {!visibleIngredients.length && <p className="admin-empty">Bahan baku tidak ditemukan.</p>}
      </section>}
      {tab === "menu" && <section className="admin-mobile-list">
        {visibleMenus.map(item=><article key={item.id} className="admin-menu-row"><img src={item.img} alt={item.name}/><div className="admin-menu-row-info"><h3>{item.name}</h3><p>{rupiah(item.price)}</p></div><button onClick={()=>setMenus(v=>v.map(x=>x.id===item.id?{...x,active:!x.active}:x))} className={item.active?"is-active":"is-inactive"}>{item.active?"Aktif":"Habis"}</button></article>)}
        {!visibleMenus.length && <p className="admin-empty">Menu tidak ditemukan.</p>}
      </section>}
      {tab === "laporan" && <section className="admin-report-list"><article><span>Omzet Hari Ini</span><strong>{rupiah(3480000)}</strong><small>42 transaksi · +14% dibanding kemarin</small></article><article><h3>Penjualan per Kategori</h3>{[["Kopi",1620000],["Roti & Pastry",890000],["Non-Kopi",590000],["Makanan",380000]].map(([label,value])=><div className="admin-report-line" key={label}><span>{label}</span><b>{rupiah(value)}</b></div>)}</article></section>}
    </main>
    {tab === "bahan" && selected.length>0 && <div className="admin-mobile-bulk"><strong>{selected.length} dipilih</strong><button onClick={editSelected} disabled={selected.length!==1}><span className="material-symbols-outlined">edit</span>Edit</button><button className="delete" onClick={deleteSelected}><span className="material-symbols-outlined">delete</span>Hapus</button><button className="close" onClick={clear} aria-label="Batal pilih"><span className="material-symbols-outlined">close</span></button></div>}
    {editing!==null && <div className="admin-mobile-modal"><form onSubmit={saveEdit}><div className="admin-mobile-modal-head"><h2>Edit Bahan</h2><button type="button" onClick={()=>setEditing(null)} aria-label="Tutup">×</button></div><label>Nama Bahan<input required value={name} onChange={e=>setName(e.target.value)}/></label><label>Sisa Stok<input required type="number" min="0" step="0.1" value={stock} onChange={e=>setStock(e.target.value)}/></label><button className="save" type="submit">Simpan</button></form></div>}
    {notice && <div className="admin-mobile-notice" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
  </div>;
}
