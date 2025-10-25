import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "./MainDashboard.css"; // ⬅️ use the new stylesheet

/* ============================
   Demo data (swap with your API)
   ============================ */

// High-level KPIs across all channels
const KPIS = {
  channelsManaged: 6,
  uploadsThisWeek: 22,
  totalViews28d: 1284000,
  totalSubsGained28d: 18450,
};

// 14-day rollup for views/subs (change granularity as needed)
const ROLLUP = [
  { day: "Oct 12", views: 62000, subs: 820 },
  { day: "Oct 13", views: 54000, subs: 740 },
  { day: "Oct 14", views: 71000, subs: 920 },
  { day: "Oct 15", views: 90500, subs: 1150 },
  { day: "Oct 16", views: 101000, subs: 1260 },
  { day: "Oct 17", views: 87000, subs: 970 },
  { day: "Oct 18", views: 99000, subs: 1180 },
  { day: "Oct 19", views: 112000, subs: 1410 },
  { day: "Oct 20", views: 98000, subs: 1100 },
  { day: "Oct 21", views: 94000, subs: 1020 },
  { day: "Oct 22", views: 105000, subs: 1290 },
  { day: "Oct 23", views: 97000, subs: 980 },
  { day: "Oct 24", views: 118000, subs: 1520 },
  { day: "Oct 25", views: 124500, subs: 1618 },
];

// Which concepts/types are winning (aggregate across channels)
const TYPES = [
  { type: "Dashcam Close Calls", views: 385000, ctr: 7.8, avgViewSec: 42, rpm: 1.85 },
  { type: "Ring Cam Comedy", views: 312000, ctr: 6.9, avgViewSec: 38, rpm: 1.40 },
  { type: "Drone Disasters", views: 228000, ctr: 5.4, avgViewSec: 36, rpm: 1.95 },
  { type: "Cute Animal", views: 212000, ctr: 8.6, avgViewSec: 33, rpm: 1.10 },
  { type: "Weather & Storms", views: 147000, ctr: 5.1, avgViewSec: 31, rpm: 2.05 },
];

// Upcoming uploads/schedule (what’s going up & when)
const SCHEDULE = [
  { id: 1, datetime: "Oct 25, 3:00 PM", channel: "DashDrama", title: "Dashcam: Deer bolts across highway", type: "Dashcam Close Calls", status: "Scheduled" },
  { id: 2, datetime: "Oct 25, 6:00 PM", channel: "RingLOL", title: "Ring Doorbell: Pizza thief dog returns… with friends", type: "Ring Cam Comedy", status: "Scheduled" },
  { id: 3, datetime: "Oct 26, 10:00 AM", channel: "AeroFails", title: "Drone loses power over river—last-second save", type: "Drone Disasters", status: "Editing" },
  { id: 4, datetime: "Oct 26, 1:00 PM", channel: "CritterCam", title: "Golden retriever opens fridge, brings soda", type: "Cute Animal", status: "Thumbnail" },
  { id: 5, datetime: "Oct 26, 7:30 PM", channel: "StormSight", title: "Microburst tears roof off shed (caught on cam)", type: "Weather & Storms", status: "Title/SEO" },
  { id: 6, datetime: "Oct 27, 11:00 AM", channel: "DashDrama", title: "Truck tire blowout sparks near-miss pileup", type: "Dashcam Close Calls", status: "Idea" },
];

// Per-channel quick stats (optionally fetch from your backend)
const CHANNELS = [
  { name: "DashDrama", views28d: 520000, subs28d: 7400, uploads7d: 6 },
  { name: "RingLOL", views28d: 310000, subs28d: 5200, uploads7d: 5 },
  { name: "AeroFails", views28d: 160000, subs28d: 2100, uploads7d: 3 },
  { name: "CritterCam", views28d: 190000, subs28d: 2900, uploads7d: 4 },
  { name: "StormSight", views28d: 82000, subs28d: 650, uploads7d: 2 },
  { name: "CityWatch", views28d: 42000, subs28d: 200, uploads7d: 2 },
];

/* ===============
   Tiny UI helpers
   =============== */
