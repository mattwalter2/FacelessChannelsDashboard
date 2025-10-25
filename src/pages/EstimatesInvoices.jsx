// src/pages/EstimatesInvoices.jsx
import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../SideBar";
import {
  ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Legend,
} from "recharts";

/* ================= THEME (same palette) ================= */
const THEME = {
  bg: "#0b1220",
  panel: "#0f172a",
  text: "#e5e7eb",
  subtext: "#9ca3af",
  border: "rgba(255,255,255,0.06)",
  glow: "rgba(99,102,241,0.25)",
  accent: "#22d3ee",
  accent2: "#6366f1",
  good: "#22c55e",
  warn: "#f59e0b",
  bad: "#ef4444",
};

/* ================= Mock API (replace with real) ================= */
async function fetchBilling() {
  // KPIs (last 30 days)
  const totals = {
    totalInvoiced: 58210,
    paid: 41780,
    outstanding: 16430,
    avgDaysToPay: 7.9,
  };

  // Cashflow series (issued vs paid)
  const cashflow = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const day = d.toISOString().slice(0, 10);
    const paid = 1200 + Math.floor(Math.random() * 3800);
    const issued = paid + Math.floor(Math.random() * 1400) - 400;
    return { day, paid, issued: Math.max(0, issued) };
  });

  // Latest Estimates
  const estimates = Array.from({ length: 14 }).map((_, i) => {
    const created = new Date(); created.setDate(created.getDate() - i);
    const amt = 450 + Math.floor(Math.random() * 5000);
    const status = ["Sent", "Accepted", "Declined", "Revised"][i % 4];
    return {
      id: `EST-${3200 + i}`,
      createdAt: created.toISOString(),
      customer: ["Smith Co", "Jordan Lee", "Apex Realty", "BlueStone LLC"][i % 4],
      title: ["HVAC Tune-Up", "Panel Upgrade", "Drain Clearing", "Installation"][i % 4],
      amount: amt,
      status,
      expiresAt: new Date(created.getTime() + 1000 * 60 * 60 * 24 * 14).toISOString(),
    };
  });

  // Latest Invoices
  const invoices = Array.from({ length: 16 }).map((_, i) => {
    const issuedAt = new Date(); issuedAt.setDate(issuedAt.getDate() - i);
    const dueAt = new Date(issuedAt); dueAt.setDate(dueAt.getDate() + 14);
    const amount = 350 + Math.floor(Math.random() * 6400);
    const paid = i % 3 !== 0; // ~66% paid
    const paidAt = paid ? new Date(issuedAt.getTime() + 1000 * 60 * 60 * 24 * (2 + (i % 6))) : null;
    const status = paid ? "Paid" : (Date.now() > dueAt ? "Overdue" : "Open");
    return {
      id: `INV-${5100 + i}`,
      customer: ["Smith Co", "Jordan Lee", "Apex Realty", "BlueStone LLC"][i % 4],
      issuedAt: issuedAt.toISOString(),
      dueAt: dueAt.toISOString(),
      amount,
      status,
      paidAt: paidAt?.toISOString() || null,
      balance: paid ? 0 : amount - (i % 2 ? 0 : Math.floor(amount * 0.25)),
    };
  });

  return { totals, cashflow, estimates, invoices };
}

