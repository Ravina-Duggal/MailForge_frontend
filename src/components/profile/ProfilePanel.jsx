import React, { useState, useEffect, useRef } from "react";
import {
  User, Sparkles, Upload, FileText, Globe, Link2, Phone,
  Briefcase, MapPin, CheckCircle2, AlertCircle, RefreshCw, Plus, X, Eye, Loader2
} from "lucide-react";
import { api } from "../../lib/api.js";

export function ProfilePanel({ user, token, onUserUpdate }) {
  const [profile, setProfile] = useState({
    fullName: user?.name || "",
    phone: "",
    jobTitle: "",
    portfolioUrl: "",
    linkedinUrl: "",
    githubUrl: "",
    location: "",
    bio: "",
    skills: []
  });

  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [lastParsedResume, setLastParsedResume] = useState("");
  const [toast, setToast] = useState({ show: false, text: "", type: "info" });
  const toastTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  function showToast(text, type = "info", duration = 4000) {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ show: true, text, type });
    if (duration > 0) {
      toastTimeoutRef.current = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, duration);
    }
  }

  function hideToast() {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast((prev) => ({ ...prev, show: false }));
  }

  useEffect(() => {
    loadProfile();
  }, [token]);

  async function loadProfile() {
    try {
      setLoading(true);
      const data = await api.getUserProfile(token);
      if (data) {
        setProfile({
          fullName: data.name || user?.name || "",
          phone: data.profile?.phone || "",
          jobTitle: data.profile?.jobTitle || "",
          portfolioUrl: data.profile?.portfolioUrl || "",
          linkedinUrl: data.profile?.linkedinUrl || "",
          githubUrl: data.profile?.githubUrl || "",
          location: data.profile?.location || "",
          bio: data.profile?.bio || "",
          skills: Array.isArray(data.profile?.skills) ? data.profile.skills : []
        });
        setLastParsedResume(data.profile?.parsedResumeName || "");
      }
    } catch (err) {
      console.error("Failed to load profile", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e) {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      showToast("Saving profile details...", "loading", 0);
      
      const res = await api.updateUserProfile(
        {
          name: profile.fullName,
          profile: {
            phone: profile.phone,
            jobTitle: profile.jobTitle,
            portfolioUrl: profile.portfolioUrl,
            linkedinUrl: profile.linkedinUrl,
            githubUrl: profile.githubUrl,
            location: profile.location,
            bio: profile.bio,
            skills: profile.skills
          }
        },
        token
      );

      setMessage({ type: "success", text: "Profile details saved successfully!" });
      showToast("Profile details saved successfully! 🎉", "success", 4000);
      if (onUserUpdate && res.name) {
        onUserUpdate({ ...user, name: res.name, profile: res.profile });
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Failed to save profile." });
      showToast(err.message || "Failed to save profile.", "error", 5000);
    } finally {
      setSaving(false);
    }
  }

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setParsing(true);
      setMessage({ type: "info", text: "🤖 AI is reading your resume and extracting profile data..." });
      showToast("🤖 AI is reading your resume & extracting profile data...", "loading", 0);

      const result = await api.parseResumeForProfile(file, token);

      if (result?.profile) {
        setProfile({
          fullName: result.name || profile.fullName,
          phone: result.profile.phone || profile.phone,
          jobTitle: result.profile.jobTitle || profile.jobTitle,
          portfolioUrl: result.profile.portfolioUrl || profile.portfolioUrl,
          linkedinUrl: result.profile.linkedinUrl || profile.linkedinUrl,
          githubUrl: result.profile.githubUrl || profile.githubUrl,
          location: result.profile.location || profile.location,
          bio: result.profile.bio || profile.bio,
          skills: result.profile.skills || profile.skills
        });
        setLastParsedResume(result.profile.parsedResumeName || file.name);
        setMessage({
          type: "success",
          text: `✨ Successfully extracted data from "${file.name}" and auto-filled your profile!`
        });
        showToast(`✨ Successfully extracted data from "${file.name}"!`, "success", 4500);

        if (onUserUpdate && result.name) {
          onUserUpdate({ ...user, name: result.name, profile: result.profile });
        }
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Could not parse resume with AI." });
      showToast(err.message || "Could not parse resume with AI.", "error", 5000);
    } finally {
      setParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleAddSkill(e) {
    if (e && e.key && e.key !== "Enter") return;
    if (e) e.preventDefault();
    const skillTrimmed = newSkill.trim();
    if (skillTrimmed && !profile.skills.includes(skillTrimmed)) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, skillTrimmed] }));
      setNewSkill("");
    }
  }

  function handleRemoveSkill(skillToRemove) {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove)
    }));
  }

  const quickSkills = ["React.js", "Node.js", "Next.js", "TypeScript", "JavaScript", "MongoDB", "Express.js", "Tailwind CSS", "Python", "Docker", "AWS", "SQL", "Figma"];

  return (
    <div className="stack" style={{ gap: "24px", maxWidth: "1000px", margin: "0 auto", padding: "16px 0 40px" }}>
      {/* Header Banner */}
      <div
        className="section-card"
        style={{
          background: "linear-gradient(135deg, rgba(185, 107, 49, 0.08) 0%, rgba(230, 126, 34, 0.04) 100%)",
          border: "1px solid rgba(185, 107, 49, 0.2)",
          padding: "24px"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: "var(--color-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff"
                }}
              >
                <User size={20} />
              </div>
              <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Sender Profile & Personalization</h2>
            </div>
            <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "0.92rem", maxWidth: "680px" }}>
              Configure your sender information once. Your name, contact details, links, and top skills will automatically populate in all cold outreach templates via dynamic tokens.
            </p>
          </div>

          <button
            type="button"
            className="button button--secondary"
            onClick={loadProfile}
            disabled={loading || parsing}
            style={{ fontSize: "0.85rem" }}
          >
            <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {message.text && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "14px 18px",
            borderRadius: "10px",
            fontSize: "0.9rem",
            background:
              message.type === "success"
                ? "rgba(34, 197, 94, 0.1)"
                : message.type === "error"
                ? "rgba(239, 68, 68, 0.1)"
                : "rgba(59, 130, 246, 0.1)",
            border:
              message.type === "success"
                ? "1px solid rgba(34, 197, 94, 0.3)"
                : message.type === "error"
                ? "1px solid rgba(239, 68, 68, 0.3)"
                : "1px solid rgba(59, 130, 246, 0.3)",
            color:
              message.type === "success"
                ? "#16a34a"
                : message.type === "error"
                ? "#dc2626"
                : "#2563eb"
          }}
        >
          {message.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : message.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <Sparkles size={18} />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* ─── 1. AI Resume Auto-Extractor Dropzone ─── */}
      <div className="section-card" style={{ padding: "24px", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
          <Sparkles size={18} style={{ color: "var(--color-primary)" }} />
          <h3 style={{ margin: 0, fontSize: "1.1rem" }}>AI Resume Auto-Filler</h3>
          <span style={{ fontSize: "0.75rem", background: "rgba(185, 107, 49, 0.12)", color: "var(--color-primary)", padding: "2px 8px", borderRadius: "12px", fontWeight: "600" }}>
            1-Click Magic
          </span>
        </div>

        <p style={{ margin: "0 0 16px 0", color: "var(--color-text-muted)", fontSize: "0.88rem" }}>
          Upload your Resume (PDF or DOCX). Our AI will instantly extract your Name, Phone Number, Portfolio, LinkedIn, GitHub, Job Title, and Top Skills to auto-fill the form below.
        </p>

        <div
          style={{
            border: "2px dashed var(--color-border)",
            borderRadius: "12px",
            padding: "32px 20px",
            textAlign: "center",
            background: parsing ? "rgba(185, 107, 49, 0.05)" : "var(--color-surface-hover, rgba(0,0,0,0.02))",
            cursor: parsing ? "wait" : "pointer",
            transition: "all 0.2s ease"
          }}
          onClick={() => !parsing && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            style={{ display: "none" }}
            onChange={handleResumeUpload}
            disabled={parsing}
          />

          {parsing ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
              <RefreshCw size={32} className="spin" style={{ color: "var(--color-primary)" }} />
              <div style={{ fontWeight: "600", fontSize: "1rem" }}>AI Parsing Resume...</div>
              <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>Extracting contact details, skills, and links</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "rgba(185, 107, 49, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--color-primary)",
                  marginBottom: "4px"
                }}
              >
                <Upload size={24} />
              </div>
              <div style={{ fontWeight: "600", fontSize: "0.98rem" }}>Click or Drag & Drop Resume File here</div>
              <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>Supports PDF, DOCX, TXT (up to 10MB)</div>
            </div>
          )}
        </div>

        {lastParsedResume && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "12px", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
            <FileText size={14} />
            <span>Last parsed file: <strong>{lastParsedResume}</strong></span>
          </div>
        )}
      </div>

      {/* ─── 2. Profile Details Form ─── */}
      <form onSubmit={handleSave} className="section-card" style={{ padding: "24px" }}>
        <h3 style={{ margin: "0 0 18px 0", fontSize: "1.1rem" }}>Sender Profile Details</h3>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "16px" }}>
          {/* Full Name */}
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <User size={14} /> Full Name / Display Name
            </span>
            <input
              type="text"
              className="input"
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              placeholder="e.g. Chandan Kumar"
              required
            />
          </label>

          {/* Job Title */}
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Briefcase size={14} /> Current / Target Job Title
            </span>
            <input
              type="text"
              className="input"
              value={profile.jobTitle}
              onChange={(e) => setProfile({ ...profile, jobTitle: e.target.value })}
              placeholder="e.g. Full-Stack MERN Developer"
            />
          </label>

          {/* Phone */}
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Phone size={14} /> Phone Number
            </span>
            <input
              type="text"
              className="input"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="e.g. +91 79863-41501"
            />
          </label>

          {/* Portfolio URL */}
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Globe size={14} /> Portfolio / Website Link
            </span>
            <input
              type="url"
              className="input"
              value={profile.portfolioUrl}
              onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
              placeholder="e.g. https://chandan-me.vercel.app/"
            />
          </label>

          {/* LinkedIn URL */}
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Link2 size={14} /> LinkedIn Profile URL
            </span>
            <input
              type="url"
              className="input"
              value={profile.linkedinUrl}
              onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
              placeholder="e.g. https://linkedin.com/in/username"
            />
          </label>

          {/* GitHub URL */}
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Link2 size={14} /> GitHub Profile URL
            </span>
            <input
              type="url"
              className="input"
              value={profile.githubUrl}
              onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
              placeholder="e.g. https://github.com/username"
            />
          </label>
        </div>

        {/* Location & Bio */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px", marginBottom: "20px" }}>
          <label className="field">
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <MapPin size={14} /> Location / Preferred Timezone
            </span>
            <input
              type="text"
              className="input"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              placeholder="e.g. India (IST) / Remote"
            />
          </label>

          <label className="field">
            <span>Professional Summary / Bio</span>
            <textarea
              className="input"
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Short bio highlighting your core strengths, experience, and value proposition..."
            />
          </label>
        </div>

        {/* Skills Tag Input */}
        <div style={{ marginBottom: "24px" }}>
          <span style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", marginBottom: "8px" }}>
            Top Skills (Used in {`{{sender_skills}}`})
          </span>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
            {profile.skills.map((skill, idx) => (
              <span
                key={idx}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "rgba(185, 107, 49, 0.12)",
                  color: "var(--color-primary)",
                  padding: "4px 10px",
                  borderRadius: "16px",
                  fontSize: "0.84rem",
                  fontWeight: "500"
                }}
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, display: "flex" }}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>

          <div style={{ display: "flex", gap: "8px", maxWidth: "420px" }}>
            <input
              type="text"
              className="input"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={handleAddSkill}
              placeholder="Add skill (e.g. GraphQL) and press Enter"
              style={{ fontSize: "0.85rem" }}
            />
            <button
              type="button"
              className="button button--secondary"
              onClick={handleAddSkill}
              style={{ fontSize: "0.85rem", padding: "0 14px" }}
            >
              <Plus size={14} /> Add
            </button>
          </div>

          {/* Quick Suggestions */}
          <div style={{ marginTop: "10px", fontSize: "0.78rem", color: "var(--color-text-muted)" }}>
            Quick add:{" "}
            {quickSkills
              .filter((s) => !profile.skills.includes(s))
              .slice(0, 6)
              .map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setProfile((prev) => ({ ...prev, skills: [...prev.skills, s] }))}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--color-primary)",
                    textDecoration: "underline",
                    cursor: "pointer",
                    padding: "0 4px"
                  }}
                >
                  +{s}
                </button>
              ))}
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid var(--color-border)", paddingTop: "16px" }}>
          <button
            type="submit"
            className="button button--solid"
            disabled={saving || loading}
            style={{
              padding: "11px 28px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              minWidth: "190px",
              justifyContent: "center",
              fontSize: "0.95rem",
              fontWeight: "600",
              cursor: (saving || loading) ? "not-allowed" : "pointer",
              opacity: (saving || loading) ? 0.75 : 1,
              transition: "all 0.2s ease"
            }}
          >
            {saving ? (
              <>
                <Loader2 size={18} className="profile-spin-anim" />
                <span>Saving Details...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                <span>Save Profile Details</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ─── 3. Dynamic Token Guide & Live Preview Card ─── */}
      <div className="section-card" style={{ padding: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
          <Eye size={18} style={{ color: "var(--color-primary)" }} />
          <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Dynamic Template Personalization Tokens</h3>
        </div>

        <p style={{ margin: "0 0 16px 0", color: "var(--color-text-muted)", fontSize: "0.88rem" }}>
          Use these tokens anywhere in your campaign templates or subjects. They will automatically be replaced with your profile info above:
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "12px", marginBottom: "20px" }}>
          <div style={{ background: "var(--color-surface)", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--color-border)" }}>
            <code style={{ color: "var(--color-primary)", fontWeight: "bold" }}>{`{{sender_name}}`}</code>
            <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Resolves to: <strong>{profile.fullName || "[Your Name]"}</strong>
            </div>
          </div>

          <div style={{ background: "var(--color-surface)", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--color-border)" }}>
            <code style={{ color: "var(--color-primary)", fontWeight: "bold" }}>{`{{sender_phone}}`}</code>
            <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Resolves to: <strong>{profile.phone || "[Your Phone]"}</strong>
            </div>
          </div>

          <div style={{ background: "var(--color-surface)", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--color-border)" }}>
            <code style={{ color: "var(--color-primary)", fontWeight: "bold" }}>{`{{sender_portfolio}}`}</code>
            <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Resolves to: <strong>{profile.portfolioUrl || "[Your Portfolio Link]"}</strong>
            </div>
          </div>

          <div style={{ background: "var(--color-surface)", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--color-border)" }}>
            <code style={{ color: "var(--color-primary)", fontWeight: "bold" }}>{`{{sender_title}}`}</code>
            <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Resolves to: <strong>{profile.jobTitle || "[Your Job Title]"}</strong>
            </div>
          </div>

          <div style={{ background: "var(--color-surface)", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--color-border)" }}>
            <code style={{ color: "var(--color-primary)", fontWeight: "bold" }}>{`{{sender_linkedin}}`}</code>
            <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Resolves to: <strong>{profile.linkedinUrl || "[Your LinkedIn]"}</strong>
            </div>
          </div>

          <div style={{ background: "var(--color-surface)", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--color-border)" }}>
            <code style={{ color: "var(--color-primary)", fontWeight: "bold" }}>{`{{sender_skills}}`}</code>
            <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>
              Resolves to: <strong>{profile.skills.join(", ") || "[Your Skills]"}</strong>
            </div>
          </div>
        </div>

        {/* Live Signature Sample */}
        <div
          style={{
            background: "var(--color-surface-hover, rgba(0,0,0,0.02))",
            border: "1px solid var(--color-border)",
            borderRadius: "10px",
            padding: "16px"
          }}
        >
          <span style={{ fontSize: "0.78rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-text-muted)", display: "block", marginBottom: "8px" }}>
            Live Rendered Signature Sample:
          </span>
          <div style={{ fontSize: "0.9rem", lineHeight: "1.6", color: "var(--color-text)" }}>
            Best regards,<br />
            <strong>{profile.fullName || "[Your Name]"}</strong>{profile.jobTitle ? ` — ${profile.jobTitle}` : ""}<br />
            {profile.portfolioUrl && <span style={{ color: "var(--color-primary)" }}>{profile.portfolioUrl} </span>}
            {profile.phone && <span>| {profile.phone}</span>}
          </div>
        </div>
      </div>

      {/* ─── 4. Floating Toast Notification Component ─── */}
      {toast.show && (
        <div
          className="profile-toast"
          style={{
            position: "fixed",
            bottom: "28px",
            right: "28px",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "14px 20px",
            borderRadius: "12px",
            background: toast.type === "error" ? "var(--color-error, #ef4444)" : (toast.type === "success" ? "var(--color-primary, #b96b31)" : "#1e293b"),
            color: "#ffffff",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25), 0 2px 8px rgba(0, 0, 0, 0.15)",
            fontSize: "0.92rem",
            fontWeight: "500",
            maxWidth: "420px",
            animation: "profileToastSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          {toast.type === "loading" && <Loader2 size={20} className="profile-spin-anim" style={{ flexShrink: 0 }} />}
          {toast.type === "success" && <CheckCircle2 size={20} style={{ flexShrink: 0, color: "#ffffff" }} />}
          {toast.type === "error" && <AlertCircle size={20} style={{ flexShrink: 0, color: "#ffffff" }} />}
          {toast.type === "info" && <Sparkles size={20} style={{ flexShrink: 0, color: "#ffffff" }} />}
          <div style={{ flex: 1, lineHeight: "1.4" }}>{toast.text}</div>
          <button
            type="button"
            onClick={hideToast}
            style={{
              background: "transparent",
              border: "none",
              color: "rgba(255, 255, 255, 0.8)",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "4px"
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Embedded CSS for animations */}
      <style>{`
        @keyframes profile-spin-anim {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .profile-spin-anim {
          animation: profile-spin-anim 0.8s linear infinite !important;
        }
        @keyframes profileToastSlide {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
