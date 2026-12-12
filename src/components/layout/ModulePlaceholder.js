export default function ModulePlaceholder({ title, description, icon, group }) {
  return (
    <main className="module-placeholder">
      <span className="module-placeholder-icon"><span className="material-symbols-outlined">{icon}</span></span>
      <p className="module-eyebrow">{group}</p>
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="module-note">Halaman ini sudah tersedia pada navigasi. Fitur pengelolaannya dapat dikembangkan pada tahap berikutnya.</div>
    </main>
  );
}
