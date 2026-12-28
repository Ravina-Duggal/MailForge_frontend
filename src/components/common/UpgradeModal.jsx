import { Zap, X } from "lucide-react";

export function UpgradeModal({ message, feature, onClose, onUpgrade }) {
  const featureLabels = {
    aiGenerations: "AI Email Generation",
    warmupAccounts: "Inbox Warmup",
    sequenceSteps: "Follow-up Sequences",
    abTesting: "A/B Testing",
    inboxRotation: "Inbox Rotation",
    smartSendTime: "Smart Send-Time",
    customDomains: "Custom Domain (DKIM)",
    teamMembers: "Team Collaboration",
    exportCsv: "CSV Export",
    emailsPerMonth: "Email Sending Limit",
    prioritySupport: "Priority Support",
    apiAccess: "API Access"
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "400px" }}>
        <button className="modal-close" onClick={onClose} type="button">×</button>
        
        <div style={{ width: "56px", height: "56px", background: "rgba(185,107,49,0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Zap size={24} color="#b96b31" />
        </div>

        <h3 style={{ marginBottom: "8px", fontSize: "1.2rem" }}>Upgrade Required</h3>
        
        <p style={{ color: "#64748b", marginBottom: "8px", lineHeight: 1.5, fontSize: "0.9rem" }}>
          {message || `The ${featureLabels[feature] || feature} feature requires a paid plan.`}
        </p>

        {feature && (
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px", marginBottom: "20px" }}>
            <span style={{ fontSize: "0.82rem", color: "#475569" }}>
              <strong>{featureLabels[feature] || feature}</strong> is available on paid plans.
            </span>
          </div>
        )}

        <div className="button-group" style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
          <button type="button" className="button button--ghost" onClick={onClose}>
            Maybe later
          </button>
          <button type="button" className="button button--solid" onClick={onUpgrade}>
            View Plans
          </button>
        </div>
      </div>
    </div>
  );
}
