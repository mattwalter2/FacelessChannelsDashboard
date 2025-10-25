import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

/**
 * MainDashboard.jsx — Faceless Channels Overview (no Tailwind, no icon libs)
 * -------------------------------------------------------------------------
 * Pure React + inline CSS + Recharts. Easy to drop into your project before
 * you wire up a design system. Swap the MOCK with your data later.
 */

// -----------------------------
// MOCK DATA
// -----------------------------
const MOCK = {
  dateRange: { from: "2025-10-01", to: "2025-10-25" },
  platforms: [
    {
      key: "youtube",
      label: "YouTube",
      color: "#e11d48",
      kpis: { views: 234500, subs: 1750, revenue: 4280.25, watchHrs: 910.4, rpm: 2.15 },
      timeseries: [
        { date: "2025-10-01", views: 4200, revenue: 88 },
        { date: "2025-10-05", views: 7900, revenue: 165 },
        { date: "2025-10-10", views: 26000, revenue: 540 },
        { date: "2025-10-15", views: 52000, revenue: 980 },
        { date: "2025-10-20", views: 82000, revenue: 1380 },
        { date: "2025-10-25", views: 126400, revenue: 2127 },
      ],
      topContent: [
        { id: "yt1", title: "Dashcam: Deer crosses road—car stops in time", url: "https://youtube.com/watch?v=example1", views: 126400, likes: 9200, comments: 430, posted: "2025-10-20" },
        { id: "yt2", title: "Ring Cam: Dog rings bell—dog sprints off with pizza", url: "https://youtube.com/watch?v=example2", views: 82000, likes: 6100, comments: 320, posted: "2025-10-15" },
      ],
      traffic: [
        { name: "Suggested", value: 45 },
        { name: "Search", value: 30 },
        { name: "External", value: 15 },
        { name: "Browse", value: 10 },
      ],
    },
    {
      key: "tiktok",
      label: "TikTok",
      color: "#06b6d4",
      kpis: { views: 410000, subs: 980, revenue: 1250.4, watchHrs: 520.7, rpm: 0.65 },
      timeseries: [
        { date: "2025-10-01", views: 9000, revenue: 10 },
        { date: "2025-10-05", views: 38000, revenue: 45 },
        { date: "2025-10-10", views: 92000, revenue: 130 },
        { date: "2025-10-15", views: 140000, revenue: 420 },
        { date: "2025-10-20", views: 210000, revenue: 820 },
        { date: "2025-10-25", views: 410000, revenue: 1250 },
      ],
      topContent: [
        { id: "tt1", title: "Storm crane collapse—miss by inches", url: "https://tiktok.com/@example/video/1", views: 210000, likes: 18000, comments: 950, posted: "2025-10-18" },
      ],
      traffic: [
        { name: "For You", value: 70 },
        { name: "Profile", value: 10 },
        { name: "Search", value: 15 },
        { name: "External", value: 5 },
      ],
    },
    {
      key: "instagram",
      label: "Instagram",
      color: "#8b5cf6",
      kpis: { views: 98000, subs: 540, revenue: 640.0, watchHrs: 155.2, rpm: 1.05 },
      timeseries: [
        { date: "2025-10-01", views: 1200, revenue: 2 },
        { date: "2025-10-05", views: 8900, revenue: 12 },
        { date: "2025-10-10", views: 18000, revenue: 80 },
        { date: "2025-10-15", views: 35000, revenue: 210 },
        { date: "2025-10-20", views: 64000, revenue: 420 },
        { date: "2025-10-25", views: 98000, revenue: 640 },
      ],
      topContent: [
        { id: "ig1", title: "Harbor sunset portrait—no filter", url: "https://instagram.com/p/example", views: 64000, likes: 5200, comments: 180, posted: "2025-10-12" },
      ],
      traffic: [
        { name: "Explore", value: 40 },
        { name: "Profile", value: 20 },
        { name: "Feed", value: 25 },
        { name: "External", value: 15 },
      ],
    },
    {
      key: "fanvue",
      label: "Fanvue",
      color: "#f59e0b",
      kpis: { views: 22000, subs: 110, revenue: 2140.5, watchHrs: 40.8, rpm: 12.3 },
      timeseries: [
        { date: "2025-10-01", views: 200, revenue: 60 },
        { date: "2025-10-05", views: 2400, revenue: 210 },
        { date: "2025-10-10", views: 7200, revenue: 680 },
        { date: "2025-10-15", views: 12600, revenue: 1180 },
        { date: "2025-10-20", views: 17800, revenue: 1620 },
        { date: "2025-10-25", views: 22000, revenue: 2140 },
      ],
      topContent: [
        { id: "fv1", title: "AMA teaser clip—behind the scenes", url: "https://fanvue.com/yourpage", views: 17800, likes: 1300, comments: 210, posted: "2025-10-16" },
      ],
      traffic: [
        { name: "Direct", value: 55 },
        { name: "Instagram", value: 25 },
        { name: "X", value: 10 },
        { name: "Other", value: 10 },
      ],
    },
  ],
};

