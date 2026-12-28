import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";
import { SectionCard } from "../common/SectionCard.jsx";
import { Tooltip } from "../common/Tooltip.jsx";

export function WarmupPanel({ token, smtpProfiles }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    smtpProfileId: "",
    targetDailyVolume: 100,
    durationDays: 14,
    startVolume: 5,
    rampMultiplier: 1.3,
    replyRate: 30
  });
  const [formBusy, setFormBusy] = useState(false);

  async function loadAccounts() {
    try {
      const data = await api.listWarmupAccounts(token);
      setAccounts(data.items || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts();
    const interval = setInterval(loadAccounts, 30000);
    return () => clearInterval(interval);
  }, [token]);

  async function handleStart(e) {
    e.preventDefault();
    if (!formData.smtpProfileId) return;
    setFormBusy(true);
    try {
      await api.startWarmup(formData, token);
      setShowForm(false);
      loadAccounts();
    } catch (err) {
      alert(err.message);
    } finally {
      setFormBusy(false);
    }
  }

  async function handlePause(id) {
    try {
      await api.pauseWarmup(id, token);
      loadAccounts();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleResume(id) {
    try {
      await api.resumeWarmup(id, token);
      loadAccounts();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <div>
          <span className="page-header__eyebrow">Inbox Warmup</span>
          <h2>Warmup Engine</h2>
          <p>New email accounts need reputation building before high-volume sending. The warmup engine gradually increases your daily send volume while simulating engagement (opens & replies) to signal ISPs that your inbox is trustworthy.</p>
          <div style={{ marginTop: "12px", padding: "12px 16px", background: "rgba(185,107,49,0.08)", borderRadius: "8px", fontSize: "0.85rem", lineHeight: "1.5" }}>
            <strong>How it works:</strong> Day 1 → sends 5 emails. Each day volume increases by 30%. Simulated replies are generated to mimic real conversations. After 14 days your inbox is ready for campaigns.
          </div>
        </div>
        <div>
          <button className="button button--solid" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ Start Warmup"}
          </button>
        </div>
      </div>

      {/* Start Warmup Form */}
      {showForm && (
        <SectionCard title="Configure Warmup" style={{ marginBottom: "20px" }}>
          <form onSubmit={handleStart} className="grid grid--two" style={{ gap: "12px" }}>
            <label className="field" style={{ gridColumn: "span 2" }}>
              <span>SMTP Profile</span>
              <select value={formData.smtpProfileId} onChange={(e) => setFormData({ ...formData, smtpProfileId: e.target.value })}>
                <option value="">Select a profile...</option>
                {(smtpProfiles || []).map((p) => (
                  <option key={p._id || p.id} value={p._id || p.id}>{p.name} ({p.fromEmail})</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Target Daily Volume <Tooltip text="Final daily email count after warmup completes. Your inbox will ramp up to this number." /></span>
              <input type="number" value={formData.targetDailyVolume} onChange={(e) => setFormData({ ...formData, targetDailyVolume: +e.target.value })} min={10} max={1000} />
            </label>
            <label className="field">
              <span>Duration (days) <Tooltip text="How many days the warmup lasts. 14 days is standard for most providers." /></span>
              <input type="number" value={formData.durationDays} onChange={(e) => setFormData({ ...formData, durationDays: +e.target.value })} min={7} max={60} />
            </label>
            <label className="field">
              <span>Start Volume (day 1) <Tooltip text="Number of emails sent on the first day. Start low (3-5) for brand new accounts." /></span>
              <input type="number" value={formData.startVolume} onChange={(e) => setFormData({ ...formData, startVolume: +e.target.value })} min={1} max={50} />
            </label>
            <label className="field">
              <span>Ramp Multiplier <Tooltip text="Daily volume increase factor. 1.3 means 30% more emails each day." /></span>
              <input type="number" step="0.1" value={formData.rampMultiplier} onChange={(e) => setFormData({ ...formData, rampMultiplier: +e.target.value })} min={1.1} max={2.0} />
            </label>
            <label className="field">
              <span>Simulated Reply Rate % <Tooltip text="Percentage of warmup emails that get fake replies. Higher = faster reputation build, but 20-40% is most natural." /></span>
              <input type="number" value={formData.replyRate} onChange={(e) => setFormData({ ...formData, replyRate: +e.target.value })} min={10} max={80} />
            </label>
            <div style={{ gridColumn: "span 2" }}>
              <button type="submit" className="button button--solid" disabled={formBusy || !formData.smtpProfileId}>
                {formBusy ? "Starting..." : "Start Warmup"}
              </button>
            </div>
          </form>
        </SectionCard>
      )}

      {/* Warmup Accounts List */}
      {loading ? (
        <p style={{ color: "var(--color-text-muted)" }}>Loading warmup accounts...</p>
      ) : accounts.length === 0 ? (
        <SectionCard title="No Active Warmups">
          <p style={{ color: "var(--color-text-muted)" }}>Start warming up a sender account to build reputation before sending campaigns.</p>
        </SectionCard>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
          {accounts.map((account) => (
            <WarmupCard key={account._id} account={account} onPause={handlePause} onResume={handleResume} />
          ))}
        </div>
      )}
    </div>
  );
}

function WarmupCard({ account, onPause, onResume }) {
  const profile = account.smtpProfile || {};
  const state = account.state || {};
  const config = account.config || {};
  const progress = config.durationDays > 0 ? Math.round((state.currentDay / config.durationDays) * 100) : 0;

  return (
    <div className="section-card" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <div>
          <strong>{profile.name || "Unknown Profile"}</strong>
          <br />
          <small style={{ color: "var(--color-text-muted)" }}>{profile.fromEmail}</small>
        </div>
        <span className={`badge badge--${getStatusColor(account.status)}`}>{account.status}</span>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: "12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "4px" }}>
          <span>Day {state.currentDay} of {config.durationDays}</span>
          <span>{progress}%</span>
        </div>
        <div style={{ height: "6px", background: "var(--color-border)", borderRadius: "3px", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress}%`, background: "var(--color-primary)", transition: "width 0.3s" }}></div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", fontSize: "0.8rem", marginBottom: "12px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600 }}>{state.sentToday || 0}/{state.currentDailyLimit || 0}</div>
          <div style={{ color: "var(--color-text-muted)" }}>Today</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600 }}>{state.totalSent || 0}</div>
          <div style={{ color: "var(--color-text-muted)" }}>Total Sent</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600 }}>{state.totalReplies || 0}</div>
          <div style={{ color: "var(--color-text-muted)" }}>Replies</div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "8px" }}>
        {account.status === "active" && (
          <button className="button button--small button--ghost" onClick={() => onPause(account.smtpProfile?._id || account.smtpProfile)}>Pause</button>
        )}
        {account.status === "paused" && (
          <button className="button button--small button--solid" onClick={() => onResume(account.smtpProfile?._id || account.smtpProfile)}>Resume</button>
        )}
        {account.failureReason && (
          <small style={{ color: "var(--color-danger)", marginLeft: "auto" }}>{account.failureReason}</small>
        )}
      </div>
    </div>
  );
}

function getStatusColor(status) {
  switch (status) {
    case "active": return "success";
    case "paused": return "warning";
    case "completed": return "default";
    case "failed": return "danger";
    default: return "default";
  }
}
