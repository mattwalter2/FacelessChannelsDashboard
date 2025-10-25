import React, { useMemo, useState } from "react";

export default function Settings() {
  const [saving, setSaving] = useState(false);

  // -------- Profile
  const [profile, setProfile] = useState({
    companyName: "GreenScape Lawn Care",
    timezone: "America/New_York",
    logoUrl: "",
  });

  // -------- Branding
  const [brand, setBrand] = useState({
    primaryColor: "#2563eb",
    emailFromName: "GreenScape Team",
  });

  // -------- Agents toggles
  const [agents, setAgents] = useState({
    voice: true,
    scheduling: true,
    invoicing: true,
    reviews: true,
    leadgen: true,
    content: false,
  });

  // -------- Integrations
  const [integrations, setIntegrations] = useState({
    stripeKey: "",
    quickbooksCompanyId: "",
    googleCalendarId: "",
    twilioSid: "",
    vapiKey: "",
  });

  // -------- Notifications
  const [notify, setNotify] = useState({
    ownerEmail: "owner@greenscape.com",
    ownerSms: "+1 202 555 0163",
    dailySummary: true,
    weeklySummary: true,
  });

  // -------- API keys (mocked display)
  const [apiKeys, setApiKeys] = useState({
    publicKey: "pub_9a8f3...g42",
    secretKey: "sec_************",
    showSecret: false,
  });

  // -------- Data & Privacy
  const [privacy, setPrivacy] = useState({
    dataRetentionDays: 365,
    maskPhoneInUI: true,
  });

  const tzOptions = useMemo(
    () => [
      "America/New_York","America/Chicago","America/Denver","America/Los_Angeles",
      "Europe/London","Europe/Paris","Asia/Singapore","Asia/Bangkok"
    ],
    []
  );

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Placeholder: upload to your storage; for now just set a local blob URL
    const url = URL.createObjectURL(file);
    setProfile((p) => ({ ...p, logoUrl: url }));
  }

  async function saveAll() {
    setSaving(true);
    try {
      // Replace with your API calls:
      // await fetch("/api/settings", { method:"POST", body: JSON.stringify({profile, brand, agents, integrations, notify, privacy}) })
      await new Promise((r) => setTimeout(r, 800));
      alert("Settings saved ✅");
    } catch (e) {
      console.error(e);
      alert("Save failed. Check console.");
    } finally {
      setSaving(false);
    }
  }

  function regenerateSecret() {
    // Mock new secret
    const rand = Math.random().toString(36).slice(2, 10);
    setApiKeys((k) => ({ ...k, secretKey: `sec_${rand}********` }));
  }

  return (
    <div className="page">
      <h2>Settings</h2>

      <div className="settings-actions">
        <button className="btn" onClick={() => window.location.reload()}>Discard</button>
        <button className="btn btn-primary" onClick={saveAll} disabled={saving}>
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {/* Company Profile */}
      <Section title="Company Profile">
        <div className="grid grid-2">
          <Field label="Company name">
            <input
              value={profile.companyName}
              onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
            />
          </Field>
          <Field label="Timezone">
            <select
              value={profile.timezone}
              onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
            >
              {tzOptions.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid">
          <Field label="Logo">
            <div className="logo-row">
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {profile.logoUrl ? (
                <img className="logo-preview" src={profile.logoUrl} alt="logo" />
              ) : (
                <div className="muted">No logo uploaded</div>
              )}
            </div>
          </Field>
        </div>
      </Section>

      {/* Branding */}
      <Section title="Branding">
        <div className="grid grid-2">
          <Field label="Primary color">
            <div className="color-row">
              <input
                type="color"
                value={brand.primaryColor}
                onChange={(e) => setBrand({ ...brand, primaryColor: e.target.value })}
              />
              <input
                value={brand.primaryColor}
                onChange={(e) => setBrand({ ...brand, primaryColor: e.target.value })}
              />
            </div>
          </Field>
          <Field label='Email "From" name'>
            <input
              value={brand.emailFromName}
              onChange={(e) => setBrand({ ...brand, emailFromName: e.target.value })}
            />
          </Field>
        </div>
      </Section>

      {/* Agents */}
      <Section title="Agents">
        <ToggleRow
          label="Voice Receptionist"
          checked={agents.voice}
          onChange={(v) => setAgents({ ...agents, voice: v })}
        />
        <ToggleRow
          label="Scheduling & Dispatch"
          checked={agents.scheduling}
          onChange={(v) => setAgents({ ...agents, scheduling: v })}
        />
        <ToggleRow
          label="Estimates & Invoicing"
          checked={agents.invoicing}
          onChange={(v) => setAgents({ ...agents, invoicing: v })}
        />
        <ToggleRow
          label="Follow-Up & Reviews"
          checked={agents.reviews}
          onChange={(v) => setAgents({ ...agents, reviews: v })}
        />
        <ToggleRow
          label="Lead Generation"
          checked={agents.leadgen}
          onChange={(v) => setAgents({ ...agents, leadgen: v })}
        />
        <ToggleRow
          label="Content Creation"
          checked={agents.content}
          onChange={(v) => setAgents({ ...agents, content: v })}
        />
      </Section>

      {/* Integrations */}
      <Section title="Integrations">
        <div className="grid grid-3">
          <Field label="Stripe Secret Key">
            <input
              placeholder="sk_live_…"
              value={integrations.stripeKey}
              onChange={(e) => setIntegrations({ ...integrations, stripeKey: e.target.value })}
            />
          </Field>
          <Field label="QuickBooks Company ID">
            <input
              placeholder="1234567890"
              value={integrations.quickbooksCompanyId}
              onChange={(e) => setIntegrations({ ...integrations, quickbooksCompanyId: e.target.value })}
            />
          </Field>
          <Field label="Google Calendar ID">
            <input
              placeholder="me@example.com"
              value={integrations.googleCalendarId}
              onChange={(e) => setIntegrations({ ...integrations, googleCalendarId: e.target.value })}
            />
          </Field>
          <Field label="Twilio Account SID">
            <input
              placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              value={integrations.twilioSid}
              onChange={(e) => setIntegrations({ ...integrations, twilioSid: e.target.value })}
            />
          </Field>
          <Field label="Vapi API Key">
            <input
              placeholder="vapi_live_…"
              value={integrations.vapiKey}
              onChange={(e) => setIntegrations({ ...integrations, vapiKey: e.target.value })}
            />
          </Field>
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications">
        <div className="grid grid-3">
          <Field label="Owner email">
            <input
              type="email"
              value={notify.ownerEmail}
              onChange={(e) => setNotify({ ...notify, ownerEmail: e.target.value })}
            />
          </Field>
          <Field label="Owner SMS">
            <input
              value={notify.ownerSms}
              onChange={(e) => setNotify({ ...notify, ownerSms: e.target.value })}
            />
          </Field>
          <Field label="Summaries">
            <div className="toggles-inline">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={notify.dailySummary}
                  onChange={(e) => setNotify({ ...notify, dailySummary: e.target.checked })}
                />
                <span>Daily</span>
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={notify.weeklySummary}
                  onChange={(e) => setNotify({ ...notify, weeklySummary: e.target.checked })}
                />
                <span>Weekly</span>
              </label>
            </div>
          </Field>
        </div>
      </Section>

      {/* API Keys */}
      <Section title="API Keys">
        <div className="grid grid-3">
          <Field label="Public Key">
            <div className="api-row">
              <code className="code">{apiKeys.publicKey}</code>
              <button className="btn" onClick={() => navigator.clipboard.writeText(apiKeys.publicKey)}>Copy</button>
            </div>
          </Field>
          <Field label="Secret Key">
            <div className="api-row">
              <code className="code">{apiKeys.showSecret ? apiKeys.secretKey : "sec_************"}</code>
              <button className="btn" onClick={() => setApiKeys(k => ({ ...k, showSecret: !k.showSecret }))}>
                {apiKeys.showSecret ? "Hide" : "Show"}
              </button>
              <button className="btn" onClick={regenerateSecret}>Regenerate</button>
            </div>
          </Field>
        </div>
      </Section>

      {/* Data & Privacy */}
      <Section title="Data & Privacy">
        <div className="grid grid-3">
          <Field label="Data retention (days)">
            <input
              type="number"
              min="7"
              value={privacy.dataRetentionDays}
              onChange={(e) => setPrivacy({ ...privacy, dataRetentionDays: Number(e.target.value || 0) })}
            />
          </Field>
          <Field label="Mask phone numbers in UI">
            <label className="toggle">
              <input
                type="checkbox"
                checked={privacy.maskPhoneInUI}
                onChange={(e) => setPrivacy({ ...privacy, maskPhoneInUI: e.target.checked })}
              />
              <span>Enabled</span>
            </label>
          </Field>
        </div>
      </Section>

      <div className="settings-actions">
        <button className="btn" onClick={() => window.location.reload()}>Discard</button>
        <button className="btn btn-primary" onClick={saveAll} disabled={saving}>
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ---------- tiny building blocks ----------
function Section({ title, children }) {
  return (
    <section className="card">
      <div className="card-title">{title}</div>
      {children}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <div className="field-control">{children}</div>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="toggle-row">
      <div>{label}</div>
      <label className="toggle">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{checked ? "Enabled" : "Disabled"}</span>
      </label>
    </div>
  );
}