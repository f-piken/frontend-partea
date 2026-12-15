"use client";

export default function Header({ search, onSearchChange, onShowHistory, activeOutlet, outlets = [], onOutletChange }) {
  return (
    <header className="pos-header">
      <div className="pos-brand">
        <div className="pos-brand-icon"><span className="material-symbols-outlined">coffee</span></div>
        <div>
          <h1>Kopi Sore</h1>
          <p>Kasir: Rina · Shift Pagi · 10 Des 2026</p>
        </div>
      </div>

      <label className="pos-search">
        <span className="material-symbols-outlined">search</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari kopi, matcha, croissant..."
          aria-label="Cari menu atau kode"
        />
      </label>

      <div className="pos-header-actions">
        <label className="pos-outlet-select"><span className="material-symbols-outlined">store</span><select aria-label="Pilih outlet kasir" value={activeOutlet} onChange={e=>onOutletChange?.(e.target.value)}><option value="">Pilih outlet...</option>{outlets.map(outlet=><option key={outlet} value={outlet}>{outlet}</option>)}</select></label><span className="status-pill"><i />Kasir Aktif</span>
        <button className="secondary-button" type="button" onClick={onShowHistory}>
          <span className="material-symbols-outlined">receipt_long</span>
          <span>Riwayat</span>
        </button>
      </div>
    </header>
  );
}
