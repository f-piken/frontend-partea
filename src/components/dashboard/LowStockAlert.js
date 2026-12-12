"use client";

export default function LowStockAlert({ items }) {
  return (
    <article className="dashboard-card stock-card">
      <div className="section-heading">
        <h2>Peringatan Stok</h2>
        <span className="warning-pill">{items.length} Menipis</span>
      </div>
      <div className="stock-list">
        {items.map((item) => (
          <div className="stock-item" key={item.name}>
            <span>{item.name}</span>
            <strong>{item.quantity}</strong>
          </div>
        ))}
      </div>
    </article>
  );
}
