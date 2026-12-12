export const formatRp = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export function calculateCart(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  return { subtotal, tax: 0, total: subtotal, totalQty };
}

export function filterProducts(products, category, search) {
  return products.filter((product) => {
    const matchesCategory = category === "Semua" || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });
}
