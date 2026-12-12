"use client";

import { formatRp } from "../../lib/products";

export default function ProductCard({ product, onAdd }) {
  return (
    <button
      className="pos-product-card"
      type="button"
      onClick={() => onAdd(product)}
      aria-label={`Tambah ${product.name} ke keranjang`}
    >
      <span className="pos-product-image">
        <img src={product.img} alt={product.name} loading="lazy" />
        {product.badge && <span className="pos-product-badge">{product.badge}</span>}
      </span>
      <span className="pos-product-info">
        <span className="pos-product-name">{product.name}</span>
        <span className="pos-product-bottom">
          <strong>{formatRp(product.price)}</strong>
          <span className="pos-product-add" aria-hidden="true">
            <i className="material-symbols-outlined">add</i>
          </span>
        </span>
      </span>
    </button>
  );
}
