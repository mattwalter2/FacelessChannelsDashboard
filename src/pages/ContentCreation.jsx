// src/pages/ContentCreation.jsx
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
async function fetchContentData() {
  // KPIs (last 30 days)
  const kpis = {
    ideas: 42,
    drafts: 11,
    scheduled: 7,
    published: 23,
  };

  // 14-day engagement (sum across platforms)
  const engagement = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const day = d.toISOString().slice(0, 10);
    const views = 2000 + Math.floor(Math.random() * 5000);
    const likes = Math.floor(views * (0.03 + Math.random() * 0.02));
    const comments = Math.floor(likes * (0.08 + Math.random() * 0.06));
    return { day, views, likes, comments };
  });

  // Platform mix (last 30 days)
  const platformMix = [
    { name: "YouTube", Posts: 9, Views: 78500 },
    { name: "TikTok", Posts: 11, Views: 120300 },
    { name: "Instagram", Posts: 13, Views: 53200 },
  ];

  // Pipeline: ideas/drafts/scheduled/published
  const pipeline = [
    {
      id: "VID-601",
      title: "5 Hooks That Boost Watch Time",
      platform: "YouTube",
      status: "Draft",
      eta: addDays(new Date(), 3).toISOString(),
      tags: ["Hooks", "Watch Time", "Editing"],
    },
    {
      id: "VID-602",
      title: "Cold Email Framework (3 Steps)",
      platform: "TikTok",
      status: "Scheduled",
      eta: addDays(new Date(), 1).toISOString(),
      tags: ["Sales", "Outbound"],
    },
    {
      id: "VID-603",
      title: "Founders: Content System That Scales",
      platform: "Instagram",
      status: "Idea",
      eta: null,
      tags: ["System", "Founder"],
    },
    {
      id: "VID-604",
      title: "Turn a 45-min Call into 10 Shorts",
      platform: "YouTube",
      status: "Published",
      eta: new Date().toISOString(),
      tags: ["Repurposing", "Workflow"],
    },
  ];

  // Title/description/thumbnail suggestions (sample)
  const suggestions = [
    {
      seed: "repurpose long podcast",
      title: "Turn 1 Podcast into 12 Viral Clips (Exact Workflow)",
      description: "Step-by-step system to slice, hook, caption, and publish your podcast across YouTube, IG, and TikTok.",
      thumbnail: "Host pointing at timeline with bold text: “12 Clips from 1 Podcast”",
    },
    {
      seed: "agency outreach",
      title: "The $0 Cold DM That Books Calls",
      description: "Copy-paste framework, real examples, and mistakes to avoid when DM’ing prospects on IG/LinkedIn.",
      thumbnail: "iMessage-style bubble with ‘3 Replies in 24h’ + shocked face",
    },
    {
      seed: "founder story",
      title: "From 0 → $100k/mo: What I’d Do Differently",
      description: "Transparent breakdown of wins, misses, and the 3 levers that moved revenue fastest.",
      thumbnail: "Before/after revenue chart + founder in frame",
    },
  ];

  return { kpis, engagement, platformMix, pipeline, suggestions };
}

