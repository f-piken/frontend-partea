"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { currentUser, api } from "../../lib/useSync";
import { logout } from "../../services/authService";
import { usePrivateAvatar } from "../../hooks/usePrivateAvatar";

const ACTIVE_OUTLET_KEY = "partea-active-outlet-v1";

export default function ProfileMenu() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [outlets, setOutlets] = useState([]);
  const [activeOutlet, setActiveOutlet] = useState("");
  const rootRef = useRef(null);
  const router = useRouter();
  const canChooseOutlet = Boolean(user?.permissions?.includes("outlets.all"));
  const avatarSrc = usePrivateAvatar(user);

  useEffect(() => {
    const profile = currentUser();
    setUser(profile);
    const refreshProfile = () => setUser(currentUser());
    window.addEventListener("partea:profile-change", refreshProfile);
    if (profile) {
      const saved = localStorage.getItem(ACTIVE_OUTLET_KEY);
      setActiveOutlet(profile.outlet === "Semua Outlet" ? (saved || "") : profile.outlet);
      api("outlets").then(({ data }) => setOutlets(data.filter((item) => item.is_active !== false).map((item) => item.name))).catch(() => {});
    }
    return () => window.removeEventListener("partea:profile-change", refreshProfile);
  }, []);

  useEffect(() => {
    function close(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function changeOutlet(value) {
    setActiveOutlet(value);
    localStorage.setItem(ACTIVE_OUTLET_KEY, value);
    window.dispatchEvent(new CustomEvent("partea:outlet-change", { detail: { outlet: value } }));
  }

  async function signOut() {
    try { await logout(); } catch { /* sesi lokal tetap dibersihkan oleh authService */ }
    localStorage.removeItem("partea-user");
    router.replace(user?.permissions?.includes("outlets.all") ? "/login/admin" : "/login");
  }

  if (!user) return null;

  return (
    <div className="profile-menu" ref={rootRef}>
      <button type="button" className="app-sidebar-footer profile-menu-trigger" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        {avatarSrc ? <img className="app-sidebar-avatar profile-avatar-image" src={avatarSrc} alt="Foto profil" /> : <span className="app-sidebar-avatar">{user.name?.[0] || "?"}</span>}
        <span><strong>{user.name}</strong><small>{user.role} · {activeOutlet || user.outlet}</small></span>
        <span className="material-symbols-outlined app-sidebar-user-arrow">{open ? "expand_less" : "expand_more"}</span>
      </button>
      {open && (
        <div className="profile-menu-popover">
          <div className="profile-menu-heading"><strong>{user.name}</strong><small>{user.role}</small></div>
          <button type="button" className="profile-account-button" onClick={() => { setOpen(false); router.push("/account"); }}>
            <i className="material-symbols-outlined">manage_accounts</i> Pusat Akun
          </button>
          {canChooseOutlet && (
            <label className="profile-outlet-field">
              <span><i className="material-symbols-outlined">store</i> Outlet aktif</span>
              <select value={activeOutlet} onChange={(event) => changeOutlet(event.target.value)}>
                <option value="">Pilih outlet...</option>
                {outlets.map((outlet) => <option key={outlet} value={outlet}>{outlet}</option>)}
              </select>
              {!activeOutlet && <small>Pilih outlet sebelum mencatat transaksi atau pengeluaran.</small>}
            </label>
          )}
          <button type="button" className="profile-signout-button" onClick={signOut}>
            <i className="material-symbols-outlined">logout</i> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
