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
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  Users,
  Eye,
  DollarSign,
  Filter,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

/**
 * MainDashboard.jsx — Faceless Channels Overview
 * ---------------------------------------------------------
 * Drop-in dashboard page that fits your existing router (AppShell + <MainDashboard /> index route).
 * Uses TailwindCSS + Recharts + lucide-react (icons). No shadcn dependency required.
 *
 * Replace MOCK with your data loader (Supabase, n8n webhooks, API, etc.).
 */

// -----------------------------
// MOCK DATA (same shape you can hydrate from your back-end)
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
        {
          id: "yt1",
          title: "Dashcam: Deer crosses road—car stops in time",
          url: "https://youtube.com/watch?v=example1",
          views: 126400,
          likes: 9200,
          comments: 430,
          posted: "2025-10-20",
        },
        {
          id: "yt2",
          title: "Ring Cam: Dog rings bell then sprints off with pizza",
          url: "https://youtube.com/watch?v=example2",
          views: 82000,
          likes: 6100,
          comments: 320,
          posted: "2025-10-15",
        },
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
        {
          id: "tt1",
          title: "Storm knocks over construction crane—miss by inches",
          url: "https://tiktok.com/@example/video/1",
          views: 210000,
          likes: 18000,
          comments: 950,
          posted: "2025-10-18",
        },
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
      color: "#a855f7",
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
        {
          id: "ig1",
          title: "Harbor sunset portrait—no filter",
          url: "https://instagram.com/p/example",
          views: 64000,
          likes: 5200,
          comments: 180,
          posted: "2025-10-12",
        },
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
        {
          id: "fv1",
          title: "AMA teaser clip—behind the scenes",
          url: "https://fanvue.com/yourpage",
          views: 17800,
          likes: 1300,
          comments: 210,
          posted: "2025-10-16",
        },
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

// small helpers
const currency = (n) => n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const number = (n) => n.toLocaleString();

// generate stacked dataset across platforms by date
function buildStacked(platforms, metric = "views") {
  // collect all unique dates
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

export default function MainDashboard() {
  const [data, setData] = useState(MOCK);
  const [metric, setMetric] = useState("views"); // views | revenue
  const [range, setRange] = useState("30d"); // 7d | 14d | 30d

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
    // normalize to pct
    const sum = Array.from(bucket.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(bucket.entries()).map(([name, value]) => ({ name, value: Math.round((value / sum) * 100) }));
  }, [platforms]);

  return (
    <div className="px-5 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Faceless Channels Dashboard</h1>
          <p className="text-sm text-muted-foreground">{data.dateRange.from} → {data.dateRange.to}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${metric === "views" ? "bg-black text-white" : "bg-white"}`} onClick={() => setMetric("views")}>
            <Eye className="h-4 w-4" /> Views
          </button>
          <button className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${metric === "revenue" ? "bg-black text-white" : "bg-white"}`} onClick={() => setMetric("revenue")}>
            <DollarSign className="h-4 w-4" /> Revenue
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm">
            <Filter className="h-4 w-4" /> Quick Range: {range}
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm">
            <RefreshCw className="h-4 w-4" /> Sync
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi title="Total Views" value={number(totals.views)} icon={Eye} subtitle="All platforms" />
        <Kpi title="New Subs" value={number(totals.subs)} icon={Users} subtitle="30d" />
        <Kpi title="Revenue" value={currency(totals.revenue)} icon={DollarSign} subtitle="Gross" />
        <Kpi title="Watch Hours" value={number(Math.round(totals.watchHrs))} icon={TrendingUp} subtitle="Estimate" />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="col-span-2 rounded-2xl border p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-medium">{metric === "views" ? "Views" : "Revenue"} by Day (stacked)</h3>
            <LegendInline platforms={platforms} />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer>
              <BarChart data={stacked} margin={{ left: 10, right: 10 }}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v, n) => (metric === "revenue" ? currency(v) : number(v))} />
                {platforms.map((p) => (
                  <Bar key={p.key} dataKey={p.key} stackId="a" fill={p.color} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border p-4">
          <h3 className="mb-2 font-medium">Traffic Sources (combined %)</h3>
          <div className="h-72">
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
          <ul className="mt-2 space-y-1 text-sm">
            {trafficCombined.map((t) => (
              <li key={t.name} className="flex items-center justify-between"><span className="text-muted-foreground">{t.name}</span><span className="font-medium">{t.value}%</span></li>
            ))}
          </ul>
        </div>
      </section>

      {/* Platform Breakouts & Top Content */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {platforms.map((p) => (
          <div key={p.key} className="rounded-2xl border p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded" style={{ background: p.color }} />
                <h3 className="font-medium">{p.label}</h3>
              </div>
              <Link to="#" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">Open <ExternalLink className="h-4 w-4" /></Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniKpi label="Views" value={number(p.kpis.views)} />
              <MiniKpi label="Subs" value={number(p.kpis.subs)} />
              <MiniKpi label="Revenue" value={currency(p.kpis.revenue)} />
              <MiniKpi label="Watch Hrs" value={number(Math.round(p.kpis.watchHrs))} />
            </div>
            <div className="mt-4 h-40 w-full">
              <ResponsiveContainer>
                <LineChart data={p.timeseries} margin={{ left: 10, right: 10 }}>
                  <XAxis dataKey="date" hide />
                  <YAxis hide />
                  <Tooltip formatter={(v, n) => (n === "revenue" ? currency(v) : number(v))} />
                  <Line type="monotone" dataKey="views" stroke={p.color} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4">
              <h4 className="mb-2 text-sm font-medium">Top Content</h4>
              <div className="overflow-hidden rounded-xl border">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Title</th>
                      <th className="px-3 py-2 text-right font-medium">Views</th>
                      <th className="px-3 py-2 text-right font-medium">Likes</th>
                      <th className="px-3 py-2 text-right font-medium">Comments</th>
                      <th className="px-3 py-2 text-right font-medium">Posted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.topContent.map((c) => (
                      <tr key={c.id} className="odd:bg-white even:bg-gray-50">
                        <td className="px-3 py-2">
                          <a href={c.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                            {c.title}
                          </a>
                        </td>
                        <td className="px-3 py-2 text-right font-medium">{number(c.views)}</td>
                        <td className="px-3 py-2 text-right">{number(c.likes)}</td>
                        <td className="px-3 py-2 text-right">{number(c.comments)}</td>
                        <td className="px-3 py-2 text-right">{c.posted}</td>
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

function Kpi({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-2xl border p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {Icon ? <Icon className="h-6 w-6" /> : null}
      </div>
    </div>
  );
}

function MiniKpi({ label, value }) {
  return (
    <div className="rounded-xl border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}

function LegendInline({ platforms }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      {platforms.map((p) => (
        <div key={p.key} className="inline-flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.label}</span>
        </div>
      ))}
    </div>
  );
}
