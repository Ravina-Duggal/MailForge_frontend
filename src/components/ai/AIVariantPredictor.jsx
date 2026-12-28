import { useState } from "react";
import { Sparkles, X, Zap, Check, TrendingUp } from "lucide-react";
import { api } from "../../lib/api.js";

export function AIVariantPredictor({ token, subject, body, onSelectVariant, onUpgrade }) {
  const [open, setOpen] = useState(false);
  const [audience, setAudience] = useState("");
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [upgradeNeeded, setUpgradeNeeded] = useState(false);

  async function handlePredict() {
    if (!subject || !body) {
      alert("Please write a subject and body draft first!");
      return;
    }
    setLoading(true);
    setUpgradeNeeded(false);
    try {
      const data = await api.predictVariants({ subject, body, audience }, token);
      setVariants(data.variants || []);
    } catch (err) {
      setVariants([]);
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

  function handleUse(v) {
    onSelectVariant(v.subject, v.body);
    setOpen(false);
    setVariants([]);
  }

  // Get color configurations mapping to the exact neon styling
  function getScoreMetrics(score) {
    if (score >= 85) return { 
      glowColor: "#06b6d4", 
      level: "HIGH", 
      bg: "rgba(6,182,212,0.03)", 
      text: "#22d3ee",
      btnBg: "#06b6d4"
    };
    if (score >= 60) return { 
      glowColor: "#c084fc", 
      level: "MEDIUM", 
      bg: "rgba(192,132,252,0.03)", 
      text: "#e879f9",
      btnBg: "#c084fc"
    };
    return { 
      glowColor: "#f97316", 
      level: "LOW", 
      bg: "rgba(249,115,22,0.03)", 
      text: "#fb923c",
      btnBg: "#f97316"
    };
  }

  if (!open) {
    return (
      <button
        type="button"
        className="button button--ghost button--small"
        onClick={() => setOpen(true)}
        style={{ display: "inline-flex", alignItems: "center", gap: "4px", marginLeft: "8px", border: "1px dashed var(--color-primary)" }}
      >
        <TrendingUp size={14} /> AI Variant Predictor
      </button>
    );
  }

  return (
    <div className="ai-modal-overlay">
      <div className="ai-modal ai-modal--wide">
        <div className="ai-modal__header">
          <h3><Sparkles size={18} className="sparkle-icon" /> AI Email Writer & Variant Performance Predictor</h3>
          <button type="button" onClick={() => setOpen(false)} className="close-btn"><X size={18} /></button>
        </div>

        <div className="ai-modal__body">
          <p className="ai-modal-desc">
            Generate 3 variations of your email and predict reply probabilities using AI Digital Twins of your audience.
          </p>

          <div className="field" style={{ marginBottom: "16px" }}>
            <span style={{ color: "#94a3b8" }}>Target Audience Context (Optional)</span>
            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. CTOs of B2B SaaS companies, HR managers, etc."
              style={{ background: "#1e293b", borderColor: "#334155", color: "#f8fafc" }}
            />
          </div>

          <button
            type="button"
            className="button button--solid predict-btn"
            onClick={handlePredict}
            disabled={loading}
            style={{ width: "100%", marginBottom: "20px" }}
          >
            {loading ? "Analyzing & Generating..." : "Predict Performance & Generate Variants"}
          </button>

          {upgradeNeeded && (
            <div className="upgrade-gate-box">
              <Zap size={28} className="upgrade-zap-icon" />
              <h4>Upgrade to unlock AI</h4>
              <p>AI Variant Prediction is available on the Pro plan.</p>
              <button type="button" className="button button--solid" onClick={() => { setOpen(false); if (onUpgrade) onUpgrade(); }}>
                View Plans
              </button>
            </div>
          )}

          {variants.length > 0 && (
            <div className="variants-list-scroller">
              {variants.map((v, i) => {
                const metrics = getScoreMetrics(v.score);
                return (
                  <div
                    key={i}
                    className="variant-neon-card"
                    style={{
                      borderColor: metrics.glowColor,
                      boxShadow: `0 0 15px ${metrics.glowColor}1b, inset 0 0 12px ${metrics.glowColor}0a`,
                      background: metrics.bg
                    }}
                  >
                    {/* Header info */}
                    <div className="variant-card-header">
                      <div className="variant-meta-info">
                        <span className="variant-index" style={{ color: metrics.text }}>
                          {v.variantName || `Variant ${i + 1}`}
                        </span>
                        <h4 className="variant-subj">
                          <strong>Subj:</strong> {v.subject}
                        </h4>
                      </div>
                      
                      {/* Glowing Score Box (matches second image) */}
                      <div 
                        className="score-box-glow"
                        style={{
                          borderColor: metrics.glowColor,
                          boxShadow: `0 0 12px ${metrics.glowColor}33`,
                          color: metrics.text
                        }}
                      >
                        <span className="score-num">{v.score}%</span>
                        <span className="score-level-lbl">{metrics.level}</span>
                      </div>
                    </div>

                    {/* Body container */}
                    <div className="variant-body-text">
                      {v.body}
                    </div>

                    {/* Footer analysis & actions */}
                    <div className="variant-footer-bar">
                      <div className="objection-analysis-text">
                        <strong>Objection Analysis:</strong> <em>{v.objectionAnalysis}</em>
                      </div>
                      
                      <button
                        type="button"
                        className="button use-variant-btn"
                        onClick={() => handleUse(v)}
                        style={{ 
                          background: metrics.btnBg, 
                          borderColor: metrics.btnBg,
                          boxShadow: `0 4px 10px ${metrics.glowColor}33`
                        }}
                      >
                        <Check size={14} /> Use This Variant
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
