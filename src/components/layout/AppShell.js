"use client";

import { usePathname } from "next/navigation";
import AppSidebar from "./AppSidebar";
import AuthGuard from "./AuthGuard";
import MobileAccountStatus from "./MobileAccountStatus";

export default function AppShell({ children }) {
  const pathname = usePathname();

  // Login adalah halaman publik, tidak perlu sidebar POS.
  if (pathname === "/" || pathname === "/login" || pathname === "/login/admin") {
    return children;
  }

  return (
    <div className="app-layout">
      <AppSidebar />
      <MobileAccountStatus />
      <div className="app-content">
        <AuthGuard>{children}</AuthGuard>
      </div>
    </div>
  );
}
