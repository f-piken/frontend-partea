import Link from "next/link";

export const metadata = { title: "Akun | Partea POS" };

const accountGroups = [
  {
    title: "Menu Utama",
    description: "Akses fitur operasional lainnya.",
    items: [
      { label: "Pengeluaran", description: "Catat dan pantau pengeluaran operasional.", href: "/expenses", icon: "payments" },
    ],
  },
  {
    title: "Manajemen",
    description: "Kelola data produk dan persediaan outlet.",
    items: [
      { label: "Produk & Menu", description: "Atur daftar menu, harga, dan ketersediaan.", href: "/menu", icon: "restaurant_menu" },
      { label: "Kategori Produk", description: "Kelompokkan produk berdasarkan kategori.", href: "/categories", icon: "category" },
      { label: "Satuan Berat", description: "Kelola satuan berat dan ukuran bahan.", href: "/units", icon: "scale" },
      { label: "Inventaris & Stok", description: "Pantau bahan baku dan persediaan.", href: "/inventory", icon: "inventory_2" },
    ],
  },
  {
    title: "Analisis",
    description: "Lihat performa dan aktivitas usaha.",
    items: [
      { label: "Laporan", description: "Ringkasan penjualan dan performa usaha.", href: "/reports", icon: "bar_chart" },
    ],
  },
  {
    title: "Pengaturan",
    description: "Kelola akses pengguna dan konfigurasi aplikasi.",
    items: [
      { label: "Log", description: "Riwayat aktivitas dan perubahan di aplikasi.", href: "/logs", icon: "history" },
      { label: "Outlet", description: "Informasi dan pengelolaan outlet.", href: "/outlets", icon: "store" },
      { label: "Pengguna & Hak Akses", description: "Kelola pengguna, peran, dan izin akses.", href: "/users", icon: "manage_accounts" },
      { label: "Pengaturan", description: "Preferensi dan konfigurasi Partea POS.", href: "/settings", icon: "settings" },
    ],
  },
];

export default function AccountPage() {
  return (
    <main className="account-hub-page">
      <div className="account-hub-container">
        <header className="account-hub-heading">
          <div>
            <p className="account-hub-eyebrow">PUSAT AKUN</p>
            <h1>Akun</h1>
            <p className="account-hub-intro">Profil pengguna dan akses ke seluruh fitur Partea POS.</p>
          </div>
          <span className="account-hub-heading-icon material-symbols-outlined">account_circle</span>
        </header>

        <section className="account-profile-card" aria-label="Profil pengguna yang sedang login">
          <div className="account-profile-avatar">R</div>
          <div className="account-profile-info">
            <span className="account-profile-label">Sedang login sebagai</span>
            <h2>Rina</h2>
            <p>Kasir <span>•</span> Shift Pagi</p>
          </div>
          <span className="account-profile-status"><i /> Aktif</span>
        </section>

        <div className="account-hub-section-title">
          <div><h2>Akses Menu</h2><p>Menu berikut tidak ditampilkan pada navigasi bawah mobile.</p></div>
          <span>10 MENU</span>
        </div>

        <div className="account-hub-groups">
          {accountGroups.map((group) => (
            <section className="account-hub-group" key={group.title}>
              <div className="account-hub-group-heading">
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
              <div className="account-hub-menu-grid">
                {group.items.map((item) => (
                  <Link href={item.href} className="account-hub-menu-item" key={item.href}>
                    <span className="account-hub-menu-icon material-symbols-outlined">{item.icon}</span>
                    <span className="account-hub-menu-copy"><strong>{item.label}</strong><small>{item.description}</small></span>
                    <span className="account-hub-menu-arrow material-symbols-outlined">chevron_right</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
