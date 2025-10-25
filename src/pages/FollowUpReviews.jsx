import React, { useEffect, useMemo, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from "recharts";

// ---- Helpers
const pct = (num, den) => (den ? Math.round((num / den) * 100) : 0);
const fmtDate = (s) => new Date(s).toLocaleDateString();

// ---- Mock API (replace with your real endpoints)
async function apiGetKPIs(params) {
  // Replace with: const r = await fetch(`/api/reviews/kpis?${new URLSearchParams(params)}`);
  // return r.json();
  const totalJobs = 184;
  const requestsSent = 160;
  const completed = 92;
  const avgRating = 4.6;
  const ratingTrend = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (11 - i));
    return { day: d.toISOString().slice(0, 10), avg: +(4.2 + Math.random() * 0.6).toFixed(2) };
  });
  const status = [
    { name: "Completed", value: completed },
    { name: "Sent", value: requestsSent - completed - 10 },
    { name: "Bounced", value: 10 },
    { name: "No Response", value: totalJobs - requestsSent },
  ];
  return {
    totalJobs, requestsSent, completed, avgRating, ratingTrend, status,
  };
}

async function apiGetLog(params) {
  // Replace with: const r = await fetch(`/api/reviews/log?${new URLSearchParams(params)}`);
  // return r.json();
  const channels = ["sms", "email"];
  const statuses = ["sent", "completed", "bounced", "no_response"];
  const sample = Array.from({ length: 40 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - Math.floor(Math.random() * 20));
    const st = statuses[Math.floor(Math.random() * statuses.length)];
    return {
      id: `rev_${i}`,
      date: d.toISOString(),
      customer: ["Alice P.", "Juan R.", "Mina K.", "Dev S.", "Logan T."][i % 5],
      jobId: `JOB-${1000 + i}`,
      channel: channels[Math.floor(Math.random() * channels.length)],
      status: st,
      rating: st === "completed" ? (3 + Math.floor(Math.random() * 3)) : null,
      link: "https://example.com/review/JOB-1234",
    };
  });
  return sample;
}

// ---- Components
function KPICard({ label, value, sub }) {
  return (
    <div className="kpi-card">
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

function StatusBar({ data }) {
  // Map to stacked bar-friendly data
  const row = data.reduce((acc, s) => ({ ...acc, [s.name]: s.value }), { name: "Status" });
  const colors = {
    Completed: "#16a34a",
    Sent: "#3b82f6",
    Bounced: "#f59e0b",
    "No Response": "#9ca3af",
  };
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={[row]} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" tick={false} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        {Object.keys(row).filter(k => k !== "name").map((k) => (
          <Bar key={k} dataKey={k} stackId="a" fill={colors[k] || "#64748b"} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

function RatingTrend({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} />
        <YAxis domain={[0, 5]} ticks={[0,1,2,3,4,5]} />
        <Tooltip labelFormatter={(l) => fmtDate(l)} />
        <Line type="monotone" dataKey="avg" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function LogFilters({ filters, setFilters }) {
  return (
    <div className="filters">
      <select
        value={filters.channel}
        onChange={(e) => setFilters(f => ({ ...f, channel: e.target.value }))}
      >
        <option value="">All channels</option>
        <option value="sms">SMS</option>
        <option value="email">Email</option>
      </select>
      <select
        value={filters.status}
        onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
      >
        <option value="">All statuses</option>
        <option value="sent">Sent</option>
        <option value="completed">Completed</option>
        <option value="bounced">Bounced</option>
        <option value="no_response">No Response</option>
      </select>
      <input
        type="text"
        placeholder="Search customer or job…"
        value={filters.q}
        onChange={(e) => setFilters(f => ({ ...f, q: e.target.value }))}
      />
    </div>
  );
}

function LogTable({ items }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Customer</th>
            <th>Job</th>
            <th>Channel</th>
            <th>Status</th>
            <th>Rating</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td>{fmtDate(r.date)}</td>
              <td>{r.customer}</td>
              <td>{r.jobId}</td>
              <td className="cap">{r.channel}</td>
              <td className={`badge badge-${r.status}`}>{r.status.replace("_", " ")}</td>
              <td>{r.rating ?? "-"}</td>
              <td><a href={r.link} target="_blank" rel="noreferrer">open</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Main Page
export default function FollowUpReviews() {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [log, setLog] = useState([]);
  const [filters, setFilters] = useState({ channel: "", status: "", q: "" });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [k, l] = await Promise.all([apiGetKPIs({}), apiGetLog({})]);
      setKpis(k);
      setLog(l);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    return log.filter((r) => {
      if (filters.channel && r.channel !== filters.channel) return false;
      if (filters.status && r.status !== filters.status) return false;
      const q = filters.q.trim().toLowerCase();
      if (q && !(r.customer.toLowerCase().includes(q) || r.jobId.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [log, filters]);

  if (loading || !kpis) return <div className="page"><h2>Follow-Up & Reviews</h2><div>Loading…</div></div>;

  const reviewRatePct = pct(kpis.completed, kpis.totalJobs);
  const responseRatePct = pct(kpis.completed, kpis.requestsSent);

  return (
    <div className="page">
      <h2>Follow-Up & Reviews</h2>

      <section className="kpi-grid">
        <KPICard label="% jobs with reviews" value={`${reviewRatePct}%`} sub={`${kpis.completed}/${kpis.totalJobs} jobs`} />
        <KPICard label="Average rating" value={kpis.avgRating.toFixed(2)} sub="last 14 days" />
        <KPICard label="Requests sent" value={kpis.requestsSent} sub="last 30 days" />
        <KPICard label="Response rate" value={`${responseRatePct}%`} sub={`completed / sent`} />
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-title">Average Star Rating (trend)</div>
          <RatingTrend data={kpis.ratingTrend} />
        </div>
        <div className="card">
          <div className="card-title">Review Request Status</div>
          <StatusBar data={kpis.status} />
        </div>
      </section>

      <section className="card">
        <div className="card-title-row">
          <div className="card-title">Follow-Up Log</div>
          <LogFilters filters={filters} setFilters={setFilters} />
        </div>
        <LogTable items={filtered} />
      </section>
    </div>
  );
}