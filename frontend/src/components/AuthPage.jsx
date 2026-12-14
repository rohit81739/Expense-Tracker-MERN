import { useState } from "react";
import { Wallet, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const isRegister = mode === "register";
  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-shell">
      <section className="auth-intro">
        <div className="brand">
          <span className="brand-icon">
            <Wallet size={21} />
          </span>{" "}
          myExpense
        </div>
        <div className="intro-copy">
          <span className="eyebrow">YOUR MONEY, IN FOCUS</span>
          <h1>
            Make every
            <br />
            <em>rupee count.</em>
          </h1>
          <p>
            A calmer, clearer way to understand your spending, build better
            habits and stay on top of your money.
          </p>
          <div className="intro-points">
            <span>
              <ShieldCheck size={17} /> Your own private account
            </span>
            <span>
              <ShieldCheck size={17} /> Simple income & expense tracking
            </span>
          </div>
        </div>
        <div className="intro-footer">A little clarity goes a long way.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand">
            <span className="brand-icon">
              <Wallet size={20} />
            </span>{" "}
            myExpense
          </div>
          <span className="eyebrow">
            {isRegister ? "GET STARTED" : "WELCOME BACK"}
          </span>
          <h2>
            {isRegister ? "Create your account" : "Sign in to myExpense"}
          </h2>
          <p className="muted">
            {isRegister
              ? "Start keeping your money organised."
              : "Your personal finance dashboard is waiting."}
          </p>
          <div className="auth-tabs">
            <button
              className={!isRegister ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Sign in
            </button>
            <button
              className={isRegister ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Create account
            </button>
          </div>
          <form onSubmit={submit} className="auth-form">
            {isRegister && (
              <label>
                Full name
                <input
                  name="name"
                  value={form.name}
                  onChange={update}
                  placeholder="Your name"
                  required
                  maxLength="60"
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={update}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={update}
                placeholder="At least 6 characters"
                minLength="6"
                required
              />
            </label>
            {error && <div className="error-box">{error}</div>}
            <button className="primary-btn" disabled={busy}>
              {busy
                ? "Please wait…"
                : isRegister
                  ? "Create account"
                  : "Sign in"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to myExpense?"}{" "}
            <button
              onClick={() => {
                setMode(isRegister ? "login" : "register");
                setError("");
              }}
            >
              {isRegister ? "Sign in" : "Create an account"}
            </button>
          </p>
          <p className="secure-note">
            <ShieldCheck size={14} /> Your account is private and
            password-protected.
          </p>
        </div>
      </section>
    </main>
  );
}
