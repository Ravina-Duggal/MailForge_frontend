import { useState } from "react";
import { Sparkles, X, Zap } from "lucide-react";
import { api } from "../../lib/api.js";

export function AIEmailWriter({ token, onUse, onUpgrade }) {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [valueProposition, setValueProposition] = useState("");
  const [tone, setTone] = useState("professional");
  const [cta, setCta] = useState("book a 15-min call");
  const [wordCount, setWordCount] = useState(100);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [upgradeNeeded, setUpgradeNeeded] = useState(false);

  async function handleGenerate() {
    if (!product && !audience) return;
    setLoading(true);
    setUpgradeNeeded(false);
    try {
      const data = await api.generateEmailBody({ product, audience, valueProposition, tone, cta, wordCount }, token);
      setResult(data.body || "");
    } catch (err) {
      setResult("");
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

  function handleUse() {
    onUse(result);
    setOpen(false);
    setResult("");
  }

  if (!open) {
    return (
      <button type="button" className="button button--ghost button--small" onClick={() => setOpen(true)} style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
        <Sparkles size={14} /> AI Write
      </button>
    );
  }

  return (
    <div className="ai-modal-overlay">
      <div className="ai-modal ai-modal--wide">
        <div className="ai-modal__header">
          <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}><Sparkles size={18} /> AI Email Writer</h3>
          <button type="button" onClick={() => setOpen(false)} className="button button--ghost button--small"><X size={16} /></button>
        </div>

        <div className="ai-modal__body">
          <div className="grid grid--two" style={{ gap: "12px" }}>
            <label className="field">
              <span>Product / Service</span>
              <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="e.g. Email automation tool" />
            </label>
            <label className="field">
              <span>Target Audience</span>
              <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g. B2B SaaS founders" />
            </label>
            <label className="field" style={{ gridColumn: "span 2" }}>
              <span>Value Proposition</span>
              <input value={valueProposition} onChange={(e) => setValueProposition(e.target.value)} placeholder="e.g. 3x reply rates with AI personalization" />
            </label>
            <label className="field">
              <span>Tone</span>
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="friendly">Friendly</option>
                <option value="direct">Direct</option>
              </select>
            </label>
            <label className="field">
              <span>Call to Action</span>
              <input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="e.g. book a quick call" />
            </label>
            <label className="field">
              <span>Word Count: {wordCount}</span>
              <input type="range" min={50} max={300} step={10} value={wordCount} onChange={(e) => setWordCount(+e.target.value)} />
            </label>
          </div>

          <button type="button" className="button button--solid" onClick={handleGenerate} disabled={loading || (!product && !audience)} style={{ width: "100%", marginTop: "12px" }}>
            {loading ? "Writing..." : "Generate Email Body"}
          </button>

          {upgradeNeeded && (
            <div style={{ marginTop: "16px", padding: "20px", borderRadius: "12px", background: "linear-gradient(135deg, #fdf8f4 0%, #fef7ed 100%)", border: "1px solid rgba(185,107,49,0.15)", textAlign: "center" }}>
              <Zap size={28} color="#b96b31" style={{ marginBottom: "8px" }} />
              <h4 style={{ margin: "0 0 6px", fontSize: "1rem" }}>Upgrade to unlock AI</h4>
              <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "0 0 14px" }}>AI email writing is available on Basic plan and above.</p>
              <button type="button" className="button button--solid" onClick={() => { setOpen(false); if (onUpgrade) onUpgrade(); }} style={{ width: "100%" }}>
                View Plans
              </button>
            </div>
          )}

          {result && (
            <div className="ai-results" style={{ marginTop: "16px" }}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "16px", borderRadius: "10px", whiteSpace: "pre-wrap", fontSize: "0.9rem", lineHeight: "1.6", maxHeight: "300px", overflow: "auto", color: "#1e293b" }}>
                {result}
              </div>
              <button type="button" className="button button--solid" onClick={handleUse} style={{ marginTop: "12px", width: "100%" }}>
                Use This Email
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
