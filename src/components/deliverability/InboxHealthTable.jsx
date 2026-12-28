import { useState } from "react";
import { api } from "../../lib/api.js";

export function InboxHealthTable({ items, token, onRefresh }) {
  const [actionLoading, setActionLoading] = useState("");

  async function handlePause(id, name) {
    setActionLoading(id);
    try {
      await api.pauseInbox(id, { reason: "Manually paused from dashboard" }, token);
      onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading("");
    }
  }

  async function handleResume(id) {
    setActionLoading(id);
    try {
      await api.resumeInbox(id, token);
      onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading("");
    }
  }

  if (!items || items.length === 0) {
    return <p style={{ color: "var(--color-text-muted)", padding: "16px 0" }}>No sender accounts configured yet. Add SMTP profiles to see health data.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Account</th>
            <th>Score</th>
            <th>Status</th>
            <th>Sent Today</th>
            <th>Bounce %</th>
            <th>Complaint %</th>
            <th>Open %</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div>
                  <strong>{item.name}</strong>
                  <br />
                  <small style={{ color: "var(--color-text-muted)" }}>{item.fromEmail}</small>
                </div>
              </td>
              <td>
                <span className={`health-score health-score--${getScoreClass(item.score)}`}>
                  {item.score}
                </span>
              </td>
              <td>
                <span className={`badge badge--${getStatusColor(item.status)}`}>
                  {item.status}
                </span>
              </td>
              <td>{item.sentToday} / {item.dailyLimit}</td>
              <td>{item.bounceRate}</td>
              <td>{item.complaintRate}</td>
              <td>{item.openRate}</td>
              <td>
                {item.status === "paused" || item.status === "critical" ? (
                  <button
                    className="button button--small button--ghost"
                    onClick={() => handleResume(item.id)}
                    disabled={actionLoading === item.id}
                  >
                    Resume
                  </button>
                ) : (
                  <button
                    className="button button--small button--ghost"
                    onClick={() => handlePause(item.id, item.name)}
                    disabled={actionLoading === item.id}
                    style={{ color: "var(--color-danger)" }}
                  >
                    Pause
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function getScoreClass(score) {
  if (score >= 70) return "good";
  if (score >= 40) return "warn";
  return "bad";
}

function getStatusColor(status) {
  switch (status) {
    case "healthy": return "success";
    case "warning": return "warning";
    case "critical": return "danger";
    case "paused": return "default";
    default: return "default";
  }
}
