"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  {
    title: "Menu Utama",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
      { label: "Kasir", href: "/transaction", icon: "point_of_sale" },
      { label: "Transaksi", href: "/transactions", icon: "receipt_long" },
      { label: "Pengeluaran", href: "/expenses", icon: "payments" },
    ],
  },
  {
    title: "Manajemen",
    items: [
      { label: "Produk & Menu", href: "/menu", icon: "restaurant_menu" },
      { label: "Kategori Produk", href: "/categories", icon: "category" },
      { label: "Satuan Berat", href: "/units", icon: "scale" },
      { label: "Inventaris & Stok", href: "/inventory", icon: "inventory_2" },
    ],
  },
  { title: "Analisis", items: [{ label: "Laporan", href: "/reports", icon: "bar_chart" }] },
  {
    title: "Pengaturan",
    items: [
      { label: "Log", href: "/logs", icon: "history" },
      { label: "Outlet", href: "/outlets", icon: "store" },
      { label: "Pengguna & Hak Akses", href: "/users", icon: "manage_accounts" },
      { label: "Pengaturan", href: "/settings", icon: "settings" },
    ],
  },
];

const mobileItems = [
  { label: "Home", href: "/dashboard", icon: "home" },
  { label: "Kasir", href: "/transaction", icon: "point_of_sale" },
  { label: "Transaksi", href: "/transactions", icon: "receipt_long" },
  { label: "Akun", href: "/account", icon: "account_circle" },
];

function SidebarLink({ item, pathname, mobile = false }) {
  const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
  return (
    <Link
      href={item.href}
      className={`${mobile ? "app-mobile-link" : "app-sidebar-link"}${active ? " active" : ""}`}
      aria-current={active ? "page" : undefined}
    >
      <span className="material-symbols-outlined">{item.icon}</span>
      <span>{item.label}</span>
    </Link>
  );
}

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="app-sidebar">
        <Link href="/dashboard" className="app-sidebar-brand">
          <span className="material-symbols-outlined">coffee</span>
          <span><strong>Partea</strong><small>POINT OF SALE</small></span>
        </Link>
        <nav className="app-sidebar-nav" aria-label="Navigasi utama">
          {groups.map((group) => (
            <section className="app-sidebar-group" key={group.title}>
              <h2 className="app-sidebar-caption">{group.title}</h2>
              <div className="app-sidebar-group-links">
                {group.items.map((item) => <SidebarLink key={item.href} item={item} pathname={pathname} />)}
              </div>
            </section>
          ))}
        </nav>
        <Link href="/account" className="app-sidebar-footer">
          <span className="app-sidebar-avatar">R</span>
          <span><strong>Rina</strong><small>Kasir · Shift Pagi</small></span>
          <span className="material-symbols-outlined app-sidebar-user-arrow">account_circle</span>
        </Link>
      </aside>

      <nav className="app-mobile-nav" aria-label="Navigasi mobile">
        {mobileItems.map((item) => <SidebarLink key={item.href} item={item} pathname={pathname} mobile />)}
      </nav>
    </>
  );
}