/* ================= Tiny UI ================= */
function Frame({ children, title, subtitle }) {
  return (
    <div className="frame">
      <div className="frame-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <div className="muted">{subtitle}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}
function Card({ title, children, tone = "default" }) {
  return (
    <div className={`card tone-${tone}`}>
      {title && <div className="card-title">{title}</div>}
      <div>{children}</div>
    </div>
  );
}
function KPICard({ label, value }) {
  return (
    <div className="card">
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
    </div>
  );
}

/* ================= Charts ================= */
function CashflowChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="paid" />
        <Line type="monotone" dataKey="issued" />
      </LineChart>
    </ResponsiveContainer>
  );
}
function PaidOutstandingChart({ paid, outstanding }) {
  const data = [{ name: "Invoices", Paid: paid, Outstanding: outstanding }];
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" tick={false} />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Paid" stackId="a" />
        <Bar dataKey="Outstanding" stackId="a" />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ================= Tables ================= */
function EstimatesTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Estimate #</th>
            <th>Customer</th>
            <th>Title</th>
            <th className="right">Amount</th>
            <th>Status</th>
            <th>Expires</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.createdAt).toLocaleDateString()}</td>
              <td>{r.id}</td>
              <td>{r.customer}</td>
              <td>{r.title}</td>
              <td className="right">${r.amount.toLocaleString()}</td>
              <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
              <td>{new Date(r.expiresAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function InvoicesTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Issued</th>
            <th>Invoice #</th>
            <th>Customer</th>
            <th>Due</th>
            <th>Status</th>
            <th className="right">Amount</th>
            <th className="right">Balance</th>
            <th>Paid At</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.issuedAt).toLocaleDateString()}</td>
              <td>{r.id}</td>
              <td>{r.customer}</td>
              <td>{new Date(r.dueAt).toLocaleDateString()}</td>
              <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
              <td className="right">${r.amount.toLocaleString()}</td>
              <td className="right">${r.balance.toLocaleString()}</td>
              <td>{r.paidAt ? new Date(r.paidAt).toLocaleDateString() : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= Main Page ================= */
export default function EstimatesInvoices() {
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState(null);
  const [cashflow, setCashflow] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { totals, cashflow, estimates, invoices } = await fetchBilling();
      setTotals(totals);
      setCashflow(cashflow);
      setEstimates(estimates);
      setInvoices(invoices);
      setLoading(false);
    })();
  }, []);

  const paidPct = useMemo(() => {
    if (!totals) return 0;
    const den = totals.paid + totals.outstanding || 1;
    return Math.round((totals.paid / den) * 100);
  }, [totals]);

  return (
    <div className="page">
      <StyleTag />

      <header className="topbar">
        <div className="brand">
          <div className="dot" />
          <span>NovaSync</span>
        </div>
        <div className="tag">Estimates & Invoicing</div>
      </header>

      <main className="container">
        <Frame title="Billing Overview" subtitle="Generate, track, and collect — fast.">
          {loading && <div className="loading">Loading…</div>}

          {!loading && totals && (
            <>
              {/* KPIs */}
              <section className="kpis">
                <KPICard label="Total Invoiced (30d)" value={`$${totals.totalInvoiced.toLocaleString()}`} />
                <KPICard label="Paid (30d)" value={`$${totals.paid.toLocaleString()}`} />
                <KPICard label="Outstanding (30d)" value={`$${totals.outstanding.toLocaleString()}`} />
                <div className="card tone-accent">
                  <div className="kpi-value">{totals.avgDaysToPay.toFixed(1)}</div>
                  <div className="kpi-label">Avg Days to Pay</div>
                </div>
              </section>

              <section className="grid-2">
                <Card title="Cashflow (Issued vs Paid)">
                  <CashflowChart data={cashflow} />
                </Card>
                <Card title="Paid vs Outstanding">
                  <PaidOutstandingChart paid={totals.paid} outstanding={totals.outstanding} />
                  <div className="muted" style={{ marginTop: 6 }}>
                    Paid share: <strong>{paidPct}%</strong>
                  </div>
                </Card>
              </section>

              <section className="grid-2">
                <Card title="Estimates (Latest)">
                  <EstimatesTable rows={estimates} />
                </Card>
                <Card title="Invoices (Latest)">
                  <InvoicesTable rows={invoices} />
                </Card>
              </section>
            </>
          )}
        </Frame>
      </main>
    </div>
  );
}

