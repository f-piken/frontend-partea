"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { currentUser } from "../../lib/useSync";
import { usePrivateAvatar } from "../../hooks/usePrivateAvatar";

export default function MobileAccountStatus() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const refresh = () => setUser(currentUser());
    refresh();
    window.addEventListener("partea:profile-change", refresh);
    return () => window.removeEventListener("partea:profile-change", refresh);
  }, []);
  const photo = usePrivateAvatar(user);
  return (
    <div className="mobile-account-status" aria-label="Akun pengguna">
      <Link href="/account" className="mobile-account-button" aria-label="Buka pusat akun" title="Pusat Akun">
        {photo ? <img src={photo} alt="Foto profil" /> : <span>{user?.name?.charAt(0)?.toUpperCase() || "A"}</span>}
      </Link>
    </div>
  );
}
