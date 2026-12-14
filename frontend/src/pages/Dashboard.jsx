import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Pencil,
  Trash2,
  LogOut,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import TransactionModal from "../components/TransactionModal";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
const COLORS = [
  "#7667e8",
  "#36a98b",
  "#e7a34c",
  "#e27683",
  "#62a7c7",
  "#9b83c9",
  "#9aa5b5",
];
export default function Dashboard() {
  const { user, logout } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setError("");
    try {
      const data = await api("/transactions");
      setTransactions(data.transactions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const totals = useMemo(
    () =>
      transactions.reduce(
        (a, t) => {
          a[t.type] += t.amount;
          return a;
        },
        { income: 0, expense: 0 },
      ),
    [transactions],
  );
  const balance = totals.income - totals.expense;
  const filtered = useMemo(
    () =>
      transactions.filter(
        (t) =>
          (filter === "all" || t.type === filter) &&
          `${t.title} ${t.category}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [transactions, filter, search],
  );
  const chartData = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);
  async function saveTransaction(values) {
    if (modal?.transaction)
      await api(`/transactions/${modal.transaction._id}`, {
        method: "PUT",
        body: JSON.stringify(values),
      });
    else
      await api("/transactions", {
        method: "POST",
        body: JSON.stringify(values),
      });
    setModal(null);
    await load();
  }
  async function deleteTransaction(id) {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api(`/transactions/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }
  async function signOut() {
    try {
      await logout();
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <Wallet size={20} />
          </span>{" "}
          myExpense
        </div>
        <div className="side-label">WORKSPACE</div>
        <div className="side-link active">
          <span className="side-dot" /> Overview
        </div>
        <div className="side-bottom">
          <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-meta">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
          <button
            className="icon-btn logout"
            title="Sign out"
            onClick={signOut}
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <span className="eyebrow">YOUR FINANCES</span>
            <h1>
              Good{" "}
              {new Date().getHours() < 12
                ? "morning"
                : new Date().getHours() < 17
                  ? "afternoon"
                  : "evening"}
              , {user?.name?.split(" ")[0]} <span className="wave">✦</span>
            </h1>
            <p className="muted">Here’s what’s happening with your money.</p>
          </div>
          <button
            className="primary-btn add-top"
            onClick={() => setModal({ transaction: null })}
          >
            <Plus size={18} /> Add transaction
          </button>
        </header>
        {error && <div className="error-banner">{error}</div>}
        <section className="summary-grid">
          <article className="summary-card balance-card">
            <div className="summary-top">
              <span>Total balance</span>
              <span className="summary-icon">
                <Wallet size={18} />
              </span>
            </div>
            <strong>{money(balance)}</strong>
            <small>Income minus expenses</small>
            <div className="balance-decoration" />
          </article>
          <article className="summary-card">
            <div className="summary-top">
              <span>Total income</span>
              <span className="summary-icon green">
                <TrendingUp size={18} />
              </span>
            </div>
            <strong>{money(totals.income)}</strong>
            <small className="positive">
              <ArrowUpRight size={14} /> Money received
            </small>
          </article>
          <article className="summary-card">
            <div className="summary-top">
              <span>Total expenses</span>
              <span className="summary-icon coral">
                <TrendingDown size={18} />
              </span>
            </div>
            <strong>{money(totals.expense)}</strong>
            <small className="negative">
              <ArrowDownRight size={14} /> Money spent
            </small>
          </article>
        </section>
        <section className="content-grid">
          <article className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h2>Transactions</h2>
                <p className="muted">Your recent money activity</p>
              </div>
              <button
                className="text-btn"
                onClick={() => setModal({ transaction: null })}
              >
                + Add new
              </button>
            </div>
            <div className="toolbar">
              <div className="search-box">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transactions"
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>
            </div>
            {loading ? (
              <div className="empty-state">Loading transactions…</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <CalendarDays size={22} />
                </div>
                <strong>No transactions found</strong>
                <span>Add your first income or expense to get started.</span>
                <button
                  className="text-btn"
                  onClick={() => setModal({ transaction: null })}
                >
                  Add a transaction
                </button>
              </div>
            ) : (
              <div className="transaction-list">
                {filtered.map((t) => (
                  <div className="transaction-row" key={t._id}>
                    <div className={`transaction-symbol ${t.type}`}>
                      {t.type === "income" ? (
                        <ArrowDownRight size={18} />
                      ) : (
                        <ArrowUpRight size={18} />
                      )}
                    </div>
                    <div className="transaction-info">
                      <strong>{t.title}</strong>
                      <span>
                        {t.category} ·{" "}
                        {new Date(t.date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <strong
                      className={
                        t.type === "income"
                          ? "amount-positive"
                          : "amount-negative"
                      }
                    >
                      {t.type === "income" ? "+" : "−"}
                      {money(t.amount)}
                    </strong>
                    <div className="row-actions">
                      <button
                        className="icon-btn"
                        title="Edit"
                        onClick={() => setModal({ transaction: t })}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-btn delete-btn"
                        title="Delete"
                        onClick={() => deleteTransaction(t._id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
          <article className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Spending breakdown</h2>
                <p className="muted">Expenses by category</p>
              </div>
            </div>
            {chartData.length ? (
              <>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={3}
                      >
                        {chartData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => money(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="legend">
                  {chartData.slice(0, 6).map((item, i) => (
                    <div key={item.name}>
                      <span>
                        <i style={{ background: COLORS[i % COLORS.length] }} />
                        {item.name}
                      </span>
                      <strong>{money(item.value)}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-chart">
                Your expense categories will appear here.
              </div>
            )}
          </article>
        </section>
        <footer className="dashboard-footer">
          myExpense · Small steps toward better money habits
        </footer>
      </main>
      {modal && (
        <TransactionModal
          initial={modal.transaction}
          onClose={() => setModal(null)}
          onSave={saveTransaction}
        />
      )}
    </div>
  );
}
