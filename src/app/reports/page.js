"use client";
import { useEffect, useMemo, useState } from "react";
import { useSync } from "../../lib/useSync";

const rp=n=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
export default function ReportsPage(){
 const [tx,setTx]=useState([]),[from,setFrom]=useState(""),[to,setTo]=useState("");
 useSync("transactions",tx,setTx);
 useEffect(()=>{try{setTx(JSON.parse(localStorage.getItem("partea-pos-transactions-v1")||"[]"))}catch{setTx([])}},[]);
 const filtered=useMemo(()=>tx.filter(t=>{const d=(t.date||t.createdAt||"").slice(0,10);return (!from||d>=from)&&(!to||d<=to)}),[tx,from,to]);
 const completed=filtered.filter(t=>String(t.status||"").toLowerCase().includes("selesai")||String(t.status||"").toLowerCase()==="completed");
 const revenue=completed.reduce((s,t)=>s+Number(t.total||t.grandTotal||0),0);const avg=completed.length?revenue/completed.length:0;
 const methods=Object.entries(completed.reduce((a,t)=>{const k=t.pay||t.paymentMethod||t.payment||t.method||"Lainnya";a[k]=(a[k]||0)+Number(t.total||t.grandTotal||0);return a},{}));
 return <main className="master-page"><header className="master-header"><div><p className="master-eyebrow">PARTEA POS · ANALISIS</p><h1>Laporan</h1><p>Ringkasan penjualan berdasarkan data transaksi kasir.</p></div></header><section className="report-filter"><label>Dari tanggal<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Sampai tanggal<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label><button onClick={()=>{setFrom("");setTo("")}}>Reset</button></section><section className="report-kpis"><article><span>Total Omzet</span><strong>{rp(revenue)}</strong><small>Transaksi selesai</small></article><article><span>Jumlah Transaksi</span><strong>{completed.length}</strong><small>Dari {filtered.length} transaksi</small></article><article><span>Rata-rata Struk</span><strong>{rp(avg)}</strong><small>Nilai rata-rata transaksi</small></article></section><section className="master-panel"><div className="report-section-head"><div><h2>Penjualan per Metode Pembayaran</h2><p>Akumulasi nilai transaksi selesai.</p></div></div>{methods.length?methods.map(([name,value])=><div className="report-method" key={name}><span>{name}</span><strong>{rp(value)}</strong><i><b style={{width:`${revenue?value/revenue*100:0}%`}}/></i></div>):<p className="master-empty">Belum ada data transaksi pada rentang tanggal ini.</p>}</section><p className="master-footnote">Laporan membaca data transaksi yang tersimpan pada browser ini. Data belum tersinkronisasi antarperangkat.</p></main>
}
