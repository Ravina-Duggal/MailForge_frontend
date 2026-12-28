import { useState } from "react";
import { Sparkles, X, Zap } from "lucide-react";
import { api } from "../../lib/api.js";

export function AISubjectGenerator({ token, onSelect, onUpgrade }) {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("professional");
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [upgradeNeeded, setUpgradeNeeded] = useState(false);

  async function handleGenerate() {
    if (!product && !audience) return;
    setLoading(true);
    setUpgradeNeeded(false);
    try {
      const data = await api.generateSubjects({ product, audience, tone, count: 5 }, token);
      setSubjects(data.subjects || []);
    } catch (err) {
      setSubjects([]);
      if (err.status === 402 || err.upgradeRequired) {
        setUpgradeNeeded(true);
      } else {
        alert(err.message?.includes("AI") || err.message?.includes("api") 
          ? "AI service not configured. Ask admin to add AI_API_KEY in backend settings." 
          : err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSelect(subject) {
    onSelect(subject);
    setOpen(false);
  }

  if (!open) {
    return (
      <button type="button" className="button button--ghost button--small" onClick={() => setOpen(true)} style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
        <Sparkles size={14} /> AI Generate
      </button>
    );
  }

  return (
    <div className="ai-modal-overlay">
      <div className="ai-modal">
        <div className="ai-modal__header">
          <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}><Sparkles size={18} /> AI Subject Generator</h3>
          <button type="button" onClick={() => setOpen(false)} className="button button--ghost button--small"><X size={16} /></button>
        </div>

        <div className="ai-modal__body">
          <label className="field">
            <span>Product / Service</span>
            <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. CRM software, Web development services" />
          </label>
          <label className="field">
            <span>Target Audience</span>
            <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. SaaS founders, Marketing managers" />
          </label>
          <label className="field">
            <span>Tone</span>
            <select value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="friendly">Friendly</option>
              <option value="urgent">Urgent</option>
              <option value="curious">Curiosity-driven</option>
            </select>
          </label>

          <button type="button" className="button button--solid" onClick={handleGenerate} disabled={loading || (!product && !audience)} style={{ width: "100%" }}>
            {loading ? "Generating..." : "Generate Subject Lines"}
          </button>

          {upgradeNeeded && (
            <div style={{ marginTop: "16px", padding: "20px", borderRadius: "12px", background: "linear-gradient(135deg, #fdf8f4 0%, #fef7ed 100%)", border: "1px solid rgba(185,107,49,0.15)", textAlign: "center" }}>
              <Zap size={28} color="#b96b31" style={{ marginBottom: "8px" }} />
              <h4 style={{ margin: "0 0 6px", fontSize: "1rem" }}>Upgrade to unlock AI</h4>
              <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "0 0 14px" }}>AI subject generation is available on Basic plan and above.</p>
              <button type="button" className="button button--solid" onClick={() => { setOpen(false); if (onUpgrade) onUpgrade(); }} style={{ width: "100%" }}>
                View Plans
              </button>
            </div>
          )}

          {subjects.length > 0 && (
            <div className="ai-results">
              <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "8px" }}>Click to use:</p>
              {subjects.map((s, i) => (
                <button key={i} type="button" className="ai-result-chip" onClick={() => handleSelect(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
