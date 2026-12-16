"use client";
import { useEffect, useMemo, useState } from "react";
import { api, useSync } from "../../lib/useSync";

const configs = {
 categories:{title:"Daftar Kategori",singular:"Kategori",unique:["name"],fields:[{key:"name",label:"Nama kategori",required:true},{key:"description",label:"Deskripsi"}],seed:[{id:1,name:"Kopi",description:"Minuman berbasis kopi"},{id:2,name:"Non-Kopi",description:"Minuman tanpa kopi"},{id:3,name:"Makanan",description:"Makanan dan pastry"}]},
 units:{title:"Daftar Satuan Berat",singular:"Satuan",unique:["name","symbol"],fields:[{key:"name",label:"Nama satuan",required:true},{key:"symbol",label:"Simbol",required:true},{key:"description",label:"Keterangan"},{key:"base_unit_id",label:"Turunan dari"},{key:"factor",label:"Nilai konversi",type:"number"}],seed:[{id:1,name:"Kilogram",symbol:"kg",description:"Satuan berat"},{id:2,name:"Gram",symbol:"gr",description:"Satuan berat"},{id:3,name:"Liter",symbol:"liter",description:"Satuan volume"},{id:4,name:"Pieces",symbol:"pcs",description:"Satuan jumlah"}]},
 outlets:{title:"Daftar Outlet",singular:"Outlet",unique:["code"],fields:[{key:"name",label:"Nama outlet",required:true},{key:"code",label:"Kode outlet",required:true},{key:"address",label:"Alamat"},{key:"phone",label:"Nomor telepon"}],seed:[{id:1,name:"Outlet Pusat",code:"PST",address:"Jl. Contoh No. 1",phone:"081234567890"},{id:2,name:"Outlet Surabaya",code:"SBY",address:"Surabaya",phone:"081234567891"}]},
 users:{title:"Pengguna & Hak Akses",singular:"Pengguna",unique:["username"],fields:[{key:"name",label:"Nama pengguna",required:true},{key:"username",label:"Username",required:true},{key:"password",label:"Kata sandi",type:"password"},{key:"role",label:"Peran",options:[]},{key:"outlet",label:"Outlet",options:["Semua Outlet"]},{key:"status",label:"Status",options:["Aktif","Nonaktif"]}],seed:[]}
};

const css = `
.master-table input:not([type=checkbox]),.master-table select{width:100%;min-width:110px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit;background:#fff;color:#111}
.master-table input[type=checkbox]{width:18px;height:18px;cursor:pointer}
.master-island{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:8px;padding:10px 12px 10px 20px;border-radius:999px;background:#111827;color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.3);white-space:nowrap;max-width:calc(100vw - 24px);overflow-x:auto;animation:island .35s cubic-bezier(.2,1.4,.4,1)}
.master-island button{border:0;border-radius:999px;padding:8px 16px;font:inherit;cursor:pointer;background:#374151;color:#fff}
.master-island button.primary{background:#fff;color:#111827}
.master-island button.danger{background:#dc2626}
@keyframes island{from{opacity:0;transform:translate(-50%,80px) scale(.6)}}
.master-select-all{display:none}
@media (max-width:768px){
 .master-page .master-table{display:block;min-width:0;width:100%}
 .master-page .master-table thead{display:none}
 .master-page .master-table tbody{display:flex;flex-direction:column;gap:12px;padding:12px}
 .master-page .master-table tr{display:block;position:relative;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;background:#fff;color:#111}
 .master-page .master-table tr.picked{border-color:#111827;box-shadow:0 0 0 1px #111827}
 .master-page .master-table td{display:flex;flex-direction:column;gap:4px;border:0;padding:6px 0;white-space:normal;overflow-wrap:anywhere}
 .master-page .master-table td[data-label]::before{content:attr(data-label);font-size:12px;color:#64748b}
 .master-page .master-table td[data-label]:nth-child(2){padding-right:44px;font-weight:600}
 .master-page .master-table td.check{position:absolute;top:8px;right:8px;padding:8px}
 .master-page .master-table td.check:empty{display:none}
 .master-page .master-table input[type=checkbox]{width:24px;height:24px}
 .master-page .master-table input:not([type=checkbox]),.master-page .master-table select{font-size:16px;min-height:44px}
 .master-select-all{display:flex;align-items:center;gap:10px;padding:12px 16px 0}
 .master-select-all input{width:24px;height:24px}
 .master-island{bottom:calc(86px + env(safe-area-inset-bottom,0px));gap:6px;padding:8px 8px 8px 14px;font-size:14px}
 .master-island button{min-height:40px;padding:8px 14px}
 .master-page .master-toast{bottom:150px!important}
}
`;

export default function MasterDataManager({type}){
 const cfg=configs[type]; const key=`partea-master-${type}-v1`;
 const [rows,setRows]=useState(cfg.seed),[ready,setReady]=useState(false),[query,setQuery]=useState(""),[notice,setNotice]=useState(""),[outletOptions,setOutletOptions]=useState(["Semua Outlet","Outlet Pusat","Outlet Surabaya"]);
 const [drafts,setDrafts]=useState({}),[selected,setSelected]=useState([]),[confirming,setConfirming]=useState(false);
 const [roleOptions,setRoleOptions]=useState([]);
 useEffect(()=>{
  if(type==="users"){
   localStorage.removeItem(key);
   api("users").then(({data})=>setRows(data)).catch(e=>setNotice(e.message));
   api("roles").then(({data})=>setRoleOptions(data)).catch(()=>{});
   api("outlets").then(({data})=>setOutletOptions(["Semua Outlet",...data.map(o=>o.name)])).catch(()=>{});
   setReady(true);return;
  }
  try{const saved=localStorage.getItem(key);if(saved)setRows(JSON.parse(saved))}catch{}
  setReady(true)
 },[key,type]);
 useEffect(()=>{if(ready&&type!=="users")localStorage.setItem(key,JSON.stringify(rows))},[rows,ready,key]);
 useSync(type==="users"?null:type,rows,setRows);
 const filtered=useMemo(()=>rows.filter(r=>Object.values(r).some(v=>String(v??"").toLowerCase().includes(query.toLowerCase()))),[rows,query]);

 const editing=Object.keys(drafts).length>0;
 const allChecked=filtered.length>0&&filtered.every(r=>selected.includes(r.id));
 const toForm=row=>Object.fromEntries(cfg.fields.map(f=>[f.key,row?.[f.key]??(f.key==="role"?(roleOptions.includes("Kasir")?"Kasir":roleOptions[0]):f.key==="outlet"?(outletOptions[1]??outletOptions[0]):f.options?.[0])??""]));

 function add(){setNotice("");setDrafts(d=>d.new?d:{...d,new:toForm()})}
 function edit(){setDrafts(d=>({...d,...Object.fromEntries(rows.filter(r=>selected.includes(r.id)).map(r=>[r.id,d[r.id]??toForm(r)]))}));setConfirming(false)}
 function cancel(){setDrafts({});setSelected([]);setConfirming(false)}
 function toggleAll(){setSelected(allChecked?[]:filtered.map(r=>r.id));setConfirming(false)}
 function change(id,field,value){setDrafts(d=>({...d,[id]:{...d[id],[field]:value}}))}

 async function saveUsers(next){
  if(drafts.new&&String(drafts.new.password||"").length<8)return setNotice("Kata sandi minimal 8 karakter.");
  const touched=next.filter((r,i)=>(drafts.new&&i===0)||drafts[r.id]);
  try{
   for(const r of touched)await api(`users/${r.id}`,"PUT",r);
   setRows(next.map(({password,...r})=>r));cancel();setNotice("Pengguna berhasil disimpan.");
  }catch(e){setNotice(e.message)}
 }
 async function removeUsers(){
  try{
   for(const id of selected)await api(`users/${id}`,"DELETE");
   setNotice(`${selected.length} pengguna dihapus.`);
  }catch(e){setNotice(e.message)}
  api("users").then(({data})=>setRows(data)).catch(()=>{});cancel();
 }
 function save(){
  if(type==="units")Object.values(drafts).forEach(d=>{if(!d.base_unit_id)d.factor=""});
  const next=rows.map(r=>drafts[r.id]?{...r,...drafts[r.id]}:r);
  if(drafts.new)next.unshift({id:Date.now(),...drafts.new});
  for(const f of cfg.fields){
   if(f.required&&Object.values(drafts).some(d=>!String(d[f.key]).trim()))return setNotice(`${f.label} wajib diisi.`);
  }
  for(const k of cfg.unique){
   const values=next.map(r=>String(r[k]??"").trim().toLowerCase());
   if(new Set(values).size!==values.length)return setNotice(`${cfg.fields.find(f=>f.key===k).label} sudah dipakai.`);
  }
  if(type==="units")for(const d of Object.values(drafts)){
   if(d.base_unit_id&&!(Number(d.factor)>0))return setNotice("Nilai konversi harus lebih dari 0.");
  }
  if(type==="users")return saveUsers(next);
  setRows(next);cancel();setNotice(`${cfg.singular} berhasil disimpan.`);
 }
 function remove(){if(type==="users")return removeUsers();setRows(v=>v.filter(r=>!selected.includes(r.id)));setNotice(`${selected.length} data dihapus.`);cancel()}

 function input(id,f){
  const props={value:drafts[id][f.key],"aria-label":f.label,onChange:e=>change(id,f.key,e.target.value),onKeyDown:e=>{if(e.key==="Enter")save();if(e.key==="Escape")cancel()}};
  if(f.key==="base_unit_id"){
   const used=rows.some(r=>String(r.base_unit_id)===String(id));
   return <select {...props}><option value="">Satuan dasar</option>{!used&&rows.filter(r=>!r.base_unit_id&&String(r.id)!==String(id)).map(r=><option key={r.id} value={r.id}>{r.name} ({r.symbol})</option>)}</select>;
  }
  if(f.key==="factor"){
   const base=rows.find(r=>String(r.id)===String(drafts[id].base_unit_id));
   return <><input {...props} type="number" min="0" step="any" disabled={!base} placeholder={base?"Contoh: 0.001":"—"}/>{base&&<small>1 {drafts[id].symbol||"satuan ini"} = {drafts[id].factor||"?"} {base.symbol}</small>}</>;
  }
  if(f.type==="password")return <input {...props} type="password" autoComplete="new-password" placeholder={id==="new"?"Min. 8 karakter":"Kosongkan jika tidak diubah"}/>;
  if(f.options)return <select {...props}>{(f.key==="outlet"?outletOptions:f.key==="role"?roleOptions:f.options).map(o=><option key={o}>{o}</option>)}</select>;
  return <input {...props} placeholder={f.label} autoFocus={id==="new"&&f===cfg.fields[0]}/>;
 }

 function show(row,f){
  if(f.key==="password")return "••••••••";
  const base=rows.find(r=>String(r.id)===String(row.base_unit_id));
  if(f.key==="base_unit_id")return base?`${base.name} (${base.symbol})`:"Satuan dasar";
  if(f.key==="factor")return base?`1 ${row.symbol} = ${Number(row.factor).toLocaleString("id-ID",{maximumFractionDigits:6})} ${base.symbol}`:"—";
  return row[f.key]||"—";
 }

 return <main className="master-page"><style>{css}</style>
 <header className="master-header"><div><p className="master-eyebrow">PARTEA POS · PENGELOLAAN</p><h1>{cfg.title}</h1><p>Tambah dan ubah data {cfg.singular.toLowerCase()} langsung di tabel.</p></div><button className="master-primary" onClick={add}><span className="material-symbols-outlined">add</span>Tambah {cfg.singular}</button></header>
 <section className="master-panel" style={{marginBottom:90}}>
  <div className="master-toolbar"><label><span className="material-symbols-outlined">search</span><input value={query} onChange={e=>{setQuery(e.target.value);setSelected([]);setConfirming(false)}} placeholder={`Cari ${cfg.singular.toLowerCase()}...`}/></label><span>{filtered.length} data terdaftar</span></div>
  <label className="master-select-all"><input type="checkbox" checked={allChecked} onChange={toggleAll}/>Pilih semua</label>
  <div className="master-table-wrap"><table className="master-table">
   <thead><tr><th><input type="checkbox" aria-label="Pilih semua" checked={allChecked} onChange={toggleAll}/></th>{cfg.fields.map(f=><th key={f.key}>{f.label}</th>)}</tr></thead>
   <tbody>
    {drafts.new&&<tr><td className="check"/>{cfg.fields.map(f=><td key={f.key} data-label={f.label}>{input("new",f)}</td>)}</tr>}
    {filtered.map(row=><tr key={row.id} className={selected.includes(row.id)?"picked":""}>
     <td className="check"><input type="checkbox" aria-label={`Pilih ${row.name}`} checked={selected.includes(row.id)} onChange={()=>{setSelected(s=>s.includes(row.id)?s.filter(i=>i!==row.id):[...s,row.id]);setConfirming(false)}}/></td>
     {cfg.fields.map(f=><td key={f.key} data-label={f.label}>{drafts[row.id]?input(row.id,f):f.key==="status"?<span className={`master-status ${row[f.key]==="Aktif"?"on":"off"}`}>{row[f.key]}</span>:show(row,f)}</td>)}
    </tr>)}
    {!filtered.length&&!drafts.new&&<tr><td colSpan={cfg.fields.length+1} className="master-empty">Data tidak ditemukan.</td></tr>}
   </tbody>
  </table></div>
  <p className="master-footnote">Data tersimpan di database.</p>
 </section>
 {(editing||selected.length>0)&&<div className="master-island" role="toolbar">
  {editing?<><span>Mode input</span><button className="primary" onClick={save}>Simpan</button><button onClick={cancel}>Batal</button></>
  :confirming?<><span>Hapus {selected.length} data?</span><button className="danger" onClick={remove}>Ya, hapus</button><button onClick={()=>setConfirming(false)}>Tidak</button></>
  :<><span>{selected.length} dipilih</span><button className="primary" onClick={edit}>Edit</button><button className="danger" onClick={()=>setConfirming(true)}>Hapus</button><button onClick={cancel}>Batal</button></>}
 </div>}
 {notice&&<div className="master-toast" style={{bottom:96}}>{notice}<button onClick={()=>setNotice("")}>Tutup</button></div>}
 </main>
}
