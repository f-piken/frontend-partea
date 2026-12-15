"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { currentUser } from "../../lib/useSync";
import { canOpen } from "../../lib/permissions";
import ProfileMenu from "./ProfileMenu";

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
      { label: "Role & Hak Akses", href: "/roles", icon: "admin_panel_settings" },
      { label: "Pengaturan", href: "/settings", icon: "settings" },
    ],
  },
];

const mobileItems = [
  { label: "Home", href: "/dashboard", icon: "home" },
  { label: "Kasir", href: "/transaction", icon: "point_of_sale" },
  { label: "Transaksi", href: "/transactions", icon: "receipt_long" },
  { label: "Pengeluaran", href: "/expenses", icon: "payments" },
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
  const [user, setUser] = useState(null);
  useEffect(() => setUser(currentUser()), [pathname]);
  const allowed = (items) => items.filter((item) => canOpen(user, item.href));

  return (
    <>
      <aside className="app-sidebar">
        <Link href="/dashboard" className="app-sidebar-brand">
          <span className="material-symbols-outlined">coffee</span>
          <span><strong>Partea</strong><small>POINT OF SALE</small></span>
        </Link>
        <nav className="app-sidebar-nav" aria-label="Navigasi utama">
          {groups.filter((group) => allowed(group.items).length).map((group) => (
            <section className="app-sidebar-group" key={group.title}>
              <h2 className="app-sidebar-caption">{group.title}</h2>
              <div className="app-sidebar-group-links">
                {allowed(group.items).map((item) => <SidebarLink key={item.href} item={item} pathname={pathname} />)}
              </div>
            </section>
          ))}
        </nav>
        <ProfileMenu />
      </aside>

      <nav className="app-mobile-nav" aria-label="Navigasi mobile">
        {allowed(mobileItems).map((item) => <SidebarLink key={item.href} item={item} pathname={pathname} mobile />)}
      </nav>
    </>
  );
}
