"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { currentUser } from "../../lib/useSync";
import { canOpen } from "../../lib/permissions";

export default function AuthGuard({ children }) {
  const pathname = usePathname();
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const u = currentUser();
    setUser(u);
    if (!u && pathname !== "/login") window.location.href = "/login";
  }, [pathname]);

  if (pathname === "/login") return children;
  if (!user) return null;
  if (!canOpen(user, pathname))
    return (
      <main style={{ padding: 32 }}>
        <h1>Akses ditolak</h1>
        <p>Peran {user.role} tidak punya izin membuka halaman ini.</p>
        <Link href="/login">Ganti petugas</Link>
      </main>
    );
  return children;
}
