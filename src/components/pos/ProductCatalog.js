"use client";

import ProductCard from "./ProductCard";

export default function ProductCatalog({
  products,
  categories,
  activeCategory,
  onCategoryChange,
  onAddProduct,
}) {
  return (
    <section className="catalog-section" aria-label="Katalog Menu">
      <div className="catalog-toolbar">
        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              aria-pressed={activeCategory === category}
              className={`category-chip ${activeCategory === category ? "active" : ""}`}
            >
              {category === "Semua" ? "Semua Menu" : category}
            </button>
          ))}
        </div>
        <span className="menu-count">{products.length} menu tersedia</span>
      </div>

      <div className="menu-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAddProduct} />
        ))}
        {!products.length && <p className="empty-menu">Menu tidak ditemukan.</p>}
      </div>
    </section>
  );
}
