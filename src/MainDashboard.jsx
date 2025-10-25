import React from "react";
import { useNavigate } from "react-router-dom";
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
} from "recharts";
import "./App.css";

// ----- Demo data (swap with your API later) -----
const KPIS = {
  callsAnswered: 185,
  missedCallsCaptured: 72,
  jobsBooked: 36,
  revenueAttributed: 22400,
};

const WEEKLY = [
  { day: "Mon", jobs: 3, revenue: 1200 },
  { day: "Tue", jobs: 6, revenue: 2600 },
  { day: "Wed", jobs: 5, revenue: 2100 },
  { day: "Thu", jobs: 8, revenue: 4400 },
  { day: "Fri", jobs: 7, revenue: 3900 },
  { day: "Sat", jobs: 4, revenue: 1800 },
  { day: "Sun", jobs: 3, revenue: 1400 },
];

const ACTIVITY = [
  { id: 1, time: "09:14", type: "Call", customer: "Jane R.", action: "Booked estimate", value: 180 },
  { id: 2, time: "10:02", type: "Missed→Text", customer: "Mark K.", action: "Follow-up sent", value: 0 },
  { id: 3, time: "10:37", type: "Inbound", customer: "Lead (website)", action: "Qualified", value: 0 },
  { id: 4, time: "12:25", type: "Call", customer: "ACME Corp.", action: "Job scheduled", value: 520 },
  { id: 5, time: "14:03", type: "Reminder", customer: "Laura P.", action: "Confirmed", value: 0 },
];

// ----- Tiny UI helpers -----
function Card({ title, children }) {
  return (
    <div className="card">
      {title && <div className="card-title">{title}</div>}
      <div>{children}</div>
    </div>
  );
}

function Stat({ label, value, prefix = "", suffix = "" }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {prefix}
        {typeof value === "number" ? value.toLocaleString() : value}
        {suffix}
      </div>
    </div>
  );
}

// ----- Dashboard -----
export default function Dashboard() {
  const businessName = "GreenScape Lawn Care";
  const period = "This Week";
  const navigate = useNavigate();

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1 className="h1">{businessName} — Dashboard</h1>
          <div className="muted">{period}</div>
        </div>
        <div className="actions">
          <button className="btn btn-primary" onClick={() => alert("Export coming soon")}>
            Export CSV
          </button>
          <button className="btn" onClick={() => alert("Share link coming soon")}>Share</button>
        </div>
      </header>

      <main className="container">
        {/* KPI Cards */}
        <section className="grid grid-4">
          <Card><Stat label="Calls Answered" value={KPIS.callsAnswered} /></Card>
          <Card><Stat label="Missed Calls Captured" value={KPIS.missedCallsCaptured} /></Card>
          <Card><Stat label="Jobs Booked" value={KPIS.jobsBooked} /></Card>
          <Card><Stat label="Revenue Attributed" value={KPIS.revenueAttributed} prefix="$" /></Card>
        </section>

        {/* Charts */}
        <section className="grid grid-2">
          <Card title="Jobs per Day">
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={WEEKLY}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="jobs" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Revenue per Day">
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={WEEKLY}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>

        {/* Recent Activity */}
        <section className="grid">
          <Card title="Recent Activity">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Customer</th>
                    <th>Action</th>
                    <th className="right">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVITY.map((row) => (
                    <tr key={row.id}>
                      <td>{row.time}</td>
                      <td>{row.type}</td>
                      <td>{row.customer}</td>
                      <td>{row.action}</td>
                      <td className="right">{row.value ? `$${row.value}` : "—"}</td>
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