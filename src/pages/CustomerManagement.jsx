import React, { useMemo, useState } from "react";

/** ---------- Fake seed data (replace with API later) ---------- */
const seedCustomers = Array.from({ length: 42 }).map((_, i) => {
  const first = ["Ava","Marco","Priya","Jordan","Sam","Noah","Liam","Maya","Jade","Miles"][i % 10];
  const last  = ["Nguyen","Lopez","Patel","Smith","Carter","Kim","Brown","Jones","Singh","Garcia"][ (i*3) % 10 ];
  const status = ["Lead","Customer","VIP"][i % 3];
  const jobs = (i % 3 === 0) ? 0 : 1 + (i % 5);
  const rev  = jobs * (200 + (i % 6)*75);
  const lastJob = jobs ? new Date(Date.now() - (i%20+1)*864e5).toISOString() : null;
  const tags = i % 4 === 0 ? ["Warranty"] : i % 4 === 1 ? ["Membership"] : [];
  return {
    id: `c_${i+1}`,
    name: `${first} ${last}`,
    phone: `(${300+i%7}${i%9}${i%8}) ${500+i%7}${i%9}-${1000+i}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
    status,
    jobsCount: jobs,
    revenue: rev,
    lastJobAt: lastJob,
    city: ["Austin","Dallas","Phoenix","Tampa","Nashville"][i % 5],
    tags,
    notes: "Prefers morning appointments. Door code 2468.",
    address: `${100+i} Maple St, ${["Austin","Dallas","Phoenix","Tampa","Nashville"][i % 5]}`
  };
});

/** ---------- Small bits ---------- */
function Card({ title, children, tone }) {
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
function Badge({ children, kind="info" }) {
  return <span className={`badge badge-${kind}`}>{children}</span>;
}
const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString() : "—";
const money   = (n) => `$${Number(n||0).toLocaleString()}`;

/** ---------- Page ---------- */
export default function CustomerManagement() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // KPIs (from seedCustomers for now)
  const kpis = useMemo(() => {
    const total = seedCustomers.length;
    const customers = seedCustomers.filter(c => c.status !== "Lead").length;
    const leads = seedCustomers.filter(c => c.status === "Lead").length;
    const revenue = seedCustomers.reduce((a,c)=>a+c.revenue,0);
    const repeatRate = Math.round(
      (seedCustomers.filter(c => c.jobsCount >= 2).length / Math.max(customers,1)) * 100
    );
    return { total, customers, leads, revenue, repeatRate };
  }, []);

  // Filters
  const cities = useMemo(
    () => Array.from(new Set(seedCustomers.map(c=>c.city))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return seedCustomers.filter(c => {
      if (status && c.status !== status) return false;
      if (city && c.city !== city) return false;
      if (ql) {
        const hay = `${c.name} ${c.email} ${c.phone} ${c.address} ${(c.tags||[]).join(" ")}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [q, status, city]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page-1)*pageSize, page*pageSize);

  const [open, setOpen] = useState(null); // customer in modal

  return (
    <div className="page">
      <div className="container">

        {/* Header + quick actions */}
        <div className="card" style={{ display:"grid", gap:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <h2 className="h2" style={{ margin:0 }}>Customer Management</h2>
              <div className="muted">CRM • Jobs • Revenue</div>
            </div>
            <button className="btn btn-primary">+ New Customer</button>
          </div>

          {/* KPIs */}
          <section className="grid-4">
            <Card tone="accent"><Stat label="Total Contacts" value={kpis.total} /></Card>
            <Card><Stat label="Active Customers" value={kpis.customers} /></Card>
            <Card><Stat label="Leads" value={kpis.leads} /></Card>
            <Card><Stat label="Total Revenue" value={money(kpis.revenue)} /></Card>
          </section>

          <section className="grid-3">
            <Card title="Repeat Customer Rate">
              <div className="kpi"><div className="value">{kpis.repeatRate}%</div><div className="label">Goal: 50%+</div></div>
            </Card>
            <Card title="Open Estimates (fake)">
              <div className="kpi"><div className="value">17</div><div className="label">Awaiting approval</div></div>
            </Card>
            <Card title="Overdue Invoices (fake)">
              <div className="kpi"><div className="value">5</div><div className="label">{money(2380)} outstanding</div></div>
            </Card>
          </section>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="card-title">Filters</div>
          <div className="grid-3">
            <input
              className="input"
              placeholder="Search name, phone, email, address…"
              value={q}
              onChange={(e)=>{ setQ(e.target.value); setPage(1); }}
            />
            <select className="select" value={status} onChange={(e)=>{ setStatus(e.target.value); setPage(1); }}>
              <option value="">All statuses</option>
              <option>Lead</option>
              <option>Customer</option>
              <option>VIP</option>
            </select>
            <select className="select" value={city} onChange={(e)=>{ setCity(e.target.value); setPage(1); }}>
              <option value="">All cities</option>
              {cities.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="card-title">Customers ({filtered.length})</div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>City</th>
                  <th>Jobs</th>
                  <th className="right">Revenue</th>
                  <th>Last Job</th>
                  <th>Tags</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>
                      {c.status === "VIP" ? <Badge kind="good">VIP</Badge>
                        : c.status === "Lead" ? <Badge kind="warn">Lead</Badge>
                        : <Badge>Customer</Badge>}
                    </td>
                    <td>{c.phone}</td>
                    <td>{c.email}</td>
                    <td>{c.city}</td>
                    <td>{c.jobsCount}</td>
                    <td className="right">{money(c.revenue)}</td>
                    <td>{fmtDate(c.lastJobAt)}</td>
                    <td>{(c.tags||[]).map(t => <Badge key={t}>{t}</Badge>)}</td>
                    <td>
                      <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
                        <button className="btn btn-ghost" onClick={()=>setOpen(c)}>View</button>
                        <button className="btn">New Job</button>
                        <button className="btn">Send SMS</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pageRows.length === 0 && (
                  <tr><td colSpan={10} className="muted">No customers match your filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12 }}>
            <div className="muted">Page {page} of {totalPages}</div>
            <div style={{ display:"flex", gap:8 }}>
              <button className="btn" disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>← Prev</button>
              <button className="btn" disabled={page>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next →</button>
            </div>
          </div>
        </div>

        {/* Detail Modal */}
        {open && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={()=>setOpen(null)}
            style={{
              position:"fixed", inset:0, background:"rgba(0,0,0,0.45)",
              display:"flex", alignItems:"center", justifyContent:"center", zIndex:999
            }}
          >
            <div className="card" style={{ width:"min(860px, 92vw)" }} onClick={e=>e.stopPropagation()}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div className="h2" style={{ margin:0 }}>{open.name}</div>
                  <div className="muted">{open.address}</div>
                </div>
                <button className="btn" onClick={()=>setOpen(null)}>Close</button>
              </div>

              <div className="grid-3" style={{ marginTop:12 }}>
                <Card><Stat label="Total Revenue" value={money(open.revenue)} /></Card>
                <Card><Stat label="Jobs Completed" value={open.jobsCount} /></Card>
                <Card><Stat label="Last Job" value={fmtDate(open.lastJobAt)} /></Card>
              </div>

              <div className="grid-2" style={{ marginTop:12 }}>
                <Card title="Contact">
                  <div style={{ display:"grid", gap:6 }}>
                    <div><strong>Phone:</strong> {open.phone}</div>
                    <div><strong>Email:</strong> {open.email}</div>
                    <div><strong>City:</strong> {open.city}</div>
                    <div><strong>Tags:</strong> {(open.tags||[]).join(", ") || "—"}</div>
                  </div>
                </Card>
                <Card title="Notes">
                  <div className="mono">{open.notes}</div>
                </Card>
              </div>

              <Card title="Recent Activity (fake)">
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Date</th><th>Event</th><th>Details</th></tr></thead>
                    <tbody>
                      <tr><td>{fmtDate(open.lastJobAt) }</td><td>Job Completed</td><td>HVAC Tune-Up • Tech: Marco</td></tr>
                      <tr><td>—</td><td>Review Request</td><td>SMS sent • link clicked</td></tr>
                      <tr><td>—</td><td>Estimate Sent</td><td>#EST-{open.id.slice(2)} • Pending</td></tr>
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}