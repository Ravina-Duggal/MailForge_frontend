import { useState } from "react";
import {
  Globe, CheckCircle, Clock, AlertCircle,
  Trash2, RefreshCw, Plus, Copy, Check, X,
  ShieldCheck, ChevronDown, ChevronRight
} from "lucide-react";

function DnsStatusIcon({ status }) {
  if (status === "pass") return <CheckCircle size={14} className="icon--verified" />;
  if (status === "fail") return <AlertCircle size={14} className="icon--failed" />;
  return <Clock size={14} className="icon--pending" />;
}

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  return (
    <button
      type="button"
      className="button button--ghost button--icon button--sm copy-btn"
      onClick={handleCopy}
      title="Copy to clipboard"
    >
      {copied ? <Check size={13} className="icon--verified" /> : <Copy size={13} />}
    </button>
  );
}

function DnsRecord({ type, host, value, label }) {
  return (
    <div className="dns-record">
      <div className="dns-record__header">
        <span className="dns-record__type">{type}</span>
        <span className="dns-record__label">{label}</span>
      </div>
      <div className="dns-record__row">
        <div className="dns-record__field">
          <span className="dns-record__field-label">Host / Name</span>
          <div className="dns-record__value-row">
            <code className="dns-record__code">{host}</code>
            <CopyButton value={host} />
          </div>
        </div>
        <div className="dns-record__field">
          <span className="dns-record__field-label">Value / Points to</span>
          <div className="dns-record__value-row">
            <code className="dns-record__code dns-record__code--long">{value}</code>
            <CopyButton value={value} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DomainCard({ domain, onCheck, onDelete }) {
  const [expanded, setExpanded] = useState(domain.status === "dns_pending");
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleCheck() {
    setChecking(true);
    setCheckResult(null);
    try {
      const result = await onCheck(domain.id);
      setCheckResult(result);
    } catch (ex) {
      setCheckResult({ error: ex.message });
    } finally {
      setChecking(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await onDelete(domain.id);
    } finally {
      setDeleting(false);
    }
  }

  const statusConfig = {
    verified: { label: "Verified", cls: "domain-badge domain-badge--verified", icon: <CheckCircle size={13} /> },
    dns_pending: { label: "DNS Pending", cls: "domain-badge domain-badge--pending", icon: <Clock size={13} /> },
    pending: { label: "Pending", cls: "domain-badge domain-badge--pending", icon: <Clock size={13} /> },
    failed: { label: "Failed", cls: "domain-badge domain-badge--failed", icon: <AlertCircle size={13} /> }
  };
  const badge = statusConfig[domain.status] || statusConfig.pending;

  return (
    <div className={`domain-card ${domain.status === "verified" ? "domain-card--verified" : ""}`}>
      <div className="domain-card__header">
        <div className="domain-card__info">
          <Globe size={16} className={domain.status === "verified" ? "icon--verified" : "icon--pending"} />
          <div>
            <div className="domain-card__name">{domain.domain}</div>
            {domain.verifiedAt && (
              <div className="domain-card__meta">
                Verified {new Date(domain.verifiedAt).toLocaleDateString()}
              </div>
            )}
          </div>
          <span className={badge.cls}>
            {badge.icon} {badge.label}
          </span>
        </div>
        <div className="domain-card__actions">
          {domain.status !== "verified" && (
            <button
              type="button"
              className="button button--ghost button--sm"
              onClick={handleCheck}
              disabled={checking}
            >
              <RefreshCw size={13} className={checking ? "spin" : ""} />
              {checking ? "Checking…" : "Check DNS"}
            </button>
          )}
          <button
            type="button"
            className="button button--ghost button--sm"
            onClick={() => setExpanded(v => !v)}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            {expanded ? "Hide" : "DNS Records"}
          </button>
          <button
            type="button"
            className="button button--ghost button--icon button--danger"
            onClick={handleDelete}
            title="Remove domain"
            disabled={deleting}
          >
            {deleting ? <RefreshCw size={14} className="spin" /> : <Trash2 size={14} />}
          </button>
        </div>
      </div>

      {/* DNS check result */}
      {checkResult && !checkResult.error && (
        <div className={`dns-result ${checkResult.allPassed ? "dns-result--pass" : "dns-result--pending"}`}>
          <div className="dns-result__checks">
            {[
              { key: "spf", label: "SPF Record" },
              { key: "dkim", label: "DKIM Record" },
              { key: "ownership", label: "Domain Ownership" }
            ].map(({ key, label }) => {
              const check = checkResult.checks?.[key];
              return (
                <div key={key} className="dns-result__check">
                  <DnsStatusIcon status={check?.status || "pending"} />
                  <span>{label}</span>
                  {check?.message && <span className="dns-result__msg">{check.message}</span>}
                </div>
              );
            })}
          </div>
          <p className="dns-result__summary">{checkResult.message}</p>
        </div>
      )}
      {checkResult?.error && (
        <p className="message message--error">{checkResult.error}</p>
      )}

      {/* DNS Records instructions */}
      {expanded && domain.dnsInstructions && (
        <div className="dns-instructions">
          <div className="dns-instructions__steps">
            <div className="dns-step">
              <div className="dns-step__number">1</div>
              <div className="dns-step__content">
                <strong>Add Domain Ownership Verification TXT Record</strong>
                <p>Log in to your DNS provider and add this TXT record to verify you own the domain.</p>
                <DnsRecord
                  type="TXT"
                  label="Domain Verification"
                  host={domain.domain}
                  value={domain.dnsInstructions.domainVerification.value}
                />
              </div>
            </div>

            <div className="dns-step">
              <div className="dns-step__number">2</div>
              <div className="dns-step__content">
                <strong>Add DKIM Record</strong>
                <p>This record is used to cryptographically sign your emails, improving deliverability and preventing spoofing.</p>
                <DnsRecord
                  type="TXT"
                  label="DKIM Signature"
                  host={domain.dnsInstructions.dkim.host}
                  value={domain.dnsInstructions.dkim.value}
                />
              </div>
            </div>

            <div className="dns-step">
              <div className="dns-step__number">3</div>
              <div className="dns-step__content">
                <strong>Update SPF Record</strong>
                <p>Add or update your SPF record. If you already have one, merge the includes rather than creating a duplicate.</p>
                <DnsRecord
                  type="TXT"
                  label="SPF Policy"
                  host={domain.domain}
                  value={domain.dnsInstructions.spf.value}
                />
              </div>
            </div>
          </div>

          {/* DNS check status */}
          {domain.dnsChecks && (
            <div className="dns-checks-status">
              <h5>Current DNS Status</h5>
              {[
                { key: "spf", label: "SPF" },
                { key: "dkim", label: "DKIM" },
                { key: "domainVerification", label: "Ownership" }
              ].map(({ key, label }) => {
                const check = domain.dnsChecks[key];
                if (!check) return null;
                return (
                  <div key={key} className="dns-check-row">
                    <DnsStatusIcon status={check.status} />
                    <span>{label}</span>
                    {check.checkedAt && (
                      <span className="dns-check-time">
                        Checked {new Date(check.checkedAt).toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="dns-instructions__footer">
            <ShieldCheck size={14} className="icon--pending" />
            <span>DNS changes can take <strong>up to 48 hours</strong> to propagate globally. Click "Check DNS" above after making the changes.</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function DomainVerificationPanel({
  domains = [],
  onAdd,
  onCheck,
  onDelete
}) {
  const [form, setForm] = useState({ domain: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg(""); setErr("");
    setBusy(true);
    try {
      const result = await onAdd({ domain: form.domain.trim() });
      setMsg(`✓ Domain "${form.domain}" added. Configure the DNS records below to verify it.`);
      setForm({ domain: "" });
      setShowForm(false);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="verification-panel">
      <div className="verification-panel__header">
        <div>
          <h3 className="verification-panel__title">
            <Globe size={18} />
            Domain Verification & DKIM Setup
          </h3>
          <p className="verification-panel__subtitle">
            Verify your sending domain and configure DKIM/SPF records to maximize deliverability and avoid spam filters.
          </p>
        </div>
        <button
          className="button button--solid button--sm"
          onClick={() => { setShowForm(v => !v); setMsg(""); setErr(""); }}
          type="button"
        >
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? "Cancel" : "Add Domain"}
        </button>
      </div>

      <div className="verification-callout">
        <div className="verification-callout__icon">ℹ</div>
        <div>
          <strong>Why verify your domain?</strong> Domain verification (like SendGrid, Mailgun, Amazon SES) lets you send emails from your own domain with proper DKIM signatures. This dramatically reduces spam scores and improves deliverability.
          <br /><strong>What you'll need:</strong> Access to your domain's DNS settings (via your registrar or Cloudflare, Route53, etc.)
        </div>
      </div>

      {showForm && (
        <form className="verification-form stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Your sending domain</span>
            <input
              type="text"
              placeholder="yourdomain.com"
              value={form.domain}
              onChange={e => setForm(f => ({ ...f, domain: e.target.value }))}
              required
              autoFocus
            />
            <span className="field__hint">Enter just the domain (e.g. <code>company.com</code> or <code>mail.company.com</code>)</span>
          </label>
          {err && <p className="message message--error">{err}</p>}
          <div className="button-group">
            <button type="submit" className="button button--solid" disabled={busy}>
              {busy ? (
                <><RefreshCw size={14} className="spin" /> Generating DNS records…</>
              ) : (
                <><Plus size={14} /> Add Domain & Generate Records</>
              )}
            </button>
          </div>
        </form>
      )}

      {msg && <p className="message message--success">{msg}</p>}

      {domains.length === 0 ? (
        <div className="empty-state">
          <Globe size={32} className="empty-state__icon" />
          <p>No domains added yet.</p>
          <p className="empty-state__hint">Add your domain to generate DKIM keys and SPF instructions.</p>
        </div>
      ) : (
        <div className="domain-list">
          {domains.map(domain => (
            <DomainCard
              key={domain.id}
              domain={domain}
              onCheck={onCheck}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
