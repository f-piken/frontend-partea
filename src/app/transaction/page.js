"use client";

import { useEffect, useMemo, useState } from "react";
import { api, currentUser } from "../../lib/useSync";
import Header from "../../components/pos/Header";
import ProductCatalog from "../../components/pos/ProductCatalog";
import CartPanel from "../../components/pos/CartPanel";
import ReceiptModal from "../../components/pos/ReceiptModal";
import ConfirmTransactionModal from "../../components/pos/ConfirmTransactionModal";
import MobileCheckout from "../../components/pos/MobileCheckout";
import { calculateCart, filterProducts } from "../../lib/products";

export default function PosPage() {
  const [search, setSearch] = useState("");
  const [activeOutlet, setActiveOutlet] = useState("");
  const [outlets, setOutlets] = useState(["Outlet Pusat", "Outlet Surabaya"]);
  const [managedProducts, setManagedProducts] = useState(null);
  useEffect(() => {
    try { const selected = localStorage.getItem("partea-active-outlet-v1"); if (selected) setActiveOutlet(selected); const savedOutlets = JSON.parse(localStorage.getItem("partea-master-outlets-v1") || "[]"); if (savedOutlets.length) setOutlets(savedOutlets.map(o => o.name)); } catch {}
    const handleOutletChange = (event) => { if (event.detail?.outlet) { setActiveOutlet(event.detail.outlet); setCart([]); } };
    window.addEventListener("partea:outlet-change", handleOutletChange);
    return () => window.removeEventListener("partea:outlet-change", handleOutletChange);
  }, []);
  useEffect(() => {
    api("menus")
      .then(({ data }) => setManagedProducts(data.filter((m) => m.active)))
      .catch((e) => alert(`Gagal memuat menu: ${e.message}`));
    api("categories").then(({ data }) => setCategories(["Semua", ...data.map((c) => c.name)])).catch(() => {});
    api("outlets").then(({ data }) => setOutlets(data.map((o) => o.name))).catch(() => {});
  }, []);
  const [categories, setCategories] = useState(["Semua"]);
  const [user, setUser] = useState(null);
  const locked = user && user.outlet !== "Semua Outlet";
  useEffect(() => {
    const u = currentUser();
    if (!u) { window.location.href = "/login"; return; }
    setUser(u);
    if (u.outlet !== "Semua Outlet") setActiveOutlet(u.outlet);
    else { const selected = localStorage.getItem("partea-active-outlet-v1"); if (selected) setActiveOutlet(selected); }
  }, []);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState("Dine-in");
  const [paymentMethod, setPaymentMethod] = useState("Tunai");
  const [cashTendered, setCashTendered] = useState("exact");
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [orderNumber, setOrderNumber] = useState(1042);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [historyNotice, setHistoryNotice] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const visibleProducts = useMemo(
    () => { const source = (managedProducts || []).map(m => ({ ...m, badge: "", img: m.img || "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=85" })); const outletProducts = source.filter(p => (p.outlets || ["Outlet Pusat"]).includes(activeOutlet)); return filterProducts(outletProducts, activeCategory, search); },
    [activeCategory, search, managedProducts, activeOutlet]
  );

  const totals = useMemo(() => calculateCart(cart), [cart]);
  const tendered = cashTendered === "exact" ? totals.total : Number(cashTendered || 0);
  const change = paymentMethod === "Tunai" ? Math.max(0, tendered - totals.total) : 0;
  const insufficientCash = paymentMethod === "Tunai" && tendered < totals.total;

  function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      return existing
        ? current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
        : [...current, { ...product, qty: 1 }];
    });
  }

  function addWithdrawal() {
    const amount = Number(withdrawalAmount);
    if (!Number.isSafeInteger(amount) || amount <= 0) return;

    setCart((current) => [
      ...current,
      {
        id: `withdrawal-${Date.now()}`,
        name: "Tarik Tunai",
        price: amount,
        qty: 1,
        category: "Layanan",
        isWithdrawal: true,
      },
    ]);
    setWithdrawalAmount("");
  }

  function updateQty(id, delta) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item)
      .filter((item) => item.qty > 0));
  }

  function completePayment() {
    if (cart.length && !insufficientCash) setConfirmOpen(true);
  }

  function confirmPayment() {
    if (!activeOutlet || activeOutlet === "Semua Outlet") {
      alert("Pilih outlet aktif melalui menu profil sebelum menyelesaikan transaksi.");
      return;
    }
    const createdAt = new Date().toISOString();
    const paidAmount = paymentMethod === "Tunai"
      ? (cashTendered === "exact" ? totals.total : Number(cashTendered || 0))
      : totals.total;
    const transaction = {
      id: `#KS-${Date.now()}`,
      outlet: activeOutlet,
      orderNumber,
      createdAt,
      date: dateKey(new Date(createdAt)),
      type: orderType,
      cashier: user?.name,
      items: cart.map((item) => ({
        name: item.name,
        qty: item.qty,
        price: item.price,
        isWithdrawal: Boolean(item.isWithdrawal),
      })),
      pay: paymentMethod,
      status: "Selesai",
      subtotal: totals.subtotal,
      total: totals.total,
      cashTendered: paidAmount,
      change: paymentMethod === "Tunai" ? change : 0,
    };
    try {
      const existing = JSON.parse(window.localStorage.getItem("partea-pos-transactions-v1") || "[]");
      window.localStorage.setItem("partea-pos-transactions-v1", JSON.stringify([transaction, ...existing.filter((item) => item.id !== transaction.id)]));
    } catch (error) {
      console.error("Gagal menyimpan transaksi", error);
    }
    api(`transactions/${encodeURIComponent(transaction.id)}`, "PUT", transaction)
      .catch((e) => alert(`Transaksi belum tersimpan di server: ${e.message}`));
    setConfirmOpen(false);
    setReceiptOpen(true);
  }

  function startNewOrder() {
    setOrderNumber((current) => current + 1);
    setCart([]);
    setCashTendered("exact");
    setWithdrawalAmount("");
    setPaymentMethod("Tunai");
    setOrderType("Dine-in");
    setReceiptOpen(false);
  }

  return (
    <div className="pos-shell">
      <Header
        search={search}
        onSearchChange={setSearch}
        onShowHistory={() => setHistoryNotice((current) => !current)}
        activeOutlet={activeOutlet}
        outlets={locked ? [user.outlet] : outlets}
        onOutletChange={(value) => { setActiveOutlet(value); setCart([]); localStorage.setItem("partea-active-outlet-v1", value); }}
      />

      {historyNotice && <div className="history-notice">Riwayat transaksi masih berupa tampilan demo.</div>}

      <main className="pos-main">
        <ProductCatalog
          products={visibleProducts}
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onAddProduct={addToCart}
        />

        <CartPanel
          orderNumber={orderNumber}
          cart={cart}
          orderType={orderType}
          onOrderTypeChange={setOrderType}
          onUpdateQty={updateQty}
          onClearCart={() => setCart([])}
          withdrawalAmount={withdrawalAmount}
          onWithdrawalAmountChange={setWithdrawalAmount}
          onAddWithdrawal={addWithdrawal}
          totals={totals}
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          cashTendered={cashTendered}
          onCashTenderedChange={setCashTendered}
          change={change}
          onCheckout={completePayment}
        />
      </main>

      <MobileCheckout
        open={mobileCartOpen}
        onClose={() => setMobileCartOpen((current) => !current)}
        orderNumber={orderNumber}
        cart={cart}
        orderType={orderType}
        onOrderTypeChange={setOrderType}
        onUpdateQty={updateQty}
        onClearCart={() => setCart([])}
        withdrawalAmount={withdrawalAmount}
        onWithdrawalAmountChange={setWithdrawalAmount}
        onAddWithdrawal={addWithdrawal}
        totals={totals}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        onCheckout={completePayment}
        onNewOrder={startNewOrder}
        receiptOpen={receiptOpen}
        cashTendered={cashTendered}
        onCashTenderedChange={setCashTendered}
        change={change}
        insufficientCash={insufficientCash}
      />

      <ConfirmTransactionModal
        open={confirmOpen}
        orderNumber={orderNumber}
        orderType={orderType}
        paymentMethod={paymentMethod}
        cashTendered={cashTendered}
        change={change}
        cart={cart}
        totals={totals}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmPayment}
      />

      <ReceiptModal
        open={receiptOpen}
        orderNumber={orderNumber}
        orderType={orderType}
        paymentMethod={paymentMethod}
        total={totals.total}
        change={change}
        onNewOrder={startNewOrder}
      />
    </div>
  );
}
