import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      // fake delay for UX
      await new Promise((r) => setTimeout(r, 250));

      // 🔹 No real auth: just set a demo flag and go
      if (!email || !password) throw new Error("Please enter email and password");
      localStorage.setItem("ns_token", "demo");     // <- mock “logged in”
      localStorage.setItem("ns_email", email.trim());

      nav("/", { replace: true });
    } catch (e) {
      setErr(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="brand">NovaSync</div>
        <h1 className="auth-title">Sign in</h1>

        <form onSubmit={onSubmit} className="auth-form" noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="pwd">
              <input
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              <button
                type="button"
                className="link"
                onClick={() => setShowPwd((s) => !s)}
                aria-label="Toggle password visibility"
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {err && <div className="error">{err}</div>}

          <button type="submit" className="btn btn-primary" disabled={loading} aria-busy={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="muted small">Demo only — no real auth yet.</div>
      </div>
    </div>
  );
}