// -----------------------------
// Helpers
// -----------------------------
const currency = (n) => n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const number = (n) => n.toLocaleString();

function buildStacked(platforms, metric = "views") {
  const dates = Array.from(new Set(platforms.flatMap((p) => p.timeseries.map((t) => t.date)))).sort();
  return dates.map((date) => {
    const row = { date };
    platforms.forEach((p) => {
      const hit = p.timeseries.find((t) => t.date === date);
      row[p.key] = hit ? hit[metric] : 0;
    });
    row.total = platforms.reduce((acc, p) => acc + (row[p.key] || 0), 0);
    return row;
  });
}

// -----------------------------
// Minimal inline styles (feel free to move into App.css)
// -----------------------------
const S = {
  page: { padding: "24px", display: "flex", flexDirection: "column", gap: 16 },
  headerRow: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 },
  titleWrap: {},
  title: { fontSize: 22, fontWeight: 600, margin: 0 },
  subtitle: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  btnRow: { display: "flex", alignItems: "center", gap: 8 },
  btn: { border: "1px solid #d1d5db", padding: "8px 12px", borderRadius: 10, background: "#fff", cursor: "pointer", fontSize: 13 },
  btnActive: { background: "#111827", color: "#fff" },
  grid: (cols = 4) => ({ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 12 }),
  card: { border: "1px solid #e5e7eb", borderRadius: 14, padding: 16, background: "#fff" },
  kpiTitle: { fontSize: 12, color: "#6b7280", margin: 0 },
  kpiValue: { fontSize: 24, fontWeight: 700, margin: "6px 0 0 0" },
  kpiSub: { fontSize: 11, color: "#6b7280", marginTop: 4 },
  sectionTitleRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  legend: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, fontSize: 12, color: "#6b7280" },
  dot: (color) => ({ width: 10, height: 10, borderRadius: 6, display: "inline-block", background: color }),
  tableWrap: { overflow: "hidden", border: "1px solid #e5e7eb", borderRadius: 12 },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { textAlign: "left", background: "#f9fafb", padding: "8px 10px", borderBottom: "1px solid #e5e7eb", fontWeight: 600 },
  td: { padding: "8px 10px", borderBottom: "1px solid #f3f4f6" },
  right: { textAlign: "right" },
};

