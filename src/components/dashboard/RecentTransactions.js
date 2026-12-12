"use client";

export default function RecentTransactions({ items }) {
  return (
    <article className="dashboard-card recent-card">
      <h2>Transaksi Terbaru</h2>
      <div className="recent-list">
        {items.map((item) => (
          <div className="recent-item" key={item.id}>
            <div>
              <strong>#{item.id} · {item.type}</strong>
              <p>{item.time} WIB · {item.items} item · {item.payment}</p>
            </div>
            <b>{item.total}</b>
          </div>
        ))}
      </div>
    </article>
  );
}
