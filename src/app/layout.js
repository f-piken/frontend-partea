import "./globals.css";
import AppShell from "../components/layout/AppShell";

export const metadata = {
  title: {
    default: "Kopi Sore | Point of Sale",
    template: "%s | Kopi Sore POS",
  },
  description: "Sistem kasir dan operasional outlet Kopi Sore.",
  applicationName: "Kopi Sore POS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
