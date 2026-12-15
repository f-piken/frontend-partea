"use client";
import AccountCenter from "../../../components/layout/AccountCenter";
import { useRouter } from "next/navigation";
import { logout } from "../../../services/authService";
import { currentUser } from "../../../lib/useSync";

export default function AccountSettingsPage() {
  const router = useRouter();
  async function signOut() {
    try { await logout(); } catch { /* sesi lokal tetap dibersihkan */ }
    localStorage.removeItem("partea-user");
    const profile = currentUser();
    router.replace(profile?.permissions?.includes("outlets.all") ? "/login/admin" : "/login");
  }
  return <AccountCenter onLogout={signOut} />;
}
