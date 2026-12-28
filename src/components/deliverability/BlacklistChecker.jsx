import { useState } from "react";
import { api } from "../../lib/api.js";

export function BlacklistChecker({ token }) {
  const [domain, setDomain] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCheck(e) {
    e.preventDefault();
    if (!domain.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await api.checkBlacklist({ domain: domain.trim() }, token);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleCheck} style={{ display: "flex", gap: "8px", marginBottom: "16px", alignItems: "flex-end" }}>
        <label className="field" style={{ flex: 1, margin: 0 }}>
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter domain (e.g. example.com)"
          />
        </label>
        <button type="submit" className="button button--solid" disabled={loading || !domain.trim()}>
          {loading ? "Checking..." : "Check"}
        </button>
      </form>

      {error && <p className="message message--error">{error}</p>}

      {result && (
        <div>
          <div style={{ marginBottom: "12px", padding: "12px", borderRadius: "8px", background: result.isClean ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)" }}>
            <strong style={{ color: result.isClean ? "var(--color-success, #22c55e)" : "var(--color-danger, #ef4444)" }}>
              {result.summary}
            </strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
              IP: {result.ip} — Checked {result.totalChecked} lists
            </p>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Blacklist</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {result.results.map((r, i) => (
                  <tr key={i}>
                    <td>{r.name}</td>
                    <td>
                      {r.listed === true && <span className="badge badge--danger">LISTED</span>}
                      {r.listed === false && <span className="badge badge--success">Clean</span>}
                      {r.listed === null && <span className="badge badge--default">Error</span>}
                    </td>
                    <td style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{r.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
