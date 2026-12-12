"use client";

export default function TopMenu({ items }) {
  return (
    <article className="dashboard-card top-menu-card">
      <div className="section-heading">
        <h2>Menu Terlaris</h2>
        <span className="muted-caption">Berdasarkan jumlah terjual</span>
      </div>
      <div className="top-menu-grid">
        {items.map((item) => (
          <div className="top-menu-item" key={item.name}>
            <img src={item.img} alt={item.name} />
            <div>
              <strong>{item.name}</strong>
              <p>{item.qty} · <b>{item.total}</b></p>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