export default function MainDashboard() {
  const [data] = useState(MOCK);
  const [metric, setMetric] = useState("views"); // views | revenue
  const [range, setRange] = useState("30d"); // 7d | 14d | 30d (stub)

  const platforms = data.platforms;

  const totals = useMemo(() => {
    return platforms.reduce(
      (acc, p) => {
        acc.views += p.kpis.views;
        acc.subs += p.kpis.subs;
        acc.revenue += p.kpis.revenue;
        acc.watchHrs += p.kpis.watchHrs;
        return acc;
      },
      { views: 0, subs: 0, revenue: 0, watchHrs: 0 }
    );
  }, [platforms]);

  const stackedViews = useMemo(() => buildStacked(platforms, "views"), [platforms]);
  const stackedRevenue = useMemo(() => buildStacked(platforms, "revenue"), [platforms]);
  const stacked = metric === "views" ? stackedViews : stackedRevenue;

  const trafficCombined = useMemo(() => {
    const bucket = new Map();
    platforms.forEach((p) => {
      p.traffic.forEach(({ name, value }) => {
        bucket.set(name, (bucket.get(name) || 0) + value);
      });
    });
    const sum = Array.from(bucket.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(bucket.entries()).map(([name, value]) => ({ name, value: Math.round((value / sum) * 100) }));
  }, [platforms]);

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.headerRow}>
        <div style={S.titleWrap}>
          <h1 style={S.title}>Faceless Channels Dashboard</h1>
          <div style={S.subtitle}>{data.dateRange.from} → {data.dateRange.to}</div>
        </div>
        <div style={S.btnRow}>
          <button style={{ ...S.btn, ...(metric === "views" ? S.btnActive : null) }} onClick={() => setMetric("views")}>Views</button>
          <button style={{ ...S.btn, ...(metric === "revenue" ? S.btnActive : null) }} onClick={() => setMetric("revenue")}>Revenue</button>
          <button style={S.btn}>Quick Range: {range}</button>
          <button style={S.btn}>Sync</button>
        </div>
      </div>

      {/* KPI Row */}
      <section style={S.grid(4)}>
        <Kpi title="Total Views" value={number(totals.views)} subtitle="All platforms" />
        <Kpi title="New Subs" value={number(totals.subs)} subtitle="30d" />
        <Kpi title="Revenue" value={currency(totals.revenue)} subtitle="Gross" />
        <Kpi title="Watch Hours" value={number(Math.round(totals.watchHrs))} subtitle="Estimate" />
      </section>

      {/* Charts */}
      <section style={S.grid(3)}>
        <div style={{ ...S.card, gridColumn: "span 2" }}>
          <div style={S.sectionTitleRow}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{metric === "views" ? "Views" : "Revenue"} by Day (stacked)</h3>
            <LegendInline platforms={platforms} />
          </div>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={stacked} margin={{ left: 10, right: 10 }}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => (metric === "revenue" ? currency(v) : number(v))} />
                {platforms.map((p) => (
                  <Bar key={p.key} dataKey={p.key} stackId="a" fill={p.color} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={S.card}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Traffic Sources (combined %)</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={trafficCombined} dataKey="value" nameKey="name" outerRadius={90}>
                  {trafficCombined.map((_, idx) => (
                    <Cell key={idx} fill={["#111827", "#4f46e5", "#06b6d4", "#e11d48", "#f59e0b", "#10b981"][idx % 6]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {trafficCombined.map((t) => (
              <li key={t.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13, paddingTop: 4 }}>
                <span style={{ color: "#6b7280" }}>{t.name}</span>
                <span style={{ fontWeight: 600 }}>{t.value}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Platform Breakouts & Top Content */}
      <section style={S.grid(2)}>
        {platforms.map((p) => (
          <div key={p.key} style={S.card}>
            <div style={S.sectionTitleRow}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={S.dot(p.color)} />
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{p.label}</h3>
              </div>
              <Link to="#" style={{ fontSize: 13, color: "#1d4ed8", textDecoration: "none" }}>Open ↗</Link>
            </div>

            <div style={S.grid(4)}>
              <MiniKpi label="Views" value={number(p.kpis.views)} />
              <MiniKpi label="Subs" value={number(p.kpis.subs)} />
              <MiniKpi label="Revenue" value={currency(p.kpis.revenue)} />
              <MiniKpi label="Watch Hrs" value={number(Math.round(p.kpis.watchHrs))} />
            </div>

            <div style={{ width: "100%", height: 160, marginTop: 12 }}>
              <ResponsiveContainer>
                <LineChart data={p.timeseries} margin={{ left: 10, right: 10 }}>
                  <XAxis dataKey="date" hide />
                  <YAxis hide />
                  <Tooltip formatter={(v, n) => (n === "revenue" ? currency(v) : number(v))} />
                  <Line type="monotone" dataKey="views" stroke={p.color} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ marginTop: 12 }}>
              <h4 style={{ margin: "0 0 8px 0", fontSize: 13, fontWeight: 600 }}>Top Content</h4>
              <div style={S.tableWrap}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      <th style={S.th}>Title</th>
                      <th style={{ ...S.th, ...S.right }}>Views</th>
                      <th style={{ ...S.th, ...S.right }}>Likes</th>
                      <th style={{ ...S.th, ...S.right }}>Comments</th>
                      <th style={{ ...S.th, ...S.right }}>Posted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.topContent.map((c, idx) => (
                      <tr key={c.id} style={{ background: idx % 2 === 0 ? "#fff" : "#f9fafb" }}>
                        <td style={S.td}>
                          <a href={c.url} target="_blank" rel="noreferrer" style={{ color: "#1d4ed8", textDecoration: "none" }}>{c.title}</a>
                        </td>
                        <td style={{ ...S.td, ...S.right, fontWeight: 600 }}>{number(c.views)}</td>
                        <td style={{ ...S.td, ...S.right }}>{number(c.likes)}</td>
                        <td style={{ ...S.td, ...S.right }}>{number(c.comments)}</td>
                        <td style={{ ...S.td, ...S.right }}>{c.posted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function Kpi({ title, value, subtitle }) {
  return (
    <div style={S.card}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={S.kpiTitle}>{title}</p>
          <p style={S.kpiValue}>{value}</p>
          {subtitle ? <p style={S.kpiSub}>{subtitle}</p> : null}
        </div>
      </div>
    </div>
  );
}

function MiniKpi({ label, value }) {
  return (
    <div style={{ ...S.card, padding: 12 }}>
      <p style={{ ...S.kpiTitle, fontSize: 11 }}>{label}</p>
      <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{value}</p>
    </div>
  );
}

function LegendInline({ platforms }) {
  return (
    <div style={S.legend}>
      {platforms.map((p) => (
        <div key={p.key} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={S.dot(p.color)} />
          <span>{p.label}</span>
        </div>
      ))}
    </div>
  );
}
