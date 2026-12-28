import { useEffect, useState } from "react";
import { Search, RefreshCw } from "lucide-react";

import { ProgressBar } from "../common/ProgressBar.jsx";
import { SectionCard } from "../common/SectionCard.jsx";
import { StatCard } from "../common/StatCard.jsx";

export function CampaignsPanel({
  campaigns,
  selectedCampaignId,
  filters,
  token,
  onChangeFilters,
  onSelectCampaign,
  onPauseCampaign,
  onResumeCampaign,
  onStopCampaign,
  onRetryCampaign,
  onArchiveCampaign,
  onUnarchiveCampaign,
  onDeleteCampaign,
  onExportCampaign
}) {
  const [busyAction, setBusyAction] = useState(null);

  useEffect(() => {
    if (!selectedCampaignId && campaigns.length > 0) {
      onSelectCampaign(campaigns[0]._id);
    }
  }, [campaigns, selectedCampaignId, onSelectCampaign]);

  const selectedCampaign = campaigns.find((campaign) => campaign._id === selectedCampaignId);

  async function handleAction(actionFn, actionName) {
    setBusyAction(actionName);
    try {
      await actionFn();
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="page-grid">
      <SectionCard title="Campaign History" subtitle="Track progress, pause, resume, retry failures, or export results.">
        <div className="campaigns-filter-bar">
          <div className="search-input-wrapper">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={filters.search}
              onChange={(e) => onChangeFilters(prev => ({ ...prev, search: e.target.value }))}
            />
          </div>
          <label className="checkbox-toggle">
            <input
              type="checkbox"
              checked={filters.archived}
              onChange={(e) => onChangeFilters(prev => ({ ...prev, archived: e.target.checked }))}
            />
            <span className="checkbox-toggle__label">Show Archived</span>
          </label>
        </div>

        {campaigns.length ? (
          <div className="campaign-list">
            {campaigns.map((campaign) => {
              const isActive = selectedCampaignId === campaign._id;
              const statusColor = 
                campaign.status === "running" ? "#22c55e" : 
                campaign.status === "paused" ? "#f59e0b" : 
                campaign.status === "completed" ? "var(--color-primary)" : "#64748b";

              return (
                <div 
                  key={campaign._id} 
                  className={`campaign-item ${isActive ? "campaign-item--active" : ""}`}
                  onClick={() => onSelectCampaign(campaign._id)}
                >
                  <div className="campaign-item__main">
                    <div className="campaign-item__info">
                      <h3>{campaign.name}</h3>
                      <div className="campaign-item__meta">
                        <span className="status-badge" style={{ backgroundColor: `${statusColor}15`, color: statusColor }}>
                          {campaign.status}
                        </span>
                        <span>{new Date(campaign.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="campaign-item__stats">
                      <div className="mini-stat">
                        <label>Total</label>
                        <strong>{campaign.progress?.total || 0}</strong>
                      </div>
                      <div className="mini-stat">
                        <label>Sent</label>
                        <strong>{campaign.progress?.sent || 0}</strong>
                      </div>
                      <div className="mini-stat">
                        <label>Failed</label>
                        <strong>{campaign.progress?.failed || 0}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="campaign-item__progress">
                    <div className="progress-bar-bg">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${campaign.progress?.progressPercent || 0}%`, backgroundColor: statusColor }} 
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="placeholder-copy">No campaigns yet. Create one from the Compose tab.</p>
        )}
      </SectionCard>

      {selectedCampaign ? (
        <SectionCard
          title={selectedCampaign.name}
          subtitle={`Status: ${selectedCampaign.status}`}
          actions={
            <div className="button-group" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {selectedCampaign.status === "running" ? (
                <button type="button" className="button button--ghost" disabled={!!busyAction} onClick={() => handleAction(() => onPauseCampaign(selectedCampaign._id), "pause")}>
                  {busyAction === "pause" ? <><RefreshCw size={14} className="spin" /> Pausing…</> : "Pause"}
                </button>
              ) : null}
              {selectedCampaign.status === "paused" ? (
                <button type="button" className="button button--ghost" disabled={!!busyAction} onClick={() => handleAction(() => onResumeCampaign(selectedCampaign._id), "resume")}>
                  {busyAction === "resume" ? <><RefreshCw size={14} className="spin" /> Resuming…</> : "Resume"}
                </button>
              ) : null}
              {selectedCampaign.status === "running" || selectedCampaign.status === "paused" ? (
                <button type="button" className="button button--ghost" disabled={!!busyAction} onClick={() => handleAction(() => onStopCampaign(selectedCampaign._id), "stop")}>
                  {busyAction === "stop" ? <><RefreshCw size={14} className="spin" /> Stopping…</> : "Stop"}
                </button>
              ) : null}
              {(selectedCampaign.progress?.failed > 0 || selectedCampaign.progress?.cancelled > 0) && (
                <button type="button" className="button button--ghost" disabled={!!busyAction} onClick={() => handleAction(() => onRetryCampaign(selectedCampaign._id), "retry")}>
                  {busyAction === "retry" ? <><RefreshCw size={14} className="spin" /> Retrying…</> : "Retry failed"}
                </button>
              )}
              {!selectedCampaign.isArchived && (
                <button type="button" className="button button--ghost" disabled={!!busyAction} onClick={() => handleAction(() => onArchiveCampaign(selectedCampaign._id), "archive")}>
                  {busyAction === "archive" ? <><RefreshCw size={14} className="spin" /> Archiving…</> : "Archive"}
                </button>
              )}
              {selectedCampaign.isArchived && (
                <button type="button" className="button button--ghost" disabled={!!busyAction} onClick={() => handleAction(() => onUnarchiveCampaign(selectedCampaign._id), "unarchive")}>
                  {busyAction === "unarchive" ? <><RefreshCw size={14} className="spin" /> Unarchiving…</> : "Unarchive"}
                </button>
              )}
              <button
                type="button"
                className="button button--ghost"
                style={{ color: "#ef4444" }}
                disabled={!!busyAction}
                onClick={() => {
                  if (window.confirm("Are you sure you want to permanently delete this campaign? This cannot be undone.")) {
                    handleAction(() => onDeleteCampaign(selectedCampaign._id), "delete");
                  }
                }}
              >
                {busyAction === "delete" ? <><RefreshCw size={14} className="spin" /> Deleting…</> : "Delete"}
              </button>
              <div className="export-dropdown-container" style={{ position: "relative" }}>
                <button 
                  type="button" 
                  className="button button--solid" 
                  disabled={!!busyAction}
                  onClick={(e) => {
                    const menu = e.currentTarget.nextElementSibling;
                    menu.style.display = menu.style.display === "block" ? "none" : "block";
                  }}
                >
                  Export Data ▾
                </button>
                <div className="custom-select-menu" style={{ display: "none", position: "absolute", right: 0, top: "100%", zIndex: 10, width: "160px" }}>
                  <ul className="custom-select-list">
                    <li className="custom-select-item" onClick={() => onExportCampaign(selectedCampaign._id, selectedCampaign.name)}>
                      Export All
                    </li>
                    <li className="custom-select-item" onClick={() => onExportCampaign(selectedCampaign._id, selectedCampaign.name, "sent")}>
                      Sent Emails
                    </li>
                    <li className="custom-select-item" onClick={() => onExportCampaign(selectedCampaign._id, selectedCampaign.name, "pending")}>
                      Pending Emails
                    </li>
                    {selectedCampaign.duplicateEmails?.length > 0 && (
                      <li className="custom-select-item" onClick={() => onExportCampaign(selectedCampaign._id, selectedCampaign.name, "duplicate")}>
                        Duplicate Emails
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          }
        >
          <div className="stack">
            {/* Campaign Info Section */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", padding: "16px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "0.85rem" }}>
              <div>
                <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Subject</span>
                <strong>{selectedCampaign.subjectTemplate || "—"}</strong>
              </div>
              <div>
                <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Sender</span>
                <strong>{selectedCampaign.senderMode === "verifiedEmail" ? (selectedCampaign.verifiedSender?.fromEmail || "Verified Email") : selectedCampaign.senderMode === "smtpProfile" ? (selectedCampaign.smtpProfile?.fromEmail || "SMTP Profile") : "One-time SMTP"}</strong>
              </div>
              <div>
                <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Created</span>
                <strong>{new Date(selectedCampaign.createdAt).toLocaleString()}</strong>
              </div>
              <div>
                <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Sender Mode</span>
                <strong style={{ textTransform: "capitalize" }}>{selectedCampaign.senderMode?.replace(/([A-Z])/g, " $1") || "—"}</strong>
              </div>
              <div>
                <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Attachments</span>
                <strong>{selectedCampaign.attachments?.length || 0} file(s)</strong>
                {selectedCampaign.attachments?.length > 0 && (
                  <div style={{ marginTop: "4px", display: "flex", gap: "4px", flexWrap: "wrap" }}>
                    {selectedCampaign.attachments.map((f, i) => (
                      <a
                        key={i}
                        href={`${import.meta.env.VITE_API_BASE || "/api"}/resumes/${f._id || f}/download?token=${token}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ padding: "3px 10px", background: "#e2e8f0", borderRadius: "6px", fontSize: "0.75rem", textDecoration: "none", color: "#1e293b", cursor: "pointer" }}
                      >
                        📎 {f.fileName || f.name || `File ${i + 1}`}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Duplicates Found</span>
                <strong style={{ color: selectedCampaign.duplicateEmails?.length > 0 ? "#d97706" : "#16a34a" }}>
                  {selectedCampaign.duplicateEmails?.length || 0}
                </strong>
              </div>
              {selectedCampaign.scheduledFor && (
                <div>
                  <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Scheduled For</span>
                  <strong>{new Date(selectedCampaign.scheduledFor).toLocaleString()}</strong>
                </div>
              )}
              {selectedCampaign.completedAt && (
                <div>
                  <span style={{ color: "#64748b", display: "block", marginBottom: "2px" }}>Completed At</span>
                  <strong>{new Date(selectedCampaign.completedAt).toLocaleString()}</strong>
                </div>
              )}
            </div>

            {/* Message Preview */}
            {selectedCampaign.bodyTemplate && (
              <details style={{ border: "1px solid #e2e8f0", borderRadius: "12px", overflow: "hidden" }}>
                <summary style={{ padding: "12px 16px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem", background: "#fafbfc" }}>
                  View Email Message
                </summary>
                <div style={{ padding: "16px", whiteSpace: "pre-wrap", fontSize: "0.85rem", lineHeight: 1.6, color: "#475569", maxHeight: "300px", overflowY: "auto" }}>
                  {selectedCampaign.bodyTemplate}
                </div>
              </details>
            )}

            <div className="stats-grid">
              <StatCard label="Sent" value={selectedCampaign.progress?.sent || 0} />
              <StatCard label="Pending" value={selectedCampaign.progress?.pending || 0} />
              <StatCard label="Failed" value={selectedCampaign.progress?.failed || 0} tone="warning" />
              <StatCard label="Cancelled" value={selectedCampaign.progress?.cancelled || 0} tone="warning" />
              <StatCard label="Opened" value={selectedCampaign.progress?.opened || 0} />
              <StatCard label="Replied" value={selectedCampaign.progress?.replied || 0} />
            </div>

            <ProgressBar value={selectedCampaign.progress?.progressPercent || 0} />

            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Error</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCampaign.recipients.map((recipient) => (
                    <tr key={recipient._id}>
                      <td>{recipient.name}</td>
                      <td>{recipient.email}</td>
                      <td>{recipient.company}</td>
                      <td>{recipient.status}</td>
                      <td>{recipient.error || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </SectionCard>
      ) : null}
    </div>
  );
}