function Card({ title, children, right }) {
  return (
    <div className="card">
      {(title || right) && (
        <div className="card-title-row">
          {title && <div className="card-title">{title}</div>}
          {right && <div>{right}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

function Stat({ label, value, suffix = "" }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {typeof value === "number" ? value.toLocaleString() : value}
        {suffix}
      </div>
    </div>
  );
}

/* =============
   Main Dashboard
   ============= */
export default function Dashboard() {
  // Build a pie dataset from TYPES (share of views by type)
  const pieData = TYPES.map((t) => ({ name: t.type, value: t.views }));
  const pieColors = ["#111827", "#2563eb", "#06b6d4", "#e11d48", "#f59e0b"];

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1 className="h1">Faceless YouTube — Manager Dashboard</h1>
          <div className="muted">Last 28 days • All managed channels</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => alert("Syncing analytics…")}>Sync</button>
          <button className="btn btn-primary" onClick={() => alert("Export CSV coming soon")}>Export CSV</button>
        </div>
      </header>

      <main className="container">
        {/* KPI Cards */}
        <section className="grid grid-4">
          <Card><Stat label="Channels Managed" value={KPIS.channelsManaged} /></Card>
          <Card><Stat label="Uploads This Week" value={KPIS.uploadsThisWeek} /></Card>
          <Card><Stat label="Views (28d)" value={KPIS.totalViews28d} /></Card>
          <Card><Stat label="Subs Gained (28d)" value={KPIS.totalSubsGained28d} /></Card>
        </section>

        {/* Performance over time */}
        <section className="grid grid-2">
          <Card title="Daily Views (last 14 days)">
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={ROLLUP}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="views" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Daily Subs (last 14 days)">
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={ROLLUP}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="subs" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>

        {/* What types perform best */}
        <section className="grid grid-2">
          <Card title="Top Video Types by Views" right={<span className="muted">28d share</span>}>
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={pieColors[i % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => v.toLocaleString()} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th className="right">Views</th>
                    <th className="right">CTR</th>
                    <th className="right">Avg View</th>
                    <th className="right">RPM</th>
                  </tr>
                </thead>
                <tbody>
                  {TYPES.map((t, i) => (
                    <tr key={i}>
                      <td>{t.type}</td>
                      <td className="right">{t.views.toLocaleString()}</td>
                      <td className="right">{t.ctr.toFixed(1)}%</td>
                      <td className="right">{t.avgViewSec}s</td>
                      <td className="right">${t.rpm.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Channels quick comparison */}
          <Card title="Channels (28d quick view)">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th className="right">Views</th>
                    <th className="right">Subs</th>
                    <th className="right">Uploads (7d)</th>
                  </tr>
                </thead>
                <tbody>
                  {CHANNELS.map((c, i) => (
                    <tr key={i}>
                      <td>{c.name}</td>
                      <td className="right">{c.views28d.toLocaleString()}</td>
                      <td className="right">{c.subs28d.toLocaleString()}</td>
                      <td className="right">{c.uploads7d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        {/* What videos are going up & when */}
        <section className="grid">
          <Card title="Content Schedule (next 48 hours)">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date/Time</th>
                    <th>Channel</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th className="right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {SCHEDULE.map((v) => (
                    <tr key={v.id}>
                      <td>{v.datetime}</td>
                      <td>{v.channel}</td>
                      <td>{v.title}</td>
                      <td>{v.type}</td>
                      <td className="right">{v.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button className="btn" onClick={() => alert("New upload flow…")}>+ New Upload</button>
              <button className="btn" onClick={() => alert("Bulk scheduler…")}>Bulk Schedule</button>
              <button className="btn" onClick={() => alert("Template library…")}>Templates</button>
            </div>
          </Card>
        </section>

        {/* Recent production changes */}
        <section className="grid">
          <Card title="Production Activity (last 24h)">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Channel</th>
                    <th>Change</th>
                    <th>Video</th>
                    <th className="right">By</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { t: "09:14", ch: "DashDrama", chg: "Thumbnail updated (A/B Test B)", v: "Deer bolts across highway", by: "Matthew" },
                    { t: "10:02", ch: "RingLOL", chg: "Title tweak for CTR", v: "Pizza thief dog returns…", by: "Matthew" },
                    { t: "10:37", ch: "AeroFails", chg: "Scheduled upload", v: "Drone loses power over river", by: "Matthew" },
                    { t: "12:25", ch: "CritterCam", chg: "Added 3 tags", v: "Golden retriever brings soda", by: "Matthew" },
                    { t: "14:03", ch: "StormSight", chg: "Description SEO pass", v: "Microburst tears roof", by: "Matthew" },
                  ].map((r, i) => (
                    <tr key={i}>
                      <td>{r.t}</td>
                      <td>{r.ch}</td>
                      <td>{r.chg}</td>
                      <td>{r.v}</td>
                      <td className="right">{r.by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}