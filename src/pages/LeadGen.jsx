// LeadGeneration.jsx
import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../SideBar";
import {
  ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Legend,
  PieChart, Pie, Cell,
} from "recharts";

/** ================= THEME (same palette as other pages) ================= */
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

/** ================= Mock API (swap with your endpoints) ================= */
async function apiGetLeadKPIs() {
  // demo numbers
  const leads = 326;
  const qualified = 214;
  const opportunities = 91;
  const won = 38;
  const spend = 1840; // ad spend

  const trend = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const day = d.toISOString().slice(0, 10);
    const l = 12 + Math.floor(Math.random() * 18);
    const q = Math.round(l * (0.62 + Math.random() * 0.15));
    const o = Math.round(q * (0.35 + Math.random() * 0.12));
    const w = Math.round(o * (0.35 + Math.random() * 0.1));
    return { day, leads: l, qualified: q, opps: o, won: w };
  });

  const sources = [
    { name: "Google Ads", value: 124 },
    { name: "Facebook", value: 86 },
    { name: "Organic", value: 64 },
    { name: "Referral", value: 32 },
    { name: "Other", value: 20 },
  ];

  const campaigns = [
    { id: "cmp_1", name: "Brand — Search", leads: 88, cost: 640, cpl: 7.27, conv: "13%" },
    { id: "cmp_2", name: "Service A — Local", leads: 61, cost: 420, cpl: 6.89, conv: "11%" },
    { id: "cmp_3", name: "FB Lookalike 1%", leads: 53, cost: 295, cpl: 5.56, conv: "8%" },
    { id: "cmp_4", name: "How-to Landing", leads: 39, cost: 190, cpl: 4.87, conv: "9%" },
    { id: "cmp_5", name: "Retargeting", leads: 32, cost: 115, cpl: 3.59, conv: "16%" },
  ];

  const recentLeads = Array.from({ length: 24 }).map((_, i) => {
    const created = new Date();
    created.setHours(created.getHours() - i * (1 + (i % 3)));
    const status = ["new", "qualified", "opportunity", "won", "lost"][i % 5];
    return {
      id: `lead_${2000 + i}`,
      createdAt: created.toISOString(),
      name: ["Jordan", "Alex", "Taylor", "Sam", "Casey", "Drew"][i % 6] + " " + ["Lee", "Nguyen", "Garcia", "Patel"][i % 4],
      source: ["Google Ads", "Facebook", "Organic", "Referral"][i % 4],
      email: `lead${2000 + i}@example.com`,
      phone: `***-***-${String(4000 + (i * 39) % 10000).slice(-4)}`,
      status,
      value: [0, 0, 450, 1200, 0][["new","qualified","opportunity","won","lost"].indexOf(status)],
    };
  });

  return { leads, qualified, opportunities, won, spend, trend, sources, campaigns, recentLeads };
}

