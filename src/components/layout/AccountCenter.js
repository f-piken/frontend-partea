"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../lib/api";
import { currentUser } from "../../lib/useSync";
import { usePrivateAvatar } from "../../hooks/usePrivateAvatar";

export default function AccountCenter({ modal = false, onClose, onLogout }) {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [avatar, setAvatar] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const photo = usePrivateAvatar(user);

  useEffect(() => {
    const local = currentUser();
    if (local) { setUser(local); setForm({ name: local.name || "", email: local.email || "", phone: local.phone || "" }); }
    apiFetch("/user").then((data) => {
      const profile = data.user || data; setUser(profile);
      setForm({ name: profile.name || "", email: profile.email || "", phone: profile.phone || "" });
      localStorage.setItem("partea-user", JSON.stringify(profile));
    }).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!modal) return;
    const onKey = (event) => { if (event.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, onClose]);

  const setField = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  async function saveProfile(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const body = new FormData(); body.append("name", form.name); body.append("email", form.email); body.append("phone", form.phone);
      if (avatar) body.append("avatar", avatar);
      const result = await apiFetch("/profile", { method: "POST", body });
      const updated = result.user || result; setUser(updated); localStorage.setItem("partea-user", JSON.stringify(updated));
      window.dispatchEvent(new Event("partea:profile-change")); setAvatar(null); setMessage("Informasi akun berhasil diperbarui.");
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function changePassword(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      await apiFetch("/profile/password", { method: "PUT", body: JSON.stringify({ current_password: currentPassword, password, password_confirmation: passwordConfirmation }) });
      setCurrentPassword(""); setPassword(""); setPasswordConfirmation(""); setMessage("Password berhasil diganti.");
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  const content = <div className={`account-center-content${modal ? " is-modal" : ""}`}>
    {!modal && <Link href="/account" className="account-settings-page-back"><span className="material-symbols-outlined">arrow_back</span> Kembali ke Pusat Akun</Link>}
    <header className="account-hub-heading">
      <div><p className="account-hub-eyebrow">PENGATURAN AKUN</p><h1>Pengaturan Akun</h1><p className="account-hub-intro">Kelola identitas, keamanan, dan akses aplikasi dalam satu tempat.</p></div>
      {modal ? <button type="button" className="account-modal-close" onClick={onClose} aria-label="Tutup"><span className="material-symbols-outlined">close</span></button> : <span className="account-hub-heading-icon material-symbols-outlined">manage_accounts</span>}
    </header>
    {message && <p className="account-alert success">{message}</p>}{error && <p className="account-alert error">{error}</p>}
    <section className="account-profile-card"><div className="account-profile-avatar account-photo">{photo ? <img src={photo} alt="Foto profil" /> : (user?.name?.[0] || "A")}</div><div className="account-profile-info"><span className="account-profile-label">Akun aktif</span><h2>{user?.name || "Memuat akun..."}</h2><p>{user?.role || "Pengguna"} <span>•</span> {user?.outlet || "Outlet"}</p></div><span className="account-profile-status"><i /> Aktif</span></section>

    <section className="account-center-section"><div className="account-hub-section-title"><div><h2>Informasi & Keamanan Akun</h2><p>Perbarui data pribadi dan lindungi akses akun.</p></div></div>
      <div className="account-settings-grid">
        <form className="account-settings-card" onSubmit={saveProfile}><div className="account-settings-title"><span className="material-symbols-outlined">person</span><div><h2>Informasi Pribadi</h2><p>Foto profil, nama, dan kontak akun.</p></div></div>
          <label className="account-field">Foto Profil<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setAvatar(e.target.files?.[0] || null)} /><small>JPG, PNG, atau WEBP. Maksimal 2 MB.</small></label>
          <label className="account-field">Nama Lengkap<input required maxLength={150} value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Nama lengkap" /></label>
          <label className="account-field">Alamat Email<input type="email" required value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="nama@email.com" /></label>
          <label className="account-field">Nomor Telepon<input type="tel" value={form.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="08xxxxxxxxxx" /></label>
          <button className="account-save-button" disabled={busy}>{busy ? "Menyimpan..." : "Simpan Informasi"}</button>
        </form>
        <form className="account-settings-card" onSubmit={changePassword}><div className="account-settings-title"><span className="material-symbols-outlined">lock</span><div><h2>Keamanan Password</h2><p>Gunakan password yang kuat dan unik.</p></div></div>
          <label className="account-field">Password Saat Ini<input type="password" required autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label>
          <label className="account-field">Password Baru<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <label className="account-field">Konfirmasi Password Baru<input type="password" required minLength={8} autoComplete="new-password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} /></label>
          <button className="account-save-button" disabled={busy}>{busy ? "Memproses..." : "Ganti Password"}</button>
        </form>
      </div>
    </section>

    <footer className="account-center-footer"><div><strong>Keluar dari akun?</strong><small>Pastikan perubahan akun sudah tersimpan sebelum keluar.</small></div><button type="button" onClick={onLogout}><span className="material-symbols-outlined">logout</span> Logout</button></footer>
  </div>;

  if (!modal) return <main className="account-hub-page"><div className="account-hub-container">{content}</div></main>;
  return <div className="account-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}><section className="account-modal-dialog" role="dialog" aria-modal="true" aria-label="Pengaturan Akun"><div className="account-modal-scroll">{content}</div></section></div>;
}
