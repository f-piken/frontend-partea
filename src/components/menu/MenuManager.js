"use client";
import { useEffect, useMemo, useState } from "react";
import { api, useSync } from "../../lib/useSync";
import { apiFetch } from "../../lib/api";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import SortableCard from "./SortableCard";
const seed = [
  {
    id: 1,
    name: "Es Kopi Susu Sore",
    category: "Kopi",
    price: 26000,
    cost: 9500,
    active: true,
    img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=85",
  },
  {
    id: 2,
    name: "Matcha Latte Dingin",
    category: "Non-Kopi",
    price: 32000,
    cost: 12000,
    active: true,
    img: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=700&q=85",
  },
  {
    id: 3,
    name: "Butter Croissant",
    category: "Roti & Pastry",
    price: 24000,
    cost: 10000,
    active: true,
    img: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700&q=85",
  },
  {
    id: 4,
    name: "Cappuccino Panas",
    category: "Kopi",
    price: 28000,
    cost: 9000,
    active: true,
    img: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=700&q=85",
  },
  {
    id: 5,
    name: "Cromboloni Cokelat",
    category: "Roti & Pastry",
    price: 34000,
    cost: 14500,
    active: true,
    img: "https://images.unsplash.com/photo-1608198093002-ad4e005484df?w=700&q=85",
  },
  {
    id: 6,
    name: "Rice Bowl Ayam Teriyaki",
    category: "Makanan",
    price: 42000,
    cost: 18000,
    active: true,
    img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&q=85",
  },
  {
    id: 7,
    name: "Americano Dingin",
    category: "Kopi",
    price: 22000,
    cost: 6500,
    active: true,
    img: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700&q=85",
  },
  {
    id: 8,
    name: "Lychee Tea Segar",
    category: "Non-Kopi",
    price: 25000,
    cost: 8000,
    active: false,
    img: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700&q=85",
  },
];
const cats = ["Semua", "Kopi", "Non-Kopi", "Roti & Pastry", "Makanan"];
const defaultOutlets = ["Outlet Pusat", "Outlet Surabaya"];
const rp = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
const blank = {
  name: "",
  category: "Kopi",
  price: "28000",
  cost: "10000",
  img: seed[0].img,
  outlets: ["Outlet Pusat"],
  recipe: [],
};
export default function MenuManager() {
  const [outlets, setOutlets] = useState(defaultOutlets),
    [categories, setCategories] = useState(cats.slice(1)),
    [menus, setMenus] = useState([]),
    [category, setCategory] = useState("Semua"),
    [selectedOutlet, setSelectedOutlet] = useState("Semua Outlet"),
    [query, setQuery] = useState(""),
    [selected, setSelected] = useState([]),
    [modal, setModal] = useState(null),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(blank),
    [notice, setNotice] = useState(""),
    [ready, setReady] = useState(false);
  const [stock, setStock] = useState([]);
  const [units, setUnits] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  useSync("menus", menus, setMenus);
  useEffect(() => {
    api("outlets").then(({ data }) => setOutlets(data.map((o) => o.name))).catch(() => {});
    api("categories").then(({ data }) => setCategories(data.map((c) => c.name))).catch(() => {});
    api("inventory").then(({ data }) => setStock(data)).catch(() => {});
    api("units").then(({ data }) => setUnits(data)).catch(() => {});
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem("partea-pos-products-v1", JSON.stringify(menus));
      } catch {}
    }
  }, [menus, ready]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    const from = menus.findIndex((m) => m.id === active.id);
    const to = menus.findIndex((m) => m.id === over.id);
    const next = arrayMove(menus, from, to);
    setMenus(next);
    api("menu-order", "PUT", { ids: next.map((m) => m.id) })
      .catch((e) => setNotice(`Urutan belum tersimpan: ${e.message}`));
  }
  const filtered = useMemo(
    () =>
      menus.filter(
        (m) =>
          (category === "Semua" || m.category === category) &&
          (selectedOutlet === "Semua Outlet" ||
            (m.outlets || ["Outlet Pusat"]).includes(selectedOutlet)) &&
          m.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [menus, category, query, selectedOutlet],
  );
  const chosen = menus.filter((m) => selected.includes(m.id)),
    all = filtered.length > 0 && filtered.every((m) => selected.includes(m.id));
  const toggle = (id) =>
    setSelected((v) =>
      v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
    );
  function openAdd() {
    setEditing(null);
    setForm({ ...blank, category: categories[0] || "", outlets: outlets.slice(0, 1) });
    setModal("form");
  }
  function openEdit() {
    if (chosen.length !== 1) return;
    const m = chosen[0];
    setEditing(m.id);
    setForm({
      name: m.name,
      category: m.category,
      price: String(m.price),
      cost: String(m.cost),
      recipe: m.recipe || [],
      img: m.img || seed[0].img,
      outlets: m.outlets || ["Outlet Pusat"],
    });
    setModal("form");
  }
  // Satuan turunan: factor = isi dalam satuan induk (1 gr = 0.001 kg)
  const calc = (row, items = stock, list = units) => {
    const item = items.find((s) => String(s.id) === String(row.inventory_id));
    if (!item) return null;
    const unitOf = (symbol) => list.find((u) => u.symbol === symbol);
    const rootOf = (symbol) => unitOf(symbol)?.base_unit_id ?? unitOf(symbol)?.id ?? symbol;
    if (row.unit !== item.unit && rootOf(row.unit) !== rootOf(item.unit)) return null;
    const factorOf = (symbol) => Number(unitOf(symbol)?.factor) || 1;
    return (Number(row.qty) || 0) * (factorOf(row.unit) / factorOf(item.unit)) * (Number(item.price) || 0);
  };
  const rootOf = (symbol) => {
    const u = units.find((x) => x.symbol === symbol);
    return u?.base_unit_id ?? u?.id ?? symbol;
  };
  const stockOf = (row) => stock.find((s) => String(s.id) === String(row.inventory_id));
  const lineCost = (row) => calc(row) ?? 0;
  const recipe = form.recipe || [];
  const recipeCost = Math.round(recipe.reduce((sum, row) => sum + lineCost(row), 0));
  const setRecipe = (rows) => setForm((v) => ({ ...v, recipe: rows }));
  const setLine = (i, patch) => setRecipe(recipe.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  async function refreshCost() {
    setRefreshing(true);
    try {
      const [inv, unit] = await Promise.all([api("inventory"), api("units")]);
      setStock(inv.data);
      setUnits(unit.data);
      let changed = 0;
      let skipped = 0;
      const costs = new Map();
      menus.forEach((m) => {
        if (!m.recipe?.length) return;
        const lines = m.recipe.map((r) => calc(r, inv.data, unit.data));
        if (lines.includes(null)) return skipped++;
        const cost = Math.round(lines.reduce((a, b) => a + b, 0));
        if (cost !== Number(m.cost)) {
          costs.set(m.id, cost);
          changed++;
        }
      });
      if (changed) setMenus((v) => v.map((m) => (costs.has(m.id) ? { ...m, cost: costs.get(m.id) } : m)));
      setNotice(
        (changed ? `Modal ${changed} menu diperbarui.` : "Tidak ada perubahan modal.") +
          (skipped ? ` ${skipped} menu dilewati, periksa bahan atau satuannya.` : ""),
      );
    } catch (e) {
      setNotice(`Gagal memperbarui: ${e.message}`);
    } finally {
      setRefreshing(false);
    }
  }
  async function uploadMenuImage(file) {
    if (!file) return;
    setUploadingImage(true);
    try {
      const body = new FormData(); body.append("image", file);
      const result = await apiFetch("/sync/menu-image", { method: "POST", body });
      setForm((old) => ({ ...old, img: result.path }));
      setNotice("Foto produk berhasil diunggah ke penyimpanan publik.");
    } catch (error) {
      setNotice(`Gagal mengunggah foto: ${error.message}`);
    } finally { setUploadingImage(false); }
  }
  function save(e) {
    e.preventDefault();
    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      cost: recipe.length ? recipeCost : Number(form.cost),
      recipe: recipe.map((r) => ({ inventory_id: Number(r.inventory_id), qty: Number(r.qty), unit: r.unit })),
      img: form.img,
      outlets: form.outlets || [],
    };
    if (!data.name) return;
    if (recipe.some((r) => !stockOf(r) || !(Number(r.qty) > 0)))
      return setNotice("Lengkapi bahan dan jumlahnya, atau hapus baris bahan.");
    if (!data.outlets.length) return setNotice("Pilih minimal satu outlet.");
    if (editing)
      setMenus((v) => v.map((m) => (m.id === editing ? { ...m, ...data } : m)));
    else setMenus((v) => [{ id: Date.now(), ...data, active: true }, ...v]);
    setSelected([]);
    setModal(null);
    setNotice(
      editing ? "Menu berhasil diperbarui." : "Menu baru berhasil ditambahkan.",
    );
  }
  function remove() {
    const n = selected.length;
    setMenus((v) => v.filter((m) => !selected.includes(m.id)));
    setSelected([]);
    setModal(null);
    setNotice(`${n} menu berhasil dihapus.`);
  }
  return (
    <main className="menu-page">
      <header className="menu-page-header">
        <div className="menu-heading-copy">
          <p className="menu-eyebrow">PARTEA POS · KATALOG</p>
          <div className="menu-mobile-heading">
            <span className="material-symbols-outlined">restaurant_menu</span>
            <div>
              <h1>Daftar Menu</h1>
              <p>Kopi Sore · {menus.length} menu</p>
            </div>
          </div>
          <div className="menu-desktop-heading">
            <h1>Daftar Menu</h1>
            <p className="menu-subtitle">
              Tambah menu baru, atur harga jual, HPP, dan status ketersediaan di
              kasir.
            </p>
          </div>
        </div>
        <div className="menu-header-actions">
          <label className="menu-search">
            <span className="material-symbols-outlined">search</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu..."
            />
          </label>
          <button type="button" className="menu-cancel" onClick={refreshCost} disabled={refreshing} title="Hitung ulang modal dari harga inventaris terbaru">
            <span className="material-symbols-outlined">refresh</span>
            {refreshing ? "Memuat..." : "Refresh Modal"}
          </button>
          <button className="menu-primary" onClick={openAdd}>
            <span className="material-symbols-outlined">add</span>
            <span className="menu-add-label">Tambah</span>
            <span className="menu-add-desktop-label">Menu</span>
          </button>
        </div>
      </header>
      <section className="menu-toolbar">
        <div className="menu-categories">
          {["Semua", ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={category === c ? "active" : ""}
            >
              {c === "Semua" ? "Semua Menu" : c}
            </button>
          ))}
        </div>
        <label className="menu-outlet-filter">
          Outlet{" "}
          <select
            value={selectedOutlet}
            onChange={(e) => setSelectedOutlet(e.target.value)}
          >
            <option>Semua Outlet</option>
            {outlets.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="menu-select-all">
          <input
            type="checkbox"
            checked={all}
            onChange={() => {
              const ids = filtered.map((m) => m.id);
              setSelected((v) =>
                all
                  ? v.filter((id) => !ids.includes(id))
                  : [...new Set([...v, ...ids])],
              );
            }}
          />
          <span>Pilih semua</span>
          <small>{filtered.length} menu terdaftar</small>
        </label>
      </section>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={filtered.map((m) => m.id)} strategy={rectSortingStrategy}>
      <section className="menu-grid">
        {filtered.map((m) => (
          <SortableCard
            key={m.id}
            id={m.id}
            name={m.name}
            className={`menu-card ${selected.includes(m.id) ? "selected" : ""}`}
          >
            <label className="menu-card-check">
              <input
                type="checkbox"
                checked={selected.includes(m.id)}
                onChange={() => toggle(m.id)}
                aria-label={`Pilih ${m.name}`}
              />
            </label>
            <div className="menu-card-image">
              <img src={m.img || seed[0].img} alt={m.name} />
              <span
                className={`menu-availability ${m.active ? "available" : "soldout"}`}
              >
                {m.active ? "Tersedia" : "Habis"}
              </span>
            </div>
            <div className="menu-card-content">
              <span className="menu-card-category">{m.category}</span>
              <h2>{m.name}</h2>
              <div className="menu-outlet-tags">
                {(m.outlets || ["Outlet Pusat"]).map((o) => (
                  <span key={o}>{o}</span>
                ))}
              </div>
              <div className="menu-card-bottom">
                <div>
                  <strong>{rp(m.price)}</strong>
                  <small>Margin {rp(m.price - m.cost)}</small>
                </div>
                <button
                  className={
                    m.active ? "menu-toggle-active" : "menu-toggle-inactive"
                  }
                  onClick={() =>
                    setMenus((v) =>
                      v.map((x) =>
                        x.id === m.id ? { ...x, active: !x.active } : x,
                      ),
                    )
                  }
                >
                  {m.active ? "Off" : "On"}
                </button>
              </div>
            </div>
          </SortableCard>
        ))}
        {!filtered.length && (
          <div className="menu-empty">
            <span className="material-symbols-outlined">restaurant_menu</span>
            <strong>Menu tidak ditemukan</strong>
            <p>Coba ubah kata kunci atau kategori.</p>
          </div>
        )}
      </section>
      </SortableContext>
      </DndContext>
      <footer className="menu-footer">
        <span>
          Menampilkan {filtered.length} dari {menus.length} menu
        </span>
        <span>Tersimpan di database</span>
      </footer>
      {selected.length > 0 && (
        <div className="menu-dynamic-island">
          <span className="material-symbols-outlined">check_circle</span>
          <strong>{selected.length} menu dipilih</strong>
          <i />
          <button onClick={openEdit} disabled={selected.length !== 1}>
            <span className="material-symbols-outlined">edit</span>Edit
          </button>
          <button className="danger" onClick={() => setModal("delete")}>
            <span className="material-symbols-outlined">delete</span>Hapus
          </button>
          <button
            className="menu-clear-selection"
            onClick={() => setSelected([])}
            aria-label="Batal pilih"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}
      {notice && (
        <div className="menu-toast" role="status">
          <span className="material-symbols-outlined">check_circle</span>
          {notice}
          <button onClick={() => setNotice("")} aria-label="Tutup">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}
      {modal === "form" && (
        <div
          className="menu-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <form className="menu-modal" onSubmit={save} style={{ maxHeight: "90vh", overflowY: "auto" }}>
            <div className="menu-modal-heading">
              <div>
                <span className="material-symbols-outlined">
                  {editing ? "edit_note" : "add_box"}
                </span>
                <div>
                  <h2>{editing ? "Edit Menu" : "Tambah Menu Baru"}</h2>
                  <p>Lengkapi informasi produk yang akan dijual.</p>
                </div>
              </div>
              <button type="button" onClick={() => setModal(null)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <label className="menu-field">
              Nama Menu
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Caramel Macchiato"
              />
            </label>
            <fieldset className="menu-outlet-field">
              <legend>Outlet yang menjual produk ini</legend>
              {outlets.map((o) => (
                <label key={o}>
                  <input
                    type="checkbox"
                    checked={(form.outlets || []).includes(o)}
                    onChange={(e) =>
                      setForm((v) => ({
                        ...v,
                        outlets: e.target.checked
                          ? [...(v.outlets || []), o]
                          : (v.outlets || []).filter((x) => x !== o),
                      }))
                    }
                  />
                  {o}
                </label>
              ))}
            </fieldset>
            <fieldset className="menu-outlet-field" style={{ display: "block" }}>
              <legend>Bahan per porsi</legend>
              {recipe.map((row, i) => {
                const item = stockOf(row);
                return (
                  <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 12 }}>
                    <select
                      required
                      aria-label="Bahan"
                      style={{ flex: "1 1 100%", padding: 10 }}
                      value={row.inventory_id}
                      onChange={(e) => setLine(i, { inventory_id: e.target.value, unit: stock.find((s) => String(s.id) === e.target.value)?.unit || "" })}
                    >
                      <option value="">Pilih bahan</option>
                      {stock.map((s) => (
                        <option key={s.id} value={s.id}>{s.name} ({s.outlet}) - {rp(s.price || 0)}/{s.unit}</option>
                      ))}
                    </select>
                    <input required type="number" min="0" step="any" aria-label="Jumlah" placeholder="Jumlah" style={{ width: 90, padding: 10 }} value={row.qty} onChange={(e) => setLine(i, { qty: e.target.value })} />
                    <select aria-label="Satuan" style={{ padding: 10 }} value={row.unit} onChange={(e) => setLine(i, { unit: e.target.value })}>
                      {item && [...new Set([item.unit, ...units.filter((u) => rootOf(u.symbol) === rootOf(item.unit)).map((u) => u.symbol)])].map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                    <strong style={{ marginLeft: "auto" }}>{rp(lineCost(row))}</strong>
                    <button type="button" aria-label="Hapus bahan" onClick={() => setRecipe(recipe.filter((_, n) => n !== i))}>
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                );
              })}
              <button type="button" className="menu-cancel" onClick={() => setRecipe([...recipe, { inventory_id: "", qty: "", unit: "" }])}>
                + Tambah bahan
              </button>
            </fieldset>
            <div className="menu-form-grid">
              <label className="menu-field">
                Kategori
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="menu-field">
                Foto Produk (Publik)
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => uploadMenuImage(e.target.files?.[0])} disabled={uploadingImage} />
                <small>{uploadingImage ? "Mengunggah foto..." : "JPG, PNG, atau WEBP. Maksimal 5 MB. Foto disimpan di storage/app/public/products."}</small>
                {form.img && <img src={form.img.startsWith("http") ? form.img : `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api$/, "") || "https://api.partea.shop"}/storage/${form.img.replace(/^\//, "")}`} alt="Pratinjau produk" style={{ width: 84, height: 72, objectFit: "cover", borderRadius: 10 }} />}
              </label>
              <label className="menu-field">
                Harga Jual (Rp)
                <input
                  required
                  type="number"
                  min="1000"
                  step="500"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </label>
              <label className="menu-field">
                Modal / HPP (Rp)
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  readOnly={recipe.length > 0}
                  value={recipe.length ? recipeCost : form.cost}
                  onChange={(e) => setForm({ ...form, cost: e.target.value })}
                />
              </label>
            </div>
            <div className="menu-modal-actions">
              <button
                type="button"
                className="menu-cancel"
                onClick={() => setModal(null)}
              >
                Batal
              </button>
              <button className="menu-primary" type="submit">
                <span className="material-symbols-outlined">save</span>Simpan
                Menu
              </button>
            </div>
          </form>
        </div>
      )}
      {modal === "delete" && (
        <div className="menu-modal-backdrop">
          <div className="menu-confirm">
            <span className="material-symbols-outlined">delete</span>
            <h2>Hapus menu terpilih?</h2>
            <p>
              {selected.length} menu akan dihapus dari daftar. Tindakan ini
              tidak dapat dibatalkan.
            </p>
            <div className="menu-modal-actions">
              <button className="menu-cancel" onClick={() => setModal(null)}>
                Batal
              </button>
              <button className="menu-delete-confirm" onClick={remove}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
