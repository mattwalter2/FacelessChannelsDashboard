import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** ======= THEME ======= */
const THEME = {
  bg: "#0b1220",
  panel: "#0f172a",
  text: "#e5e7eb",
  subtext: "#9ca3af",
  border: "rgba(255,255,255,0.06)",
  glow: "rgba(99,102,241,0.25)",
  accent: "#22d3ee",
  accent2: "#6366f1",
};

/** ======= Icons ======= */
const Icon = {
  grid: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="2" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
      <rect x="13" y="3" width="8" height="8" rx="2" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
      <rect x="3" y="13" width="8" height="8" rx="2" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
      <rect x="13" y="13" width="8" height="8" rx="2" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
    </svg>
  ),
  phone: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M6.6 10.8c1.2 2.4 3.2 4.4 5.6 5.6l1.9-1.9a1 1 0 0 1 1.1-.23c1.2.48 2.6.74 4 .74a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1C12.4 20 4 11.6 4 2.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1c0 1.4.26 2.8.74 4a1 1 0 0 1-.23 1.1L6.6 10.8z" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  chat: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.27 0-2.47-.26-3.55-.74L3 21l1.24-5.67A8.47 8.47 0 0 1 3.5 12 8.5 8.5 0 1 1 21 12z" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  pen: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M3 21l3.8-.8a2 2 0 0 0 1-.55l10.7-10.7a2.5 2.5 0 1 0-3.54-3.54L4.26 16.1a2 2 0 0 0-.56 1L3 21z" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  ),
  target: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
      <circle cx="12" cy="12" r="4" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
    </svg>
  ),
  invoice: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M7 3h8l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
      <path d="M9 8h6M9 12h6M9 16h3" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  chart: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 19V5M20 19H4M8 17v-6M12 17V7M16 17v-3" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  cog: (active) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5"/>
      <path d="M19.4 15a7.97 7.97 0 0 0 .1-1 7.97 7.97 0 0 0-.1-1l2-1.6a.6.6 0 0 0 .15-.76l-1.9-3.3a.6.6 0 0 0-.72-.27l-2.3.9a7.04 7.04 0 0 0-1.7-1l-.35-2.4a.6.6 0 0 0-.6-.5h-3.8a.6.6 0 0 0-.6.5L8.9 5.1a7.04 7.04 0 0 0-1.7 1l-2.3-.9a.6.6 0 0 0-.72.27L2.28 8.77a.6.6 0 0 0 .15.76L4.4 11.1a7.97 7.97 0 0 0-.1 1c0 .34.03.67.1 1l-2 1.6a.6.6 0 0 0-.15.76l1.9 3.3a.6.6 0 0 0 .72.27l2.3-.9c.53.41 1.1.75 1.7 1l.35 2.4a.6.6 0 0 0 .6.5h3.8a.6.6 0 0 0 .6-.5l.35-2.4c.6-.25 1.17-.59 1.7-1l2.3.9a.6.6 0 0 0 .72-.27l1.9-3.3a.6.6 0 0 0-.15-.76l-2-1.6z" stroke={active ? THEME.accent : "currentColor"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

/** ======= Items & Groups ======= */
const NAV = [
  {
    group: "Overview",
    items: [
      { label: "Main Dashboard", path: "/dashboard", icon: Icon.grid },
      { label: "Owner KPIs", path: "/owner", icon: Icon.chart },
    ],
  },
  {
    group: "Agents",
    items: [
      { label: "Copilot", path: "/copilot", icon: Icon.phone },
      { label: "Voice Receptionist", path: "/voice-receptionist", icon: Icon.phone },
      { label: "Follow-Ups & Reviews", path: "/follow-ups", icon: Icon.chat },
      { label: "Content Creation", path: "/content", icon: Icon.pen },
      { label: "Lead Gen", path: "/lead-generation", icon: Icon.target },
      { label: "Scheduling", path: "/scheduling-dispatch", icon: Icon.target },
      { label: "Customer Management", path: "/customer-management", icon: Icon.invoice },
      { label: "Estimates & Invoices", path: "/estimates-invoices", icon: Icon.invoice },
    ],
  },
  {
    group: "System",
    items: [{ label: "Settings", path: "/settings", icon: Icon.cog }],
  },
];

/** ======= Sidebar with Profile ======= */
export default function Sidebar({ collapsed: collapsedProp = false }) {
  const [collapsed, setCollapsed] = useState(collapsedProp);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Always provide a visible fallback so you SEE it right away
  const user = useMemo(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ns_user") || "{}");
      return {
        name: stored.name || "Jane Owner",
        role: stored.role || "Administrator",
        avatar: stored.avatar || "https://i.pravatar.cc/64?u=novasync-demo",
      };
    } catch {
      return {
        name: "Jane Owner",
        role: "Administrator",
        avatar: "https://i.pravatar.cc/64?u=novasync-demo",
      };
    }
  }, []);

  return (
    <aside className={`sb ${collapsed ? "sb--collapsed" : ""}`}>
      <StyleTag />

      <div className="sb__brand" onClick={() => navigate("/dashboard")}>
        <div className="sb__logo">
          <div className="sb__dot" />
        </div>
        {!collapsed && <div className="sb__title">NovaSync</div>}
      </div>

      <button
        className="sb__toggle"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={() => setCollapsed((v) => !v)}
      >
        <span className="sb__toggle-bar" />
        <span className="sb__toggle-bar" />
        <span className="sb__toggle-bar" />
      </button>

      <nav className="sb__nav">
        {NAV.map(({ group, items }) => (
          <div className="sb__group" key={group}>
            {!collapsed && <div className="sb__group-label">{group}</div>}
            <ul className="sb__list">
              {items.map((it) => {
                const active =
                  pathname === it.path ||
                  (it.path !== "/dashboard" && pathname.startsWith(it.path));
                return (
                  <li key={it.path}>
                    <button
                      className={`sb__item ${active ? "is-active" : ""}`}
                      onClick={() => navigate(it.path)}
                      title={collapsed ? it.label : undefined}
                    >
                      <span className="sb__icon">{it.icon(active)}</span>
                      {!collapsed && <span className="sb__text">{it.label}</span>}
                      {active && !collapsed && (
                        <span className="sb__pill">Live</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* PROFILE FOOTER (always rendered) */}
      <div className="sb__footer">
        <button
          className="sb__profile"
          onClick={() => navigate("/settings")}
          title={collapsed ? user.name : undefined}
        >
          <img
            className="sb__avatar"
            src={user.avatar}
            alt={user.name}
            onError={(e) => {
              e.currentTarget.src = "https://i.pravatar.cc/64?u=novasync-fallback";
            }}
          />
          {!collapsed && (
            <div className="sb__profile-meta">
              <div className="sb__foot-text">{user.name}</div>
              <div className="sb__foot-sub">{user.role}</div>
            </div>
          )}
        </button>

        {!collapsed && (
          <div className="sb__menu">
            <button className="sb__menu-btn" onClick={() => navigate("/settings")}>
              Profile
            </button>
            <button className="sb__menu-btn" onClick={() => navigate("/settings")}>
              Settings
            </button>
            <button
              className="sb__menu-btn danger"
              onClick={() => {
                localStorage.removeItem("ns_token");
                localStorage.removeItem("ns_user");
                navigate("/login", { replace: true });
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

/** ======= Styles ======= */
function StyleTag() {
  const css = `
  :root{
    --bg:${THEME.bg};
    --panel:${THEME.panel};
    --text:${THEME.text};
    --muted:${THEME.subtext};
    --border:${THEME.border};
    --accent:${THEME.accent};
    --accent2:${THEME.accent2};
    --glow:${THEME.glow};
  }
  .sb{
    position:sticky; top:0; height:100vh; width: 260px;
    background:
      linear-gradient(180deg, rgba(15,23,42,0.85), rgba(15,23,42,0.6)),
      var(--panel);
    color:var(--text);
    border-right:1px solid var(--border);
    padding:14px 12px;
    display:flex; flex-direction:column; gap:12px;
    backdrop-filter: blur(8px);
    z-index: 50;
  }
  .sb--collapsed{ width:84px; padding:14px 10px; }

  .sb__brand{
    display:flex; align-items:center; gap:10px; padding:10px 8px;
    border-radius:12px; cursor:pointer;
    transition: background 160ms ease;
  }
  .sb__brand:hover{ background:rgba(255,255,255,0.04); }
  .sb__logo{ width:28px; height:28px; border-radius:8px; background:rgba(99,102,241,0.18);
    display:grid; place-items:center; box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
  }
  .sb__dot{ width:12px; height:12px; border-radius:50%;
    background: radial-gradient(circle at 30% 30%, #fff, var(--accent2));
    box-shadow: 0 0 10px var(--glow);
  }
  .sb__title{ font-weight:800; letter-spacing:0.2px; }

  .sb__toggle{
    margin:2px 6px 2px auto; display:grid; gap:3px; padding:8px;
    background:transparent; border:1px solid var(--border); border-radius:10px;
    cursor:pointer; transition: border 150ms ease, transform 120ms ease;
  }
  .sb__toggle:hover{ border-color: rgba(99,102,241,0.35); transform: translateY(-1px); }
  .sb__toggle-bar{ width:18px; height:2px; background:var(--muted); border-radius:2px; }

  .sb__nav{ flex:1; overflow:auto; padding-right:4px; }
  .sb__group{ margin:10px 4px; }
  .sb__group-label{ color:var(--muted); font-size:12px; letter-spacing:0.4px; padding:8px 10px; }
  .sb__list{ list-style:none; margin:0; padding:0; display:grid; gap:6px; }

  .sb__item{
    width:100%; display:flex; align-items:center; gap:12px;
    padding:10px; border-radius:12px; border:1px solid var(--border);
    background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
    color:var(--text); cursor:pointer;
    transition: border 150ms ease, box-shadow 150ms ease, background 150ms ease, transform 120ms ease;
  }
  .sb__item:hover{
    border-color: rgba(99,102,241,0.25);
    background: linear-gradient(180deg, rgba(99,102,241,0.08), rgba(255,255,255,0.02));
    box-shadow: 0 6px 18px rgba(2,6,23,0.45), inset 0 1px 0 rgba(255,255,255,0.04);
    transform: translateY(-1px);
  }
  .sb__item.is-active{
    border-color: rgba(34,211,238,0.35);
    background: linear-gradient(180deg, rgba(34,211,238,0.10), rgba(34,211,238,0.03));
    box-shadow: 0 8px 24px rgba(34,211,238,0.10), inset 0 1px 0 rgba(255,255,255,0.05);
  }
  .sb__icon{ width:22px; display:grid; place-items:center; color:var(--muted); }
  .sb__item.is-active .sb__icon{ color:var(--accent); }
  .sb__text{ flex:1; text-align:left; font-weight:600; letter-spacing:0.2px; }
  .sb__pill{
    font-size:11px; padding:2px 8px; border-radius:999px;
    border:1px solid rgba(34,211,238,0.35); color:var(--accent);
    background:rgba(34,211,238,0.08);
  }

  /* ===== Profile Footer ===== */
  .sb__footer{
    margin-top:auto; border:1px solid var(--border); border-radius:12px;
    padding:10px; background: linear-gradient(180deg, rgba(99,102,241,0.10), rgba(15,23,42,0.7));
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
  }
  .sb__profile{
    width:100%;
    display:flex; align-items:center; gap:10px;
    background:transparent; border:0; padding:6px; border-radius:10px; cursor:pointer;
    transition: background 150ms ease, transform 120ms ease;
  }
  .sb__profile:hover{ background: rgba(255,255,255,0.05); transform: translateY(-1px); }
  .sb__avatar{
    width:34px; height:34px; border-radius:50%;
    border:1px solid var(--border);
    box-shadow: 0 0 6px rgba(0,0,0,0.45);
    object-fit: cover;
  }
  .sb__foot-text{ font-weight:700; }
  .sb__foot-sub{ color:var(--muted); font-size:12px; margin-top:2px; }

  .sb__menu{
    display:grid; grid-template-columns: repeat(3, 1fr); gap:8px; margin-top:10px;
  }
  .sb__menu-btn{
    padding:8px 10px; border-radius:10px; border:1px solid var(--border);
    background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
    color: var(--text); font-weight:600; cursor:pointer;
    transition: border 150ms ease, background 150ms ease, transform 120ms ease;
  }
  .sb__menu-btn:hover{
    border-color: rgba(99,102,241,0.28);
    background: linear-gradient(180deg, rgba(99,102,241,0.08), rgba(255,255,255,0.02));
    transform: translateY(-1px);
  }
  .sb__menu-btn.danger{
    border-color: rgba(239,68,68,0.35);
    background: linear-gradient(180deg, rgba(239,68,68,0.10), rgba(239,68,68,0.06));
  }
  `;
  return <style>{css}</style>;
}