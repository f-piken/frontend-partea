import Link from "next/link";

export default function MobileAccountStatus() {
  return (
    <div className="mobile-account-status" aria-label="Status outlet dan akun pengguna">
      <span className="mobile-account-live"><i />Live</span>
      <Link href="/account" className="mobile-account-button" aria-label="Buka akun pengguna Rina" title="Akun Rina">
        <span className="material-symbols-outlined">account_circle</span>
      </Link>
    </div>
  );
}
