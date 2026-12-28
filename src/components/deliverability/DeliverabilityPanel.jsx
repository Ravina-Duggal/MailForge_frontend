import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";
import { StatCard } from "../common/StatCard.jsx";
import { SectionCard } from "../common/SectionCard.jsx";
import { InboxHealthTable } from "./InboxHealthTable.jsx";
import { ISPStatsGrid } from "./ISPStatsGrid.jsx";
import { BlacklistChecker } from "./BlacklistChecker.jsx";
import { SuppressionPanel } from "./SuppressionPanel.jsx";

export function DeliverabilityPanel({ token }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOverview() {
    try {
      setLoading(true);
      const data = await api.getDeliverabilityOverview(token);
      setOverview(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
    const interval = setInterval(loadOverview, 60000);
    return () => clearInterval(interval);
  }, [token]);

  if (loading && !overview) {
    return <div className="page-centered"><p style={{ color: "var(--color-text-muted)" }}>Loading deliverability data...</p></div>;
  }

  if (error && !overview) {
    return <div className="page-centered"><p className="message message--error">{error}</p></div>;
  }

  const metrics = overview?.campaignMetrics || {};

  return (
    <div className="deliverability-panel">
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <div>
          <span className="page-header__eyebrow">Deliverability Intelligence</span>
          <h2>Sender Reputation & Health</h2>
          <p>Monitor inbox placement, sender health scores, ISP throttling, and domain authentication — all in one place.</p>
          <div style={{ marginTop: "12px", padding: "12px 16px", background: "rgba(185,107,49,0.08)", borderRadius: "8px", fontSize: "0.85rem", lineHeight: "1.5" }}>
            <strong>Key metrics to watch:</strong> Keep bounce rate below 3%, complaint rate below 0.1%, and open rate above 20%. The system auto-pauses accounts that exceed safe thresholds.
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px", marginBottom: "24px" }}>
        <StatCard label="Sent (30d)" value={metrics.totalSent || 0} />
        <StatCard label="Open Rate" value={metrics.openRate || "0%"} tone={parseFloat(metrics.openRate) > 20 ? "success" : "warning"} />
        <StatCard label="Click Rate" value={metrics.clickRate || "0%"} />
        <StatCard label="Reply Rate" value={metrics.replyRate || "0%"} tone={parseFloat(metrics.replyRate) > 5 ? "success" : "default"} />
        <StatCard label="Bounce Rate" value={metrics.bounceRate || "0%"} tone={parseFloat(metrics.bounceRate) > 3 ? "danger" : "success"} />
        <StatCard label="Unsubscribe" value={metrics.unsubscribeRate || "0%"} />
      </div>

      {/* Inbox Health */}
      <SectionCard title="Inbox Health" subtitle="Per-sender account health scores and sending stats">
        <InboxHealthTable items={overview?.inboxHealth || []} token={token} onRefresh={loadOverview} />
      </SectionCard>

      {/* Domain Auth Status */}
      <SectionCard title="Domain Authentication" subtitle="SPF, DKIM, and DMARC status for your domains" style={{ marginTop: "20px" }}>
        {overview?.domains?.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Domain</th>
                  <th>Status</th>
                  <th>SPF</th>
                  <th>DKIM</th>
                  <th>DMARC</th>
                </tr>
              </thead>
              <tbody>
                {overview.domains.map((d, i) => (
                  <tr key={i}>
                    <td><strong>{d.domain}</strong></td>
                    <td><span className={`badge badge--${d.status === "verified" ? "success" : "warning"}`}>{d.status}</span></td>
                    <td><DnsStatusBadge status={d.spf} /></td>
                    <td><DnsStatusBadge status={d.dkim} /></td>
                    <td><DnsStatusBadge status={d.dmarc} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: "var(--color-text-muted)", padding: "16px 0" }}>No domains added yet.</p>
        )}
      </SectionCard>

      {/* ISP Stats */}
      <SectionCard title="ISP Sending Stats" subtitle="Per-provider rate limits and usage (today)" style={{ marginTop: "20px" }}>
        <ISPStatsGrid token={token} />
      </SectionCard>

      {/* Blacklist Checker */}
      <SectionCard title="Blacklist Check" subtitle="Check if your domain is listed on common RBLs" style={{ marginTop: "20px" }}>
        <BlacklistChecker token={token} />
      </SectionCard>

      {/* Queue Status */}
      {overview?.queue ? (
        <SectionCard title="Email Queue" subtitle="Current BullMQ queue status" style={{ marginTop: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "12px" }}>
            <StatCard label="Waiting" value={overview.queue.waiting} />
            <StatCard label="Active" value={overview.queue.active} tone={overview.queue.active > 0 ? "success" : "default"} />
            <StatCard label="Delayed" value={overview.queue.delayed} />
            <StatCard label="Completed" value={overview.queue.completed} />
            <StatCard label="Failed" value={overview.queue.failed} tone={overview.queue.failed > 0 ? "danger" : "default"} />
          </div>
        </SectionCard>
      ) : null}

      {/* Suppression List Management */}
      <SectionCard title="Suppression List" subtitle="Manage emails blocked from future sends" style={{ marginTop: "20px" }}>
        <SuppressionPanel token={token} />
      </SectionCard>
    </div>
  );
}

function DnsStatusBadge({ status }) {
  const colors = { pass: "success", fail: "danger", pending: "warning" };
  return <span className={`badge badge--${colors[status] || "default"}`}>{status || "—"}</span>;
}
