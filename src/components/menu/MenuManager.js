"use client";
import { useEffect, useMemo, useState } from "react";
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
};
export default function MenuManager() {
  const [outlets, setOutlets] = useState(defaultOutlets),
    [categories, setCategories] = useState(cats.slice(1)),
    [menus, setMenus] = useState(seed),
    [category, setCategory] = useState("Semua"),
    [selectedOutlet, setSelectedOutlet] = useState("Semua Outlet"),
    [query, setQuery] = useState(""),
    [selected, setSelected] = useState([]),
    [modal, setModal] = useState(null),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(blank),
    [notice, setNotice] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("partea-master-outlets-v1") || "[]",
      );
      if (saved.length) setOutlets(saved.map((o) => o.name));
      const savedCats = JSON.parse(
        localStorage.getItem("partea-master-categories-v1") || "[]",
      );
      if (savedCats.length) setCategories(savedCats.map((c) => c.name));
      const storedMenus = JSON.parse(
        localStorage.getItem("partea-pos-products-v1") || "null",
      );
      if (storedMenus) setMenus(storedMenus);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem("partea-pos-products-v1", JSON.stringify(menus));
      } catch {}
    }
  }, [menus, ready]);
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
    setForm(blank);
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
      img: m.img,
      outlets: m.outlets || ["Outlet Pusat"],
    });
    setModal("form");
  }
  function save(e) {
    e.preventDefault();
    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      cost: Number(form.cost),
      img: form.img,
      outlets: form.outlets || [],
    };
    if (!data.name) return;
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
      <section className="menu-grid">
        {filtered.map((m) => (
          <article
            key={m.id}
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
              <img src={m.img} alt={m.name} />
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
          </article>
        ))}
        {!filtered.length && (
          <div className="menu-empty">
            <span className="material-symbols-outlined">restaurant_menu</span>
            <strong>Menu tidak ditemukan</strong>
            <p>Coba ubah kata kunci atau kategori.</p>
          </div>
        )}
      </section>
      <footer className="menu-footer">
        <span>
          Menampilkan {filtered.length} dari {menus.length} menu
        </span>
        <span>Data contoh · belum terhubung database</span>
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
          <form className="menu-modal" onSubmit={save}>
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
                Foto Produk
                <select
                  value={form.img}
                  onChange={(e) => setForm({ ...form, img: e.target.value })}
                >
                  {seed.map((m) => (
                    <option key={m.id} value={m.img}>
                      {m.name}
                    </option>
                  ))}
                </select>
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
                  step="500"
                  value={form.cost}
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
