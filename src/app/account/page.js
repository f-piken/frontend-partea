"use client";
import AccountHub from "../../components/layout/AccountHub";
import { useRouter } from "next/navigation";
import { logout } from "../../services/authService";
import { currentUser } from "../../lib/useSync";

export default function AccountPage() {
  const router = useRouter();
  async function signOut() {
    try { await logout(); } catch { /* sesi lokal tetap dibersihkan */ }
    localStorage.removeItem("partea-user");
    const profile = currentUser();
    router.replace(profile?.permissions?.includes("outlets.all") ? "/login/admin" : "/login");
  }
  return <AccountHub onLogout={signOut} />;
}