/** ================= Tiny UI ================= */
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
function KPICard({ label, value, sub }) {
  return (
    <div className="kpi-card card">
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

/** ================= Charts ================= */
function LeadsTrend({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="leads" />
        <Line type="monotone" dataKey="qualified" />
        <Line type="monotone" dataKey="opps" />
        <Line type="monotone" dataKey="won" />
      </LineChart>
    </ResponsiveContainer>
  );
}
function SourcePie({ data }) {
  const COLORS = ["#6366f1", "#22d3ee", "#22c55e", "#f59e0b", "#ef4444"];
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Tooltip />
        <Legend />
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={100}>
          {data.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}
function CampaignBars({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" interval={0} angle={-10} textAnchor="end" height={60} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="leads" />
        <Bar dataKey="cost" />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** ================= Tables ================= */
function LeadsTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Created</th>
            <th>Name</th>
            <th>Source</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Status</th>
            <th className="right">Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.createdAt).toLocaleString()}</td>
              <td>{r.name}</td>
              <td>{r.source}</td>
              <td>{r.email}</td>
              <td>{r.phone}</td>
              <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
              <td className="right">{r.value ? `$${r.value.toLocaleString()}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function CampaignTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Campaign</th>
            <th>Leads</th>
            <th>Cost</th>
            <th>CPL</th>
            <th>Conv%</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.leads}</td>
              <td>${c.cost.toFixed(2)}</td>
              <td>${c.cpl.toFixed(2)}</td>
              <td>{c.conv}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** ================= Main Page ================= */
export default function LeadGeneration() {
  const [loading, setLoading] = useState(true);
  const [kpi, setKpi] = useState(null);
  const [trend, setTrend] = useState([]);
  const [sources, setSources] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { leads, qualified, opportunities, won, spend, trend, sources, campaigns, recentLeads } =
        await apiGetLeadKPIs();
      setKpi({ leads, qualified, opportunities, won, spend });
      setTrend(trend);
      setSources(sources);
      setCampaigns(campaigns);
      setRecent(recentLeads);
      setLoading(false);
    })();
  }, []);

  const convRate = useMemo(() => {
    if (!kpi) return 0;
    return kpi.leads ? Math.round((kpi.won / kpi.leads) * 100) : 0;
  }, [kpi]);

  return (
    <div className="page">
      <StyleTag />

      <header className="topbar">
        <div className="brand">
          <div className="dot" />
          <span>NovaSync</span>
        </div>
        <div className="tag">Lead Generation • Analytics</div>
      </header>

      <main className="container">
        <Frame title="Lead Generation" subtitle="Pipeline, sources, and campaign performance">
          {loading && <div className="loading">Loading…</div>}

          {!loading && kpi && (
            <>
              {/* KPIs */}
              <section className="kpis">
                <KPICard label="Leads (30d)" value={kpi.leads} />
                <KPICard label="Qualified" value={kpi.qualified} />
                <KPICard label="Opportunities" value={kpi.opportunities} />
                <KPICard label="Won" value={kpi.won} />
              </section>

              <section className="kpis" style={{ marginTop: 8 }}>
                <div className="card tone-accent">
                  <div className="kpi-value">${kpi.spend.toLocaleString()}</div>
                  <div className="kpi-label">Ad Spend (30d)</div>
                </div>
                <div className="card">
                  <div className="kpi-value">{convRate}%</div>
                  <div className="kpi-label">Lead → Won Conversion</div>
                </div>
                <div className="card">
                  <div className="kpi-value">
                    {kpi.leads ? `$${(kpi.spend / kpi.leads).toFixed(2)}` : "—"}
                  </div>
                  <div className="kpi-label">CPL (Avg)</div>
                </div>
                <div className="card">
                  <div className="kpi-value">
                    {kpi.won ? `$${(kpi.spend / kpi.won).toFixed(2)}` : "—"}
                  </div>
                  <div className="kpi-label">CAC (Rough)</div>
                </div>
              </section>

              {/* Charts */}
              <section className="grid-2">
                <Card title="Leads Funnel Over Time">
                  <LeadsTrend data={trend} />
                </Card>
                <Card title="Lead Sources (30d)">
                  <SourcePie data={sources} />
                </Card>
              </section>

              <section className="grid-2">
                <Card title="Campaign Performance (Leads & Cost)">
                  <CampaignBars data={campaigns} />
                </Card>
                <Card title="Campaigns (Table)">
                  <CampaignTable rows={campaigns} />
                </Card>
              </section>

              {/* Recent Leads */}
              <section className="card">
                <div className="card-title">Recent Leads</div>
                <LeadsTable rows={recent} />
              </section>
            </>
          )}
        </Frame>
      </main>
    </div>
  );
}

/** ================= Embedded Styles (same family) ================= */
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

    .kpis {
      display: grid; gap: 12px;
      grid-template-columns: repeat(4, minmax(0,1fr));
    }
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

    .kpi-card { display: grid; gap: 6px; }
    .kpi-value { font-size: 28px; font-weight: 800; letter-spacing: 0.3px; color: #fff; }
    .kpi-label { color: var(--subtext); font-size: 13px; }
    .kpi-sub { color: var(--subtext); font-size: 12px; }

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
    .badge-new         { box-shadow: inset 0 0 0 1px rgba(99,102,241,0.25); }
    .badge-qualified   { box-shadow: inset 0 0 0 1px rgba(34,211,238,0.25); }
    .badge-opportunity { box-shadow: inset 0 0 0 1px rgba(245,158,11,0.35); }
    .badge-won         { box-shadow: inset 0 0 0 1px rgba(34,197,94,0.35); }
    .badge-lost        { box-shadow: inset 0 0 0 1px rgba(239,68,68,0.35); }

    .loading { color: var(--subtext); }
  `;
  return <style>{css}</style>;
}