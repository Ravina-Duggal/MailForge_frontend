import { useState } from "react";
import {
  Mail, CheckCircle, Clock, AlertCircle, Trash2,
  RefreshCw, Plus, X, Send
} from "lucide-react";

function StatusBadge({ status }) {
  const map = {
    verified: { label: "Verified", cls: "badge badge--verified" },
    pending: { label: "Pending", cls: "badge badge--pending" },
    failed: { label: "Failed", cls: "badge badge--failed" }
  };
  const { label, cls } = map[status] || map.pending;
  return <span className={cls}>{label}</span>;
}

function StatusIcon({ status }) {
  if (status === "verified") return <CheckCircle size={16} className="icon--verified" />;
  if (status === "failed") return <AlertCircle size={16} className="icon--failed" />;
  return <Clock size={16} className="icon--pending" />;
}

export function SenderVerificationPanel({
  senderEmails = [],
  onAdd,
  onResend,
  onDelete,
  onConnectGoogle,
  token
}) {
  const [form, setForm] = useState({ email: "", fromName: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [resendingId, setResendingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg(""); setErr("");
    setBusy(true);
    try {
      await onAdd({ email: form.email.trim(), fromName: form.fromName.trim() });
      setMsg(`✓ Verification email sent to ${form.email}. Please check your inbox.`);
      setForm({ email: "", fromName: "" });
      setShowForm(false);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleResend(id, email) {
    setResendingId(id);
    setMsg(""); setErr("");
    try {
      await onResend(id);
      setMsg(`✓ Verification email resent to ${email}.`);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setResendingId(null);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await onDelete(id);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="verification-panel">
      <div className="verification-panel__header">
        <div>
          <h3 className="verification-panel__title">
            <Mail size={18} />
            Verified Sender Addresses
          </h3>
          <p className="verification-panel__subtitle">
            Verify email addresses to send as. Recipients will see your email in the "From" field.
          </p>
        </div>
        <button
          className="button button--solid button--sm"
          onClick={() => { setShowForm(v => !v); setMsg(""); setErr(""); }}
          type="button"
        >
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? "Cancel" : "Add Email"}
        </button>
      </div>

      {/* Informational callout */}
      <div className="verification-callout">
        <div className="verification-callout__icon">ℹ</div>
        <div>
          <strong>How it works:</strong> Enter the email address you want to send from (e.g. <code>support@yourdomain.com</code>). We'll send a one-click verification link to that address. Once verified, you can use it as your "From" address in campaigns.
        </div>
      </div>

      {showForm && (
        <form className="verification-form stack" onSubmit={handleSubmit}>
          <div className="grid grid--two">
            <label className="field">
              <span>Sender email address</span>
              <input
                type="email"
                placeholder="support@yourdomain.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                autoFocus
              />
            </label>
            <label className="field">
              <span>From name (optional)</span>
              <input
                type="text"
                placeholder="Your Company Name"
                value={form.fromName}
                onChange={e => setForm(f => ({ ...f, fromName: e.target.value }))}
              />
            </label>
          </div>
          {err && <p className="message message--error">{err}</p>}
          <div className="button-group">
            <button type="submit" className="button button--solid" disabled={busy}>
              {busy ? (
                <><RefreshCw size={14} className="spin" /> Sending verification…</>
              ) : (
                <><Send size={14} /> Send Verification Email</>
              )}
            </button>
          </div>
        </form>
      )}

      {msg && <p className="message message--success">{msg}</p>}

      {senderEmails.length === 0 ? (
        <div className="empty-state">
          <Mail size={32} className="empty-state__icon" />
          <p>No sender emails added yet.</p>
          <p className="empty-state__hint">Add an email address above to get started.</p>
        </div>
      ) : (
        <ul className="sender-email-list">
          {senderEmails.map(item => (
            <li key={item.id} className="sender-email-item">
              <div className="sender-email-item__left">
                <StatusIcon status={item.status} />
                <div>
                  <div className="sender-email-item__email">
                    {item.fromName ? `${item.fromName} <${item.email}>` : item.email}
                  </div>
                  {item.domain && (
                    <div className="sender-email-item__domain">Domain: {item.domain}</div>
                  )}
                  {item.verifiedAt && (
                    <div className="sender-email-item__meta">
                      Verified {new Date(item.verifiedAt).toLocaleDateString()}
                    </div>
                  )}
                  {item.status === "verified" && (
                    <div className="sender-email-item__meta" style={{ color: item.smtpConfigured ? "#16a34a" : "#d97706" }}>
                      {item.smtpConfigured ? "✓ SMTP connected" : "⚠ SMTP not configured"}
                    </div>
                  )}
                </div>
              </div>
              <div className="sender-email-item__right">
                <StatusBadge status={item.status} />
                {item.status === "verified" && !item.smtpConfigured && (
                  <button
                    className="button button--solid button--sm"
                    onClick={() => onConnectGoogle(item.id)}
                    type="button"
                  >
                    Connect to Google
                  </button>
                )}
                {item.status === "verified" && item.smtpConfigured && (
                  <span className="badge badge--verified" style={{ fontSize: "0.72rem" }}>Connected</span>
                )}
                {item.status === "pending" && (
                  <button
                    className="button button--ghost button--sm"
                    title="Resend verification email"
                    disabled={resendingId === item.id}
                    onClick={() => handleResend(item.id, item.email)}
                    type="button"
                  >
                    <RefreshCw size={13} className={resendingId === item.id ? "spin" : ""} />
                    Resend
                  </button>
                )}
                <button
                  className="button button--ghost button--icon button--danger"
                  onClick={() => handleDelete(item.id)}
                  title="Remove sender email"
                  type="button"
                  disabled={deletingId === item.id}
                >
                  {deletingId === item.id ? <RefreshCw size={14} className="spin" /> : <Trash2 size={14} />}
                </button>
              </div>
            </li>
          ))}
        </ul>

      )}
    </div>
  );
}
