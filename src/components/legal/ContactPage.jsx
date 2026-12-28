import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import logoLight from "../../../assets/logo-light.png";
import logoDark from "../../../assets/logo-dark.png";
import { api } from "../../lib/api.js";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.submitPublicContact(form);
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setError(err.message || "Failed to submit message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Navbar */}
      <nav className="landing__nav" style={{ position: "static" }}>
        <div className="landing__nav-inner">
          <Link to="/" className="landing__logo" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
            <img src={logoLight} alt="MailForge Logo" style={{ height: "55px", width: "auto" }} />
          </Link>
          <Link to="/" className="button button--ghost" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" }}>
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ flex: 1, maxWidth: "1000px", margin: "0 auto", padding: "60px 24px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: "50px" }}>
          <span className="landing__badge">Get In Touch</span>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginTop: "12px", marginBottom: "8px", color: "var(--color-text)" }}>Contact Our Team</h1>
          <p style={{ color: "var(--color-text-muted)" }}>Have questions about plans, warmup limits, or domain protection? We're here to help.</p>
        </div>

        <div className="page-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "40px", alignItems: "start" }}>
          {/* Left Column: Contact Cards */}
          <div style={{ display: "grid", gap: "20px" }}>
            <div className="glass-card" style={{ padding: "24px", display: "flex", gap: "16px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "16px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(185, 107, 49, 0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-primary)", flexShrink: 0 }}>
                <Mail size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: "700", margin: "0 0 4px", color: "var(--color-text)" }}>Email Support</h3>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)" }}>Get answers within 24 hours.</p>
                <a href="mailto:support@mailforge.io" style={{ display: "inline-block", marginTop: "8px", color: "var(--color-primary)", fontWeight: "600", textDecoration: "none", fontSize: "0.95rem", marginRight: "16px" }}>
                  support@mailforge.io
                </a>
                <a href="mailto:chandan.kushwaha.me@gmail.com" style={{ display: "inline-block", marginTop: "8px", color: "var(--color-primary)", fontWeight: "600", textDecoration: "none", fontSize: "0.95rem" }}>
                  chandan.kushwaha.me@gmail.com
                </a>
              </div>
            </div>

            <div className="glass-card" style={{ padding: "24px", display: "flex", gap: "16px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "16px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(185, 107, 49, 0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-primary)", flexShrink: 0 }}>
                <Phone size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: "700", margin: "0 0 4px", color: "var(--color-text)" }}>Sales Hotline</h3>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)" }}>Chandan Kushwaha • Available 24/7.</p>
                <a href="tel:+917986341501" style={{ display: "block", marginTop: "8px", color: "var(--color-primary)", fontWeight: "600", textDecoration: "none", fontSize: "0.95rem" }}>
                  +91 79863 41501
                </a>
              </div>
            </div>

            <div className="glass-card" style={{ padding: "24px", display: "flex", gap: "16px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "16px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "rgba(185, 107, 49, 0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-primary)", flexShrink: 0 }}>
                <MapPin size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: "700", margin: "0 0 4px", color: "var(--color-text)" }}>Headquarters Address</h3>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: "1.4" }}>
                  Kot Ram Dass,<br />
                  Jalandhar, Punjab,<br />
                  India
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="glass-card" style={{ padding: "32px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "20px", boxShadow: "0 8px 32px var(--color-border)" }}>
            {submitted ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ color: "var(--color-success)", display: "inline-flex", marginBottom: "16px" }}>
                  <CheckCircle size={56} />
                </div>
                <h2 style={{ fontSize: "1.5rem", fontWeight: "800", marginBottom: "8px", color: "var(--color-text)" }}>Message Sent!</h2>
                <p style={{ color: "var(--color-text-muted)", margin: "0 0 24px", fontSize: "0.95rem" }}>
                  Thank you for reaching out. A deliverability specialist will get back to you shortly.
                </p>
                <button type="button" className="button button--solid" onClick={() => setSubmitted(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="auth-form" style={{ display: "grid", gap: "20px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <label className="field">
                    <span style={{ fontSize: "0.9rem", fontWeight: "600", color: "var(--color-text)" }}>Your Name</span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="John Doe"
                      required
                      style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "8px", padding: "10px 14px", color: "var(--color-text)" }}
                    />
                  </label>
                  <label className="field">
                    <span style={{ fontSize: "0.9rem", fontWeight: "600", color: "var(--color-text)" }}>Your Email</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      required
                      style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "8px", padding: "10px 14px", color: "var(--color-text)" }}
                    />
                  </label>
                </div>

                <label className="field">
                  <span style={{ fontSize: "0.9rem", fontWeight: "600", color: "var(--color-text)" }}>Subject</span>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Questions regarding bulk sending limits"
                    required
                    style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "8px", padding: "10px 14px", color: "var(--color-text)" }}
                  />
                </label>

                <label className="field">
                  <span style={{ fontSize: "0.9rem", fontWeight: "600", color: "var(--color-text)" }}>Message</span>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe your issue or query in detail..."
                    required
                    rows={5}
                    style={{ background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "8px", padding: "10px 14px", color: "var(--color-text)", resize: "vertical" }}
                  />
                </label>

                {error ? <p className="message message--error" style={{ margin: "0 0 12px" }}>{error}</p> : null}
                <button type="submit" className="button button--solid" disabled={loading} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <Send size={16} /> {loading ? "Sending..." : "Submit Inquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="landing__footer" style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)" }}>
        <div className="landing__footer-bottom" style={{ padding: "30px 24px", display: "flex", flexDirection: "column", gap: "10px", alignItems: "center" }}>
          <img src={logoDark} alt="MailForge Logo" style={{ height: "55px", width: "auto", objectFit: "contain" }} />
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>© 2026 MailForge. All rights reserved.</p>
          <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px", textAlign: "center" }}>
            <span><strong>Representative:</strong> <a href="https://chandan-me.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: "600" }}>Chandan</a></span>
            <span>•</span>
            <span><strong>Email:</strong> chandan.kushwaha.me@gmail.com</span>
            <span>•</span>
            <span><strong>Phone:</strong> +91 7986341501</span>
            <span>•</span>
            <span><strong>Address:</strong> Kot Ram Dass, Jalandhar, Punjab, India</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
