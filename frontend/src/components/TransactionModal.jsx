import { useEffect, useState } from "react";
import { X } from "lucide-react";

const blank = {
  title: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: new Date().toISOString().slice(0, 10),
  note: "",
};
const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Salary",
  "Freelance",
  "Other",
];
export default function TransactionModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial
      ? { ...initial, date: new Date(initial.date).toISOString().slice(0, 10) }
      : blank,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal-card">
        <div className="modal-head">
          <div>
            <span className="eyebrow">TRANSACTION</span>
            <h3>{initial ? "Edit transaction" : "Add a transaction"}</h3>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <form onSubmit={submit} className="transaction-form">
          <div className="type-switch">
            <button
              type="button"
              className={form.type === "expense" ? "selected expense" : ""}
              onClick={() =>
                setForm({ ...form, type: "expense", category: "Food" })
              }
            >
              Expense
            </button>
            <button
              type="button"
              className={form.type === "income" ? "selected income" : ""}
              onClick={() =>
                setForm({ ...form, type: "income", category: "Salary" })
              }
            >
              Income
            </button>
          </div>
          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={update}
              placeholder="e.g. Grocery shopping"
              required
              maxLength="80"
            />
          </label>
          <div className="form-grid">
            <label>
              Amount (₹)
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={update}
                placeholder="0.00"
                required
              />
            </label>
            <label>
              Category
              <select name="category" value={form.category} onChange={update}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Date
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={update}
              required
            />
          </label>
          <label>
            Note <span className="optional">(optional)</span>
            <textarea
              name="note"
              value={form.note}
              onChange={update}
              rows="2"
              placeholder="Add a note…"
              maxLength="250"
            />
          </label>
          {error && <div className="error-box">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-btn" disabled={busy}>
              {busy ? "Saving…" : initial ? "Save changes" : "Add transaction"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
