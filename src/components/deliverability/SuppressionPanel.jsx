import { useEffect, useState } from "react";
import { ShieldOff, Plus, Upload, Search } from "lucide-react";
import { api } from "../../lib/api.js";
import { SectionCard } from "../common/SectionCard.jsx";

export function SuppressionPanel({ token }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [addEmail, setAddEmail] = useState("");
  const [addReason, setAddReason] = useState("manual");
  const [bulkEmails, setBulkEmails] = useState("");
  const [bulkReason, setBulkReason] = useState("manual");
  const [checkEmail, setCheckEmail] = useState("");
  const [checkResult, setCheckResult] = useState(null);
  const [message, setMessage] = useState("");

  async function loadSuppressions() {
    try {
      setLoading(true);
      const params = { page, limit: 50 };
      if (filter) params.reason = filter;
      const data = await api.listSuppressions(token, params);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadSuppressions(); }, [page, filter, token]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!addEmail.trim()) return;
    try {
      await api.addSuppression({ email: addEmail.trim(), reason: addReason }, token);
      setAddEmail("");
      setShowAdd(false);
      setMessage("Email added to suppression list.");
      loadSuppressions();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleBulk(e) {
    e.preventDefault();
    const emails = bulkEmails.split("\n").map((e) => e.trim()).filter(Boolean);
    if (emails.length === 0) return;
    try {
      const result = await api.bulkAddSuppressions({ emails, reason: bulkReason }, token);
      setBulkEmails("");
      setShowBulk(false);
      setMessage(`Processed ${emails.length} emails. ${result.inserted} new, ${result.existing} already existed.`);
      loadSuppressions();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleRemove(id) {
    if (!window.confirm("Remove this email from suppression list?")) return;
    try {
      await api.removeSuppression(id, token);
      loadSuppressions();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleCheck(e) {
    e.preventDefault();
    if (!checkEmail.trim()) return;
    try {
      const data = await api.checkSuppression(checkEmail.trim(), token);
      setCheckResult(data);
    } catch (err) {
      setMessage(err.message);
    }
  }

  const totalPages = Math.ceil(total / 50);

  return (
    <div>
      {message && <p className="message message--success" style={{ marginBottom: "12px" }}>{message}</p>}

      {/* Quick Check */}
      <form onSubmit={handleCheck} style={{ display: "flex", gap: "10px", width: "100%", marginBottom: "20px", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={18} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
          <input 
            className="field-input" 
            value={checkEmail} 
            onChange={(e) => setCheckEmail(e.target.value)} 
            placeholder="Check if an email is suppressed..." 
            style={{ 
              paddingLeft: "42px", 
              width: "100%", 
              height: "42px", 
              border: "1px solid rgba(19, 34, 56, 0.12)", 
              borderRadius: "8px", 
              background: "var(--color-surface)",
              outline: "none",
              fontSize: "0.9rem",
              transition: "all 0.2s ease"
            }}
          />
        </div>
        <button type="submit" className="button button--solid" style={{ height: "42px", padding: "0 24px" }}>Check</button>
        {checkResult && (
          <span className={`badge badge--${checkResult.suppressed ? "danger" : "success"}`} style={{ padding: "10px 16px", borderRadius: "8px", fontSize: "0.85rem", fontWeight: "600", display: "inline-flex", alignItems: "center" }}>
            {checkResult.suppressed ? `Suppressed (${checkResult.item?.reason})` : "Clean"}
          </span>
        )}
      </form>

      {/* Actions */}
      <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px", width: "100%" }}>
        <button className="button button--ghost" onClick={() => { setShowAdd(!showAdd); setShowBulk(false); }} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Plus size={16} /> Add Email
        </button>
        <button className="button button--ghost" onClick={() => { setShowBulk(!showBulk); setShowAdd(false); }} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Upload size={16} /> Bulk Import
        </button>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", fontWeight: "600" }}>Filter:</span>
          <select 
            value={filter} 
            onChange={(e) => { setFilter(e.target.value); setPage(1); }}
            style={{ 
              height: "42px", 
              padding: "0 12px", 
              border: "1px solid rgba(19, 34, 56, 0.12)", 
              borderRadius: "8px", 
              background: "var(--color-surface)", 
              minWidth: "160px",
              outline: "none",
              fontSize: "0.9rem",
              color: "var(--color-text)"
            }}
          >
            <option value="">All reasons</option>
            <option value="hard_bounce">Hard Bounce</option>
            <option value="complaint">Complaint</option>
            <option value="unsubscribe">Unsubscribe</option>
            <option value="manual">Manual</option>
            <option value="invalid">Invalid</option>
          </select>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <form onSubmit={handleAdd} style={{ display: "flex", gap: "8px", marginBottom: "16px", padding: "16px", background: "var(--color-surface, #faf8f5)", borderRadius: "12px", border: "1px solid var(--color-border)", alignItems: "flex-end" }}>
          <label className="field" style={{ flex: 1, margin: 0 }}>
            <span>Email</span>
            <input value={addEmail} onChange={(e) => setAddEmail(e.target.value)} placeholder="email@example.com" />
          </label>
          <label className="field" style={{ margin: 0 }}>
            <span>Reason</span>
            <select value={addReason} onChange={(e) => setAddReason(e.target.value)}>
              <option value="manual">Manual</option>
              <option value="hard_bounce">Hard Bounce</option>
              <option value="complaint">Complaint</option>
              <option value="invalid">Invalid</option>
            </select>
          </label>
          <button type="submit" className="button button--solid button--small">Add</button>
        </form>
      )}

      {/* Bulk Import */}
      {showBulk && (
        <form onSubmit={handleBulk} style={{ marginBottom: "16px", padding: "16px", background: "var(--color-surface, #faf8f5)", borderRadius: "12px", border: "1px solid var(--color-border)" }}>
          <label className="field">
            <span>Paste emails (one per line)</span>
            <textarea value={bulkEmails} onChange={(e) => setBulkEmails(e.target.value)} placeholder="one@example.com&#10;two@example.com&#10;three@example.com" rows={5} />
          </label>
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", marginTop: "8px" }}>
            <label className="field" style={{ margin: 0 }}>
              <span>Reason</span>
              <select value={bulkReason} onChange={(e) => setBulkReason(e.target.value)}>
                <option value="manual">Manual</option>
                <option value="hard_bounce">Hard Bounce</option>
                <option value="invalid">Invalid</option>
              </select>
            </label>
            <button type="submit" className="button button--solid button--small">Import</button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <p style={{ color: "var(--color-text-muted)" }}>Loading...</p>
      ) : items.length === 0 ? (
        <p style={{ color: "var(--color-text-muted)", padding: "16px 0" }}>No suppressed emails found.</p>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Reason</th>
                  <th>Source</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.email}</td>
                    <td><span className={`badge badge--${item.reason === "hard_bounce" ? "danger" : item.reason === "complaint" ? "danger" : "warning"}`}>{item.reason}</span></td>
                    <td>{item.source}</td>
                    <td style={{ fontSize: "0.8rem" }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td><button className="button button--ghost button--small" onClick={() => handleRemove(item._id)} style={{ color: "var(--color-danger)" }}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", gap: "4px", justifyContent: "center", marginTop: "12px" }}>
              {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => (
                <button key={i} className={`button button--small ${page === i + 1 ? "button--solid" : "button--ghost"}`} onClick={() => setPage(i + 1)}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
