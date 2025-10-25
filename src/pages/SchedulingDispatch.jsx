// SchedulingDispatch.jsx
import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../SideBar";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from "recharts";

/** ================= THEME ================= */
const THEME = {
  bg: "#0b1220",           // page background
  panel: "#0f172a",        // card background
  text: "#e5e7eb",         // text
  subtext: "#9ca3af",      // muted text
  border: "rgba(255,255,255,0.06)",
  glow: "rgba(99,102,241,0.25)", // indigo glow
  accent: "#22d3ee",       // cyan
  accent2: "#6366f1",      // indigo
  good: "#22c55e",         // green
  warn: "#f59e0b",         // amber
  bad: "#ef4444",          // red
};

/** ================= Utils ================= */
const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

const startOfWeek = (base = new Date()) => {
  const d = new Date(base);
  const day = d.getDay(); // 0 Sun ... 6 Sat
  const diff = (day + 6) % 7; // Monday start
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** ================= Mock APIs (replace with real) ================= */
async function apiGetKPIs() {
  const jobsScheduled = 58;
  const onTimePct = 92;
  const cancellations = 5;
  const remindersSent = 134;

  const trend = Array.from({ length: 8 }).map((_, i) => ({
    week: `W${i + 1}`,
    jobs: 30 + Math.floor(Math.random() * 25),
  }));

  return { jobsScheduled, onTimePct, cancellations, remindersSent, trend };
}

async function apiGetWeekSchedule({ from }) {
  const techs = ["Ava", "Marco", "Priya", "Jordan"];
  const statuses = ["scheduled", "enroute", "completed", "canceled"];
  const types = ["HVAC Tune-Up", "Drain Clearing", "Panel Upgrade", "Leak Repair", "Install", "Inspection"];

  const monday = startOfWeek(from);
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(monday, i).toISOString());

  const rows = techs.map((name) => {
    const days = weekDays.map((dayISO) => {
      const jobsCount = Math.random() > 0.6 ? 0 : 1 + Math.floor(Math.random() * 2);
      const jobs = Array.from({ length: jobsCount }).map((_, j) => {
        const hour = 8 + Math.floor(Math.random() * 8);
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        return {
          id: `${name}-${dayISO}-${j}`,
          time: `${hour}:00`,
          title: types[Math.floor(Math.random() * types.length)],
          address: ["123 Maple St", "78 Lakeview", "9 Oak Ct", "442 Hill Rd"][j % 4],
          status,
        };
      });
      return { date: dayISO, jobs };
    });
    return { tech: name, days };
  });

  return { weekDays, rows };
}

