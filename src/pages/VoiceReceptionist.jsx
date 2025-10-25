// src/pages/VoiceReceptionist.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Legend,
  PieChart, Pie, Cell
} from "recharts";

/** ====== Tiny UI bits (local) ====== */
function Frame({ children, title, subtitle }) {
  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 8,
        }}
      >
        <div>
          <h2 className="h2" style={{ margin: 0 }}>
            {title}
          </h2>
          {subtitle && <div className="muted">{subtitle}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Card({ title, children, tone = "default" }) {
  return (
    <div className={`card ${tone === "accent" ? "acc" : ""}`}>
      {title && <div className="card-title">{title}</div>}
      {children}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="kpi">
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}

/** ====== Webhook page (content-only) ====== */
const WEBHOOK_URL =
  "https://mattwalter2.app.n8n.cloud/webhook/96935695-abaa-4345-8f5f-c7dc4ecd6fae";

export default function VoiceReceptionist() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [data, setData] = useState(null); // { name, timeRange, result: [...] }
  const [text, setText] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const res = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "VoiceReceptionist_rendered",
            ts: new Date().toISOString(),
          }),
        });

        const ct = res.headers.get("content-type") || "";
        if (ct.includes("application/json")) {
          const json = await res.json();
          if (alive) setData(json);
        } else {
          const t = await res.text();
          if (alive) setText(t);
        }

        if (!res.ok && alive) setErr(`HTTP ${res.status} ${res.statusText}`);
      } catch (e) {
        if (alive) setErr(e.message || "Request failed");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const summary = useMemo(() => {
    if (!data || !Array.isArray(data.result)) return null;
    const rows = data.result;

    let totalCalls = 0;
    let totalMinutes = 0;
    const byDate = new Map();

    for (const r of rows) {
      const calls = Number(r.countId ?? r.count ?? 0);
      const minutes = Number(r.sumDuration ?? 0);
      totalCalls += calls;
      totalMinutes += minutes;

      const day = (r.date || "").slice(0, 10);
      if (!byDate.has(day)) byDate.set(day, { calls: 0, minutes: 0 });
      const agg = byDate.get(day);
      agg.calls += calls;
      agg.minutes += minutes;
    }

    const days = Math.max(byDate.size, 1);
    const avgCallsPerDay = totalCalls / days;
    const avgMinPerCall = totalCalls ? totalMinutes / totalCalls : 0;

    const perDay = Array.from(byDate.entries())
      .map(([day, v]) => ({ day, ...v }))
      .sort((a, b) => (a.day > b.day ? 1 : -1))
      .slice(-7);

    const range = data.timeRange
      ? `${new Date(data.timeRange.start).toLocaleDateString()} → ${new Date(
          data.timeRange.end
        ).toLocaleDateString()}`
      : "—";

    return {
      name: data.name ?? "—",
      totalCalls,
      totalMinutes,
      avgCallsPerDay,
      avgMinPerCall,
      perDay,
      range,
    };
  }, [data]);

  /** ---------- CHART DATA ---------- */
  const callsTrend = useMemo(() => {
    if (!summary) return [];
    // recharts wants array of { x, y... }
    return summary.perDay.map(d => ({
      day: d.day.slice(5), // MM-DD
      calls: d.calls,
      minutes: Number(d.minutes?.toFixed ? d.minutes.toFixed(2) : d.minutes),
    }));
  }, [summary]);

  // Fake outcomes until webhook includes dispositions
  const outcomes = useMemo(() => {
    if (!summary) return [];
    const total = Math.max(summary.totalCalls, 1);
    // simple mock split
    const booked = Math.round(total * 0.32);
    const answered = Math.round(total * 0.56);
    const voicemail = Math.round(total * 0.08);
    const noAnswer = Math.max(total - (booked + answered + voicemail), 0);
    return [
      { name: "Booked", value: booked, key: "booked" },
      { name: "Answered (no book)", value: Math.max(answered - booked, 0), key: "answered" },
      { name: "Voicemail", value: voicemail, key: "voicemail" },
      { name: "No Answer", value: noAnswer, key: "no_answer" },
    ];
  }, [summary]);

  const PIE_COLORS = ["#22c55e", "#6366f1", "#f59e0b", "#ef4444"];

  return (
    <div className="page">
      <div className="container">
        <Frame
          title="Webhook Analytics"
          subtitle="Live metrics from n8n webhook"
        >
          {loading && <div className="muted">Loading…</div>}
          {err && <div className="error">Error: {err}</div>}

          {summary && (
            <>
              {/* KPIs */}
              <section className="grid-4">
                <Card className="acc">
                  <Stat label="Total Calls" value={summary.totalCalls} />
                </Card>
                <Card>
                  <Stat
                    label="Total Minutes"
                    value={summary.totalMinutes.toFixed(1)}
                  />
                </Card>
                <Card>
                  <Stat
                    label="Avg Calls / Day"
                    value={summary.avgCallsPerDay.toFixed(2)}
                  />
                </Card>
                <Card>
                  <Stat
                    label="Avg Minutes / Call"
                    value={summary.avgMinPerCall.toFixed(2)}
                  />
                </Card>
              </section>

              {/* Meta */}
              <section className="grid-3">
                <Card title="Query Name">
                  <div className="mono">{summary.name}</div>
                </Card>
                <Card title="Date Range">
                  <div className="mono">{summary.range}</div>
                </Card>
                <Card title="Days Returned">
                  <div className="mono">{summary.perDay.length}</div>
                </Card>
              </section>

              {/* CHARTS */}
              <section className="grid-3">
                <Card title="Calls per Day">
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={callsTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="calls" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title="Minutes per Day">
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={callsTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="minutes" fill="#ffffff" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title="Outcome Breakdown (sample)">
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip />
                        <Legend />
                        <Pie
                          data={outcomes}
                          dataKey="value"
                          nameKey="name"
                          innerRadius="50%"
                          outerRadius="80%"
                          paddingAngle={2}
                        >
                          {outcomes.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </section>

              {/* Recent 7 days as cards */}
              <Card title="Recent 7 Days">
                <div
                  className="grid-4"
                  style={{ gridTemplateColumns: "repeat(7,1fr)" }}
                >
                  {summary.perDay.map((d) => (
                    <div key={d.day} className="card" style={{ padding: 12 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>
                        {d.day.slice(5)}
                      </div>
                      <div
                        className="badge badge-info"
                        style={{ marginBottom: 6 }}
                      >
                        Calls: {d.calls}
                      </div>
                      <div className="badge">
                        Minutes: {d.minutes.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}

          {/* --- NEW Fake Business Impact Section --- */}
          <Frame
            title="Business Impact (Sample Data)"
            subtitle="Placeholder metrics until webhook adds more fields"
          >
            <section className="grid-4">
              <Card>
                <Stat label="Bookings (7d)" value={42} />
              </Card>
              <Card>
                <Stat label="Revenue Attributed" value="$12,450" />
              </Card>
              <Card>
                <Stat label="Missed Calls" value={8} />
              </Card>
              <Card>
                <Stat label="Est. Lost Revenue" value="$2,800" />
              </Card>
            </section>

            <section className="grid-3">
              <Card title="Answer Rate">
                <div className="kpi">
                  <div className="value">86%</div>
                  <div className="label">Target: 90%</div>
                </div>
              </Card>
              <Card title="Avg Speed to Answer">
                <div className="kpi">
                  <div className="value">14s</div>
                  <div className="label">Under 20s goal</div>
                </div>
              </Card>
              <Card title="Callback SLA">
                <div className="kpi">
                  <div className="value">72%</div>
                  <div className="label">Called back &lt; 15m</div>
                </div>
              </Card>
            </section>
          </Frame>

          {!summary && text && (
            <Card title="Webhook Response (Text)">
              <pre className="code">{text}</pre>
            </Card>
          )}

          {data && (
            <Card title="Raw JSON (truncated)">
              <pre className="code">
                {JSON.stringify(
                  {
                    name: data?.name,
                    timeRange: data?.timeRange,
                    sample: (data?.result || []).slice(0, 5),
                    totalRows: (data?.result || []).length,
                  },
                  null,
                  2
                )}
              </pre>
            </Card>
          )}
        </Frame>
      </div>
    </div>
  );
}