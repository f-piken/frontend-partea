"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentUser } from "../../lib/useSync";
import { PAGE_PERMISSIONS, canOpen } from "../../lib/permissions";

const API = process.env.NEXT_PUBLIC_API_URL || "http://api.partea.shop/api";
const DEV = process.env.NODE_ENV !== "production";

const css = `
@import url("https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Work+Sans:wght@400;500;600&display=swap");
.lg{position:fixed;inset:0;z-index:1000;overflow:auto;display:grid;grid-template-columns:1fr;background:#FCF9F4;color:#1C1C19;font-family:"Work Sans",sans-serif}
.lg *{box-sizing:border-box}
.lg h1,.lg h2,.lg .brand b{font-family:Sora,sans-serif;margin:0}
.lg h1{font-size:24px}.lg h2{font-size:20px;line-height:1.3}
.lg p{margin:0;color:#58423D;font-size:14px;line-height:1.45}
.lg-show{display:none;flex-direction:column;justify-content:space-between;gap:24px;padding:32px;background:#F6F3EE;border-right:1px solid #DFC0B9}
.lg .brand{display:flex;align-items:center;gap:8px;font-size:18px}
.lg .logo{width:40px;height:40px;border-radius:16px;background:#932C17;color:#fff;display:flex;align-items:center;justify-content:center}
.lg-hero{max-width:512px;width:100%;margin:0 auto;border:1px solid #DFC0B9;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.08)}
.lg-hero img{display:block;width:100%;height:320px;object-fit:cover}
.lg-hero div{padding:24px;display:grid;gap:4px}
.lg-side{display:flex;align-items:center;justify-content:center;padding:20px}
.lg-card{width:100%;max-width:448px;display:flex;flex-direction:column;gap:20px;padding:32px 24px;background:#fff;border:1px solid #DFC0B9;border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,.08)}
.lg-card form{display:flex;flex-direction:column;gap:16px}
.lg-card label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600}
.lg-card input{width:100%;padding:11px 16px;font:inherit;font-size:16px;color:#1C1C19;background:#F6F3EE;border:1px solid #DFC0B9;border-radius:16px}
.lg-card input:focus{outline:2px solid #932C17}
.lg-pass{position:relative;display:flex;align-items:center}
.lg-pass input{padding-right:48px}
.lg .eye{position:absolute;right:8px;border:0;background:none;cursor:pointer;color:#58423D;display:flex}
.lg .link{align-self:flex-end;border:0;background:none;color:#932C17;font:600 12px "Work Sans",sans-serif;cursor:pointer}
.lg .msg{padding:8px 16px;border-radius:12px;background:#FFDAD6;color:#93000A}
.lg .primary{display:flex;justify-content:center;align-items:center;gap:8px;padding:13px;border:0;border-radius:999px;background:#932C17;color:#fff;font:600 14px "Work Sans",sans-serif;cursor:pointer}
.lg .primary:hover{background:#B4432C}.lg .primary:disabled{opacity:.6}
.lg-demo{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:16px;border-top:1px solid #DFC0B9;font-size:12px;color:#58423D}
.lg-demo button{margin-left:4px;padding:4px 12px;border-radius:999px;border:1px solid #DFC0B9;background:#F6F3EE;cursor:pointer}
@media (min-width:1024px){.lg{grid-template-columns:1fr 1fr}.lg-show{display:flex}.lg-side .brand{display:none}}
`;

const Brand = () => (
  <div className="brand">
    <span className="logo"><span className="material-symbols-outlined" aria-hidden="true">local_cafe</span></span>
    <b>Kopi Sore</b>
  </div>
);

export default function LoginPage() {
  const pathname = usePathname();
  const isAdminLogin = pathname === "/login/admin";
  const [form, setForm] = useState({ username: "", password: "" });
  const [user, setUser] = useState(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => setUser(currentUser()), []);

  async function post(path, body) {
    const res = await fetch(`${API}/${path}`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("partea-token")}` },
      body: JSON.stringify(body || {}),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message || `Gagal (${res.status})`);
    return json;
  }

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { token, user } = await post(isAdminLogin ? "login/admin" : "login", form);
      localStorage.setItem("partea-token", token);
      localStorage.setItem("partea-user", JSON.stringify(user));
      const first = ["/dashboard", ...Object.keys(PAGE_PERMISSIONS)].find((p) => canOpen(user, p));
      window.location.href = first || "/account";
    } catch (err) {
      setMessage(err.message);
      setBusy(false);
    }
  }

  async function logout() {
    await post("logout").catch(() => {});
    ["partea-token", "partea-user", "partea-pos-transactions-v1", "partea-non-material-expenses-v1"].forEach((k) => localStorage.removeItem(k));
    setUser(null);
  }

  return (
    <main className="lg">
      <style>{css}</style>
      <section className="lg-show">
        <Brand />
        <div className="lg-hero">
          {/* simpan foto sebagai public/login.jpg */}
          <img src="/login.jpg" alt="Suasana kedai Kopi Sore" onError={(e) => (e.currentTarget.style.display = "none")} />
          <div>
            <h2>Kelola Kasir, Stok Bahan, dan Laporan dalam Satu Tempat.</h2>
            <p>Masuk menggunakan akun kasir atau pemilik untuk memulai shift harian.</p>
          </div>
        </div>
        <p>Sistem Kasir &amp; Operasional Outlet</p>
      </section>

      <section className="lg-side">
        <div className="lg-card">
          <Brand />
          <div>
            <h1>{isAdminLogin ? "Masuk Panel Admin" : "Masuk Kasir & Pegawai"}</h1>
            <p>{user ? `Sedang bertugas: ${user.name} (${user.outlet})` : isAdminLogin ? "Khusus Pemilik, Admin, dan Manager Outlet." : "Khusus akun Kasir dan Staff/Pegawai."}</p>
          </div>
          {user ? (
            <button type="button" className="primary" onClick={logout}>Keluar / ganti petugas</button>
          ) : (
            <form onSubmit={login}>
              <label>
                Email atau ID Karyawan
                <input required autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Contoh: rina" />
              </label>
              <label>
                Kata Sandi
                <span className="lg-pass">
                  <input required autoComplete="current-password" type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Masukkan kata sandi" />
                  <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Tampilkan atau sembunyikan kata sandi">
                    <span className="material-symbols-outlined">{show ? "visibility_off" : "visibility"}</span>
                  </button>
                </span>
              </label>
              <button type="button" className="link" onClick={() => setMessage("Hubungi admin outlet untuk reset kata sandi karyawan.")}>Lupa kata sandi?</button>
              {message && <p className="msg" role="alert">{message}</p>}
              <button type="submit" className="primary" disabled={busy}>
                <span className="material-symbols-outlined" aria-hidden="true">login</span>
                {busy ? "Memproses..." : "Masuk ke Sistem"}
              </button>
            </form>
          )}
          <p style={{fontSize:12,textAlign:"center"}}>
            {isAdminLogin ? <>Bertugas sebagai kasir/pegawai? <Link href="/login">Masuk di sini</Link></> : <>Akses pemilik/admin? <Link href="/login/admin">Masuk panel admin</Link></>}
          </p>
          {DEV && !user && (
            <div className="lg-demo">
              <span>Akses cepat demo:</span>
              <span>
                {(isAdminLogin ? [["Pemilik", "budi"]] : [["Kasir", "rina"]]).map(([label, username]) => (
                  <button key={username} type="button" onClick={() => setForm({ username, password: "password123" })}>{label}</button>
                ))}
              </span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