/* ================= Embedded Styles ================= */
function StyleTag() {
  const css = `
    :root {
      --bg: ${THEME.bg};
      --panel: ${THEME.panel};
      --text: ${THEME.text};
      --subtext: ${THEME.subtext};
      --border: ${THEME.border};
      --glow: ${THEME.glow};
      --accent: ${THEME.accent};
      --accent2: ${THEME.accent2};
      --good: ${THEME.good};
      --warn: ${THEME.warn};
      --bad: ${THEME.bad};
    }
    * { box-sizing: border-box; }
    html, body, #root { height: 100%; }
    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Inter, Arial, "Apple Color Emoji", "Segoe UI Emoji";
      color: var(--text);
      background:
        radial-gradient(1200px 600px at 10% -10%, rgba(34,211,238,0.08), transparent 40%),
        radial-gradient(1000px 500px at 100% 0%, rgba(99,102,241,0.12), transparent 40%),
        var(--bg);
    }

    .page { display: grid; gap: 24px; min-height: 100%; }

    .topbar {
      position: sticky; top: 0; z-index: 5;
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px 22px;
      background: linear-gradient(180deg, rgba(15,23,42,0.85), rgba(15,23,42,0.60));
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      margin-left: 260px; /* space for sidebar */
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; letter-spacing: 0.2px; }
    .brand .dot {
      width: 12px; height: 12px; border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #fff, var(--accent2));
      box-shadow: 0 0 10px var(--glow);
    }
    .tag {
      color: var(--subtext);
      font-size: 14px;
      padding: 6px 10px;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: linear-gradient(180deg, rgba(99,102,241,0.12), rgba(34,211,238,0.06));
    }

    .container {
      width: 100%;
      max-width: 1200px;
      margin: 0 auto 48px;
      padding: 0 20px;
      display: grid;
      gap: 20px;
      margin-left: 260px; /* sidebar space */
    }

    .frame {
      display: grid; gap: 16px;
      padding: 22px;
      background: linear-gradient(180deg, rgba(15,23,42,0.7), rgba(15,23,42,0.5));
      border: 1px solid var(--border);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06);
    }
    .frame-head { display: flex; justify-content: space-between; align-items: baseline; }
    .frame h2 { margin: 0 0 4px 0; font-size: 22px; font-weight: 700; letter-spacing: 0.2px; }
    .muted { color: var(--subtext); }

    .kpis { display: grid; gap: 12px; grid-template-columns: repeat(4, minmax(0,1fr)); }
    @media (max-width: 920px) { .kpis { grid-template-columns: repeat(2, minmax(0,1fr)); } }
    @media (max-width: 520px) { .kpis { grid-template-columns: 1fr; } }

    .card {
      padding: 16px;
      background: linear-gradient(180deg, rgba(15,23,42,0.95), rgba(15,23,42,0.75));
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow:
        0 8px 24px rgba(2,6,23,0.55),
        inset 0 1px 0 rgba(255,255,255,0.04),
        0 0 0 0.5px rgba(99,102,241,0.08);
      transition: transform 120ms ease, box-shadow 150ms ease, border-color 150ms ease;
    }
    .card:hover {
      transform: translateY(-1px);
      border-color: rgba(99,102,241,0.25);
      box-shadow:
        0 10px 28px rgba(2,6,23,0.6),
        inset 0 1px 0 rgba(255,255,255,0.06),
        0 0 12px rgba(99,102,241,0.12);
    }
    .tone-accent {
      background:
        linear-gradient(180deg, rgba(34,211,238,0.10), rgba(34,211,238,0.04)) ,
        linear-gradient(180deg, rgba(15,23,42,0.95), rgba(15,23,42,0.8));
      border: 1px solid rgba(34,211,238,0.25);
      box-shadow:
        0 10px 26px rgba(34,211,238,0.12),
        inset 0 1px 0 rgba(255,255,255,0.05);
    }
    .card-title { font-size: 14px; color: var(--subtext); margin-bottom: 10px; letter-spacing: 0.35px; }

    .grid-2 { display: grid; gap: 12px; grid-template-columns: repeat(2, minmax(0,1fr)); }
    @media (max-width: 900px) { .grid-2 { grid-template-columns: 1fr; } }

    .kpi-value { font-size: 28px; font-weight: 800; color: #fff; letter-spacing: 0.3px; }
    .kpi-label { color: var(--subtext); font-size: 13px; }

    .table-wrap { overflow: auto; border-radius: 12px; border: 1px solid var(--border); }
    table.log-table { width: 100%; border-collapse: collapse; }
    table.log-table th, table.log-table td {
      padding: 10px 12px; border-bottom: 1px solid var(--border); text-align: left;
    }
    table.log-table thead th {
      font-size: 12px; color: var(--subtext); text-transform: uppercase; letter-spacing: 0.6px;
      background: rgba(255,255,255,0.02);
    }
    .right { text-align: right; }

    .badge {
      padding: 4px 10px; border-radius: 999px; font-size: 12px;
      border: 1px solid var(--border); display: inline-block; text-transform: capitalize;
      background: rgba(255,255,255,0.03);
    }
    .badge-paid { box-shadow: inset 0 0 0 1px rgba(34,197,94,0.35); }
    .badge-open { box-shadow: inset 0 0 0 1px rgba(99,102,241,0.25); }
    .badge-overdue { box-shadow: inset 0 0 0 1px rgba(239,68,68,0.35); }
    .badge-sent { box-shadow: inset 0 0 0 1px rgba(99,102,241,0.25); }
    .badge-accepted { box-shadow: inset 0 0 0 1px rgba(34,197,94,0.35); }
    .badge-declined { box-shadow: inset 0 0 0 1px rgba(239,68,68,0.35); }
    .badge-revised { box-shadow: inset 0 0 0 1px rgba(245,158,11,0.35); }

    .loading { color: var(--subtext); }
  `;
  return <style>{css}</style>;
}