// helpers
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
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
function EngagementChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" tickFormatter={(d) => d.slice(5)} />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="views" />
        <Line type="monotone" dataKey="likes" />
        <Line type="monotone" dataKey="comments" />
      </LineChart>
    </ResponsiveContainer>
  );
}
function PlatformMixChart({ rows }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Posts" />
        <Bar dataKey="Views" />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ================= Tables ================= */
function PipelineTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Content ID</th>
            <th>Title</th>
            <th>Platform</th>
            <th>Status</th>
            <th>ETA</th>
            <th>Tags</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.title}</td>
              <td>{r.platform}</td>
              <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
              <td>{r.eta ? new Date(r.eta).toLocaleString() : "—"}</td>
              <td>{r.tags.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function SuggestionsTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="log-table">
        <thead>
          <tr>
            <th>Seed</th>
            <th>Title Idea</th>
            <th>Description Idea</th>
            <th>Thumbnail Idea</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s, i) => (
            <tr key={i}>
              <td>{s.seed}</td>
              <td>{s.title}</td>
              <td>{s.description}</td>
              <td>{s.thumbnail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= Main Page ================= */
export default function ContentCreation() {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [engagement, setEngagement] = useState([]);
  const [platformMix, setPlatformMix] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { kpis, engagement, platformMix, pipeline, suggestions } = await fetchContentData();
      setKpis(kpis);
      setEngagement(engagement);
      setPlatformMix(platformMix);
      setPipeline(pipeline);
      setSuggestions(suggestions);
      setLoading(false);
    })();
  }, []);

  const totals = useMemo(() => {
    if (!engagement.length) return { views: 0, likes: 0, comments: 0 };
    return engagement.reduce(
      (acc, d) => ({
        views: acc.views + d.views,
        likes: acc.likes + d.likes,
        comments: acc.comments + d.comments,
      }),
      { views: 0, likes: 0, comments: 0 }
    );
  }, [engagement]);

  return (
    <div className="page">
      <StyleTag />
      <Sidebar />

      <header className="topbar">
        <div className="brand">
          <div className="dot" />
          <span>NovaSync</span>
        </div>
        <div className="tag">Content Creation</div>
      </header>

      <main className="container">
        <Frame
          title="Creator Command Center"
          subtitle="Plan ideas, track engagement, and push content across platforms."
        >
          {loading && <div className="loading">Loading…</div>}

          {!loading && kpis && (
            <>
              {/* KPIs */}
              <section className="kpis">
                <KPICard label="Ideas (backlog)" value={kpis.ideas} />
                <KPICard label="Drafts in progress" value={kpis.drafts} />
                <KPICard label="Scheduled" value={kpis.scheduled} />
                <div className="card tone-accent">
                  <div className="kpi-value">{kpis.published}</div>
                  <div className="kpi-label">Published (30d)</div>
                </div>
              </section>

              {/* Engagement + Platform Mix */}
              <section className="grid-2">
                <Card title="Engagement (last 14 days)">
                  <EngagementChart data={engagement} />
                </Card>
                <Card title="Platform Mix (30d)">
                  <PlatformMixChart rows={platformMix} />
                  <div className="muted" style={{ marginTop: 6 }}>
                    Totals — Views: <strong>{totals.views.toLocaleString()}</strong>, Likes:{" "}
                    <strong>{totals.likes.toLocaleString()}</strong>, Comments:{" "}
                    <strong>{totals.comments.toLocaleString()}</strong>
                  </div>
                </Card>
              </section>

              {/* Pipeline */}
              <section className="card">
                <div className="card-title">Production Pipeline</div>
                <PipelineTable rows={pipeline} />
              </section>

              {/* Suggestions */}
              <section className="card">
                <div className="card-title">AI Suggestions (Titles • Descriptions • Thumbnails)</div>
                <SuggestionsTable rows={suggestions} />
              </section>
            </>
          )}
        </Frame>
      </main>
    </div>
  );
}

/* ================= Embedded Styles (shared look) ================= */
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
      margin-left: 260px; /* Sidebar space */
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
      margin-left: 260px; /* Sidebar space */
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

    .grid-2 { display: grid; gap: 12px; grid-template-columns: repeat(2, minmax(0,1fr)); }
    @media (max-width: 900px) { .grid-2 { grid-template-columns: 1fr; } }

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

    .badge {
      padding: 4px 10px; border-radius: 999px; font-size: 12px;
      border: 1px solid var(--border); display: inline-block; text-transform: capitalize;
      background: rgba(255,255,255,0.03);
    }
    .badge-idea { box-shadow: inset 0 0 0 1px rgba(99,102,241,0.25); }
    .badge-draft { box-shadow: inset 0 0 0 1px rgba(245,158,11,0.35); }
    .badge-scheduled { box-shadow: inset 0 0 0 1px rgba(59,130,246,0.35); }
    .badge-published { box-shadow: inset 0 0 0 1px rgba(34,197,94,0.35); }

    .loading { color: var(--subtext); }
  `;
  return <style>{css}</style>;
}