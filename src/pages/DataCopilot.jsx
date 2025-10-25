// src/components/DataCopilot.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * DataCopilot
 * - A chat-style control panel where owners can ask about their data
 *   and trigger actions (run reports, schedule callbacks, send broadcasts, etc).
 *
 * Props (all optional — wire up to your back end when ready):
 * - onAsk(prompt: string): Promise<{ text: string, actions?: Array }>
 * - onRunQuery(payload): Promise<string>
 * - onCreateTask(payload): Promise<string>
 * - onSchedule(payload): Promise<string>
 * - onBroadcast(payload): Promise<string>
 * - suggestions: string[] (chips shown above input)
 * - title: string
 * - subtitle: string
 */
export default function DataCopilot({
  onAsk,
  onRunQuery,
  onCreateTask,
  onSchedule,
  onBroadcast,
  suggestions = [
    "Show bookings & revenue last 7 days",
    "Which channels drove the most leads this week?",
    "Text all missed-call customers an apology + link",
    "Create tasks: follow up with overdue invoices",
  ],
  title = "AI Copilot",
  subtitle = "Ask about your data and trigger actions",
}) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text:
        "Hi! I can analyze your KPIs, pull reports, and execute actions (texts, tasks, schedules) based on your data. Try: “Show bookings and revenue for the past 7 days.”",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // if assistant proposes an action that needs confirmation

  const listRef = useRef(null);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const handleSend = async (prompt) => {
    const text = (prompt ?? input).trim();
    if (!text || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setBusy(true);

    try {
      // 1) Ask your backend LLM / agent
      let reply;
      if (onAsk) {
        reply = await onAsk(text);
      } else {
        // --- Fake, local “intents” so the UI feels real before wiring backend ---
        reply = mockRouter(text);
      }

      // 2) Render assistant text
      if (reply?.text) {
        setMessages((m) => [...m, { role: "assistant", text: reply.text }]);
      }

      // 3) If assistant proposed actions, render “action cards”
      if (Array.isArray(reply?.actions) && reply.actions.length) {
        setPendingAction({ options: reply.actions, original: text });
      } else {
        setPendingAction(null);
      }
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: `Sorry — I hit an error: ${e?.message || "Unknown error"}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (action) => {
    // action: { type, title, payload }
    setPendingAction(null);
    setBusy(true);
    setMessages((m) => [...m, { role: "assistant", text: `Running: ${action.title}…` }]);

    try {
      let result = "";
      if (action.type === "run_query") {
        result = (await onRunQuery?.(action.payload)) ?? mockComplete("Query executed");
      } else if (action.type === "create_task") {
        result = (await onCreateTask?.(action.payload)) ?? mockComplete("Tasks created");
      } else if (action.type === "schedule") {
        result = (await onSchedule?.(action.payload)) ?? mockComplete("Schedules created");
      } else if (action.type === "broadcast") {
        result = (await onBroadcast?.(action.payload)) ?? mockComplete("Broadcast sent");
      } else {
        result = "Action completed.";
      }
      setMessages((m) => [...m, { role: "assistant", text: result }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: `Action failed: ${e?.message || "Unknown error"}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const cancelAction = () => setPendingAction(null);

  return (
    <div className="card copilot">
      <CopilotStyleTag />

      {/* Header */}
      <div className="copilot__head">
        <div>
          <div className="h2" style={{ margin: 0 }}>{title}</div>
          {subtitle && <div className="muted">{subtitle}</div>}
        </div>

        {/* Quick stat chips (fake placeholders — swap for live KPIs if you want) */}
        <div className="copilot__chips">
          <Chip label="MTD Revenue $128k" />
          <Chip label="Leads 312 (↑12%)" />
          <Chip label="CSAT 4.7/5" />
        </div>
      </div>

      {/* Conversation */}
      <div className="copilot__main">
        <div className="copilot__stream" ref={listRef}>
          {messages.map((m, i) => (
            <Bubble key={i} role={m.role} text={m.text} />
          ))}

          {busy && (
            <div className="copilot__typing">
              <span className="dot" /><span className="dot" /><span className="dot" />
            </div>
          )}
        </div>

        {/* Suggested prompts */}
        {!!suggestions?.length && (
          <div className="copilot__sugs">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                className="btn btn-pill btn-ghost"
                onClick={() => handleSend(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Pending action cards */}
        {pendingAction?.options?.length ? (
          <div className="copilot__actions">
            <div className="card-title">Proposed Actions</div>
            <div className="copilot__action-list">
              {pendingAction.options.map((a, i) => (
                <div className="copilot__action" key={i}>
                  <div className="copilot__action-meta">
                    <div className="copilot__action-title">{a.title}</div>
                    {a.summary && <div className="muted">{a.summary}</div>}
                    {a.preview && (
                      <pre className="code">{JSON.stringify(a.preview, null, 2)}</pre>
                    )}
                  </div>
                  <div className="copilot__action-ctas">
                    <button className="btn btn-primary" onClick={() => runAction(a)}>Run</button>
                    <button className="btn" onClick={cancelAction}>Dismiss</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Composer */}
        <form
          className="copilot__composer"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            className="input"
            placeholder="Ask about your data or say what to do…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={busy}
          />
          <button className="btn btn-primary" disabled={busy || !input.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

/* ===== UI bits ===== */

function Bubble({ role, text }) {
  const mine = role === "user";
  return (
    <div className={`copilot__bubble ${mine ? "me" : "ai"}`}>
      <div className="copilot__bubble-inner">{text}</div>
    </div>
  );
}

function Chip({ label }) {
  return <div className="copilot__chip">{label}</div>;
}

/* ===== Mock helpers (remove when wired) ===== */

function mockRouter(prompt) {
  const p = prompt.toLowerCase();

  // Simple intent guesses (replace with LLM tool-calling)
  if (p.includes("bookings") || p.includes("revenue")) {
    return {
      text:
        "Here’s a quick view of the last 7 days:\n• Bookings: 64\n• Revenue: $28,430\n• Avg. job value: $444\n\nI can save a detailed report to CSV or text missed-call customers with a link to book.",
      actions: [
        {
          type: "run_query",
          title: "Export 7-day Bookings & Revenue (CSV)",
          summary: "Generate CSV and store in /reports",
          payload: { report: "bookings_revenue_7d", format: "csv" },
        },
        {
          type: "broadcast",
          title: "Text missed-call customers a booking link",
          summary: "Sends SMS to 18 contacts from the last 72h",
          payload: { segment: "missed_calls_72h", template: "apology_link" },
          preview: {
            segmentCount: 18,
            message:
              "Sorry we missed you! Tap to book a time that works best: https://example.com/schedule",
          },
        },
      ],
    };
  }

  if (p.includes("invoice") || p.includes("overdue")) {
    return {
      text:
        "I found 11 overdue invoices (>$50, 15–45 days). I can create follow-up tasks or email statements.",
      actions: [
        {
          type: "create_task",
          title: "Create follow-up tasks for overdue invoices",
          summary: "Assign to Billing queue, due tomorrow",
          payload: { list: "billing_overdue", due: "tomorrow" },
        },
        {
          type: "broadcast",
          title: "Email statements to overdue accounts",
          summary: "Uses polite reminder template",
          payload: { segment: "overdue_invoices_45d", channel: "email" },
        },
      ],
    };
  }

  if (p.includes("schedule") || p.includes("availability")) {
    return {
      text:
        "Based on your calendar, you have 7 open same-day slots. Want me to promote them to your top lead channels for the next 3 hours?",
      actions: [
        {
          type: "schedule",
          title: "Promote open slots to top channels",
          summary: "Google LSA + SMS to hot leads",
          payload: { hours: 3, channels: ["lsa", "sms_hot"] },
        },
      ],
    };
  }

  return {
    text:
      "Got it. I can summarize KPIs, export reports, contact customers, create tasks, and more. Try: “Which channels drove the most leads this week?”",
  };
}

function mockComplete(msg) {
  return `${msg} ✅`;
}

/* ===== Namespaced styles (no conflicts) ===== */
function CopilotStyleTag() {
  const css = `
  .copilot {
    display: grid;
    gap: 14px;
  }
  .copilot__head {
    display: flex; align-items: center; justify-content: space-between; gap: 14px;
  }
  .copilot__chips {
    display: flex; gap: 8px; flex-wrap: wrap;
  }
  .copilot__chip {
    padding: 6px 10px; border-radius: 999px;
    border: 1px solid var(--border);
    color: var(--text);
    background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.02));
    font-size: 12px;
  }

  .copilot__main { display: grid; gap: 12px; }
  .copilot__stream {
    max-height: 420px; overflow: auto;
    padding: 10px; border: 1px solid var(--border);
    border-radius: 12px;
    background:
      linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)),
      rgba(0,0,0,0.12);
  }
  .copilot__typing { display:flex; gap:6px; padding: 8px 12px; }
  .copilot__typing .dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--muted); opacity: .7;
    animation: copilot-blink 1.4s infinite ease-in-out;
  }
  .copilot__typing .dot:nth-child(2){ animation-delay: .2s; }
  .copilot__typing .dot:nth-child(3){ animation-delay: .4s; }
  @keyframes copilot-blink {
    0%, 80%, 100% { transform: translateY(0); opacity: .5; }
    40% { transform: translateY(-3px); opacity: 1; }
  }

  .copilot__bubble { display:flex; margin: 10px 0; }
  .copilot__bubble .copilot__bubble-inner {
    padding: 10px 12px; border-radius: 12px; max-width: 78%;
    border: 1px solid var(--border);
    background: linear-gradient(180deg, rgba(15,23,42,0.96), rgba(15,23,42,0.80));
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
    white-space: pre-wrap;
  }
  .copilot__bubble.me { justify-content: flex-end; }
  .copilot__bubble.me .copilot__bubble-inner {
    background:
      linear-gradient(180deg, rgba(34,211,238,0.10), rgba(34,211,238,0.04)),
      linear-gradient(180deg, rgba(15,23,42,0.96), rgba(15,23,42,0.86));
    border-color: rgba(34,211,238,0.25);
  }

  .copilot__sugs { display:flex; gap: 8px; flex-wrap: wrap; }
  .copilot__actions { display:grid; gap: 10px; }
  .copilot__action-list { display:grid; gap: 10px; }
  .copilot__action {
    border: 1px solid var(--border); border-radius: 12px; padding: 12px;
    background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
    display: grid; gap: 10px;
  }
  .copilot__action-meta { display:grid; gap: 6px; }
  .copilot__action-title { font-weight: 700; letter-spacing: .2px; }
  .copilot__action-ctas { display:flex; gap: 8px; }

  .copilot__composer { display: grid; grid-template-columns: 1fr auto; gap: 8px; }

  @media (max-width: 740px){
    .copilot__head { flex-direction: column; align-items: flex-start; gap: 8px; }
    .copilot__bubble .copilot__bubble-inner { max-width: 100%; }
  }
  `;
  return <style>{css}</style>;
}