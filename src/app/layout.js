
import "./globals.css";
import AppSidebar from "../components/layout/AppSidebar";
import MobileAccountStatus from "../components/layout/MobileAccountStatus";

export const metadata = {
  title: "Partea | Kasir",
  description: "Aplikasi Point of Sale Partea",
  applicationName: "Partea POS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body><div className="app-layout"><AppSidebar /><MobileAccountStatus /><div className="app-content">{children}</div></div></body>
    </html>
  );
}
