"use client";

import { useState } from "react";
import { formatRp } from "../../lib/products";

export default function CashWithdrawalSection({ amount, onAmountChange, onAdd, inputId = "cash-withdrawal-amount" }) {
  const [expanded, setExpanded] = useState(false);
  const numericAmount = Number(amount || 0);
  const validAmount = Number.isSafeInteger(numericAmount) && numericAmount > 0;

  function handleAdd() {
    if (!validAmount) return;
    onAdd();
    setExpanded(false);
  }

  return (
    <section className={`cash-withdrawal-box${expanded ? " is-expanded" : ""}`} aria-label="Tarik tunai">
      <button className="cash-withdrawal-toggle" type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
        <span className="cash-withdrawal-toggle-icon material-symbols-outlined" aria-hidden="true">account_balance</span>
        <span className="cash-withdrawal-toggle-copy">
          <strong>Tarik Tunai</strong>
          <small>{expanded ? "Masukkan nominal penarikan" : "Tambahkan tarik tunai jika diperlukan"}</small>
        </span>
        <span className="cash-withdrawal-toggle-action">{expanded ? "Tutup" : "Tambah"}</span>
        <span className="material-symbols-outlined cash-withdrawal-chevron" aria-hidden="true">{expanded ? "expand_less" : "add"}</span>
      </button>
      {expanded && <div className="cash-withdrawal-form">
        <label htmlFor={inputId}>Nominal penarikan</label>
        <div className="cash-withdrawal-input">
          <span>Rp</span>
          <input id={inputId} type="number" min="1" step="1" inputMode="numeric" placeholder="Contoh: 200000" value={amount} onChange={(event) => onAmountChange(event.target.value)} />
        </div>
        <button className="cash-withdrawal-submit" type="button" onClick={handleAdd} disabled={!validAmount}>
          <span className="material-symbols-outlined" aria-hidden="true">add</span>
          Tambahkan {validAmount ? formatRp(numericAmount) : "Tarik Tunai"}
        </button>
      </div>}
    </section>
  );
}