async function apiGetDispatchLog() {
  const statuses = ["assigned", "enroute", "completed", "canceled", "rescheduled"];
  return Array.from({ length: 30 }).map((_, i) => {
    const t = new Date(); t.setHours(t.getHours() - i * 3);
    const st = statuses[i % statuses.length];
    return {
      id: `d_${i}`,
      when: t.toISOString(),
      tech: ["Ava", "Marco", "Priya", "Jordan"][i % 4],
      job: `JOB-${2000 + i}`,
      customer: ["Smith", "Nguyen", "Lopez", "Patel"][i % 4],
      status: st,
      note: st === "rescheduled" ? "Customer requested afternoon" : st === "canceled" ? "No access" : "",
    };
  });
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
function JobsTrend({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="week" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="jobs" />
      </LineChart>
    </ResponsiveContainer>
  );
}

function ReminderBar({ sent, canceled }) {
  const data = [{ name: "Reminders", Sent: sent, Canceled: canceled }];
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" tick={false} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Sent" stackId="a" />
        <Bar dataKey="Canceled" stackId="a" />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** ================= Schedule & Log ================= */
function ScheduleBoard({ weekDays, rows }) {
  const dayLabels = weekDays.map((d) =>
    new Date(d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })
  );

  return (
    <div className="board">
      <div className="board-header">
        <div className="cell head tech-col">Technician</div>
        {dayLabels.map((dl, i) => (
          <div key={i} className="cell head">{dl}</div>
        ))}
      </div>

      {rows.map((r) => (
        <div key={r.tech} className="board-row">
          <div className="cell tech-col"><strong>{r.tech}</strong></div>
          {r.days.map((d, idx) => (
            <div key={idx} className="cell day-cell">
              {d.jobs.length === 0 ? (
                <div className="job-chip empty">—</div>
              ) : (
                d.jobs.map((j) => (
                  <div key={j.id} className={`job-chip status-${j.status}`}>
                    <div className="job-time">{j.time}</div>
                    <div className="job-title">{j.title}</div>
                    <div className="job-sub">{j.address}</div>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function DispatchLog({ items }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>When</th>
            <th>Job</th>
            <th>Customer</th>
            <th>Tech</th>
            <th>Status</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.when).toLocaleString()}</td>
              <td>{r.job}</td>
              <td>{r.customer}</td>
              <td>{r.tech}</td>
              <td className={`badge badge-${r.status}`}>{r.status}</td>
              <td>{r.note || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** ================= Main Page ================= */
export default function SchedulingDispatch() {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [trend, setTrend] = useState([]);
  const [weekDays, setWeekDays] = useState([]);
  const [rows, setRows] = useState([]);
  const [log, setLog] = useState([]);
  const [anchor, setAnchor] = useState(startOfWeek());

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ jobsScheduled, onTimePct, cancellations, remindersSent, trend }, schedule, dlog] =
        await Promise.all([apiGetKPIs(), apiGetWeekSchedule({ from: anchor }), apiGetDispatchLog()]);
      setKpis({ jobsScheduled, onTimePct, cancellations, remindersSent });
      setTrend(trend);
      setWeekDays(schedule.weekDays);
      setRows(schedule.rows);
      setLog(dlog);
      setLoading(false);
    })();
  }, [anchor]);

  const prevWeek = () => setAnchor(addDays(anchor, -7));
  const nextWeek = () => setAnchor(addDays(anchor, 7));

  const weekLabel = useMemo(() => {
    if (!weekDays.length) return "—";
    return `${fmtDate(weekDays[0])} — ${fmtDate(weekDays[6])}`;
  }, [weekDays]);

  return (
    <div className="page">
      <StyleTag />

      <header className="topbar">
        <div className="brand">
          <div className="dot" />
          <span>NovaSync</span>
        </div>
        <div className="tag">Scheduling & Dispatch • Analytics</div>
      </header>

      <main className="container">
        <Frame title="Scheduling & Dispatch Agent" subtitle="Live operations overview">
          {loading && <div className="loading">Loading…</div>}

          {!loading && kpis && (
            <>
              <section className="kpis">
                <KPICard label="Jobs scheduled (30d)" value={kpis.jobsScheduled} />
                <KPICard label="On-time starts" value={`${kpis.onTimePct}%`} />
                <KPICard label="Cancellations (30d)" value={kpis.cancellations} />
                <KPICard label="Reminders sent (30d)" value={kpis.remindersSent} />
              </section>

              <section className="grid-2">
                <Card title="Jobs per Week" tone="default">
                  <JobsTrend data={trend} />
                </Card>
                <Card title="Reminders vs Cancellations" tone="default">
                  <ReminderBar sent={kpis.remindersSent} canceled={kpis.cancellations} />
                </Card>
              </section>

              <section className="card">
                <div className="card-title-row">
                  <div className="card-title">Weekly Schedule</div>
                  <div className="week-nav">
                    <button className="btn" onClick={prevWeek}>← Prev</button>
                    <div className="week-label">{weekLabel}</div>
                    <button className="btn" onClick={nextWeek}>Next →</button>
                  </div>
                </div>
                <ScheduleBoard weekDays={weekDays} rows={rows} />
              </section>

              <section className="card">
                <div className="card-title">Dispatch Log</div>
                <DispatchLog items={log} />
              </section>
            </>
          )}
        </Frame>
      </main>
    </div>
  );
}

/** ================= Embedded Styles (same family as your other page) ================= */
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
      margin-left: 260px; /* account for sidebar width */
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
    .card-title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }

    .grid-2 { display: grid; gap: 12px; grid-template-columns: repeat(2, minmax(0,1fr)); }
    @media (max-width: 900px) { .grid-2 { grid-template-columns: 1fr; } }

    .kpi-card { display: grid; gap: 6px; }
    .kpi-value { font-size: 28px; font-weight: 800; letter-spacing: 0.3px; color: #fff; }
    .kpi-label { color: var(--subtext); font-size: 13px; }
    .kpi-sub { color: var(--subtext); font-size: 12px; }

    .btn {
      background: rgba(255,255,255,0.04);
      color: #fff;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 12px;
      cursor: pointer;
    }
    .btn:hover {
      border-color: rgba(99,102,241,0.35);
      box-shadow: 0 0 0 1px rgba(99,102,241,0.15) inset;
    }

    .week-nav { display: flex; gap: 10px; align-items: center; }
    .week-label { color: #fff; font-weight: 700; letter-spacing: 0.3px; }

    .table-wrap { overflow: auto; border-radius: 12px; border: 1px solid var(--border); }
    table.log-table { width: 100%; border-collapse: collapse; }
    table.log-table th, table.log-table td {
      padding: 10px 12px; border-bottom: 1px solid var(--border); text-align: left;
    }
    table.log-table thead th {
      font-size: 12px; color: var(--subtext); text-transform: uppercase; letter-spacing: 0.6px;
      background: rgba(255,255,255,0.02);
    }

    .badge { padding: 4px 8px; border-radius: 999px; font-size: 12px; border: 1px solid var(--border); display: inline-block; }
    .badge-assigned   { background: rgba(99,102,241,0.12); }
    .badge-enroute    { background: rgba(34,211,238,0.12); }
    .badge-completed  { background: rgba(34,197,94,0.12); }
    .badge-canceled   { background: rgba(239,68,68,0.12); }
    .badge-rescheduled{ background: rgba(245,158,11,0.12); }

    /* Schedule board */
    .board { display: grid; gap: 8px; }
    .board-header, .board-row { display: grid; grid-template-columns: 160px repeat(7, 1fr); gap: 8px; }
    .cell {
      padding: 10px; border: 1px solid var(--border); border-radius: 10px;
      background: linear-gradient(180deg, rgba(15,23,42,0.95), rgba(15,23,42,0.8));
    }
    .cell.head {
      background:
        linear-gradient(180deg, rgba(99,102,241,0.10), rgba(99,102,241,0.03)),
        linear-gradient(180deg, rgba(15,23,42,0.95), rgba(15,23,42,0.85));
      color: var(--subtext); font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;
      border-color: rgba(99,102,241,0.25);
    }
    .tech-col { font-weight: 700; }
    .day-cell { display: grid; gap: 8px; }

    .job-chip {
      border: 1px solid var(--border); border-radius: 10px; padding: 8px;
      background: rgba(255,255,255,0.03);
      display: grid; gap: 4px;
    }
    .job-chip.empty { opacity: 0.5; text-align: center; }
    .job-time { font-size: 12px; color: var(--subtext); }
    .job-title { font-weight: 700; }
    .job-sub { font-size: 12px; color: var(--subtext); }

    .status-scheduled { box-shadow: inset 0 0 0 1px rgba(99,102,241,0.25); }
    .status-enroute   { box-shadow: inset 0 0 0 1px rgba(34,211,238,0.25); }
    .status-completed { box-shadow: inset 0 0 0 1px rgba(34,197,94,0.25); }
    .status-canceled  { box-shadow: inset 0 0 0 1px rgba(239,68,68,0.25); }

    .loading { color: var(--subtext); }
  `;
  return <style>{css}</style>;
}