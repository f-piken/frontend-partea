"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { currentUser } from "../../lib/useSync";
import { canOpen } from "../../lib/permissions";
import { usePrivateAvatar } from "../../hooks/usePrivateAvatar";
import AccountCenter from "./AccountCenter";

const sections = [
 { title:"Menu Utama", description:"Aktivitas operasional harian.", items:[
  {label:"Dashboard",href:"/dashboard",icon:"dashboard",desc:"Ringkasan performa bisnis"},
  {label:"Kasir",href:"/transaction",icon:"point_of_sale",desc:"Buat transaksi penjualan"},
  {label:"Transaksi",href:"/transactions",icon:"receipt_long",desc:"Riwayat dan detail transaksi"},
  {label:"Pengeluaran",href:"/expenses",icon:"payments",desc:"Catat dan pantau pengeluaran"}]},
 { title:"Manajemen", description:"Kelola produk, stok, dan data operasional.", items:[
  {label:"Produk & Menu",href:"/menu",icon:"restaurant_menu",desc:"Daftar produk dan harga"},
  {label:"Kategori Produk",href:"/categories",icon:"category",desc:"Kelompok kategori menu"},
  {label:"Satuan Berat",href:"/units",icon:"scale",desc:"Satuan dan konversi"},
  {label:"Inventaris & Stok",href:"/inventory",icon:"inventory_2",desc:"Persediaan bahan dan barang"}]},
 { title:"Analisis", description:"Pantau hasil dan aktivitas usaha.", items:[
  {label:"Laporan",href:"/reports",icon:"bar_chart",desc:"Laporan penjualan dan usaha"},
  {label:"Log",href:"/logs",icon:"history",desc:"Riwayat aktivitas sistem"}]},
 { title:"Pengaturan & Akses", description:"Atur outlet, pengguna, dan preferensi aplikasi.", items:[
  {label:"Outlet",href:"/outlets",icon:"store",desc:"Kelola lokasi usaha"},
  {label:"Pengguna & Hak Akses",href:"/users",icon:"manage_accounts",desc:"Kelola akun dan peran"},
  {label:"Pengaturan",href:"/settings",icon:"settings",desc:"Konfigurasi aplikasi"}]}
];

export default function AccountHub({onLogout}) {
 const [user,setUser]=useState(null); const [settingsOpen,setSettingsOpen]=useState(false); const router=useRouter();
 useEffect(()=>{setUser(currentUser());},[]); const photo=usePrivateAvatar(user);
 function openSettings(){ if(window.matchMedia("(max-width: 760px)").matches) router.push("/account/settings"); else setSettingsOpen(true); }
 return <main className="account-hub-page"><div className="account-hub-container">
  <header className="account-hub-heading"><div><p className="account-hub-eyebrow">PUSAT AKUN</p><h1>Pusat Akun</h1><p className="account-hub-intro">Kelola akun dan akses seluruh fitur aplikasi dari satu tempat.</p></div><span className="account-hub-heading-icon material-symbols-outlined">manage_accounts</span></header>
  <section className="account-profile-card"><div className="account-profile-avatar account-photo">{photo?<img src={photo} alt="Foto profil"/>:(user?.name?.[0]||"A")}</div><div className="account-profile-info"><span className="account-profile-label">Akun aktif</span><h2>{user?.name||"Memuat akun..."}</h2><p>{user?.role||"Pengguna"} <span>•</span> {user?.outlet||"Outlet"}</p></div><span className="account-profile-status"><i/> Aktif</span></section>
  <section className="account-center-section"><div className="account-hub-section-title"><div><h2>Pengaturan Akun</h2><p>Kelola foto profil, informasi pribadi, kontak, dan keamanan akun.</p></div></div><button type="button" className="account-settings-entry" onClick={openSettings}><span className="account-hub-menu-icon material-symbols-outlined">manage_accounts</span><span className="account-hub-menu-copy"><strong>Pengaturan Akun</strong><small>Ubah nama, email, nomor telepon, foto profil, dan password.</small></span><span className="account-hub-menu-arrow material-symbols-outlined">chevron_right</span></button></section>
  <section className="account-center-section"><div className="account-hub-section-title"><div><h2>Menu Aplikasi</h2><p>Menu dikelompokkan berdasarkan fungsi dan hak akses akun.</p></div></div><div className="account-hub-groups">{sections.map(section=>{const items=section.items.filter(item=>canOpen(user,item.href));if(!items.length)return null;return <section className="account-hub-group" key={section.title}><div className="account-hub-group-heading"><h3>{section.title}</h3><p>{section.description}</p></div><div className="account-hub-menu-grid">{items.map(item=><Link className="account-hub-menu-item" href={item.href} key={item.href}><span className="account-hub-menu-icon material-symbols-outlined">{item.icon}</span><span className="account-hub-menu-copy"><strong>{item.label}</strong><small>{item.desc}</small></span><span className="account-hub-menu-arrow material-symbols-outlined">chevron_right</span></Link>)}</div></section>})}</div></section>
  <footer className="account-center-footer"><div><strong>Keluar dari akun?</strong><small>Keluar dari sesi aplikasi pada perangkat ini.</small></div><button type="button" onClick={onLogout}><span className="material-symbols-outlined">logout</span> Logout</button></footer>
 </div>{settingsOpen&&<AccountCenter modal onClose={()=>setSettingsOpen(false)} onLogout={onLogout}/>}</main>;
}
