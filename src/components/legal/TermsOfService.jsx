import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, AlertTriangle, ShieldCheck, Globe, Mail, Phone, MapPin, Clock } from "lucide-react";
import logoLight from "../../../assets/logo-light.png";
import logoDark from "../../../assets/logo-dark.png";

export default function TermsOfService() {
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
      <main style={{ flex: 1, maxWidth: "800px", margin: "0 auto", padding: "60px 24px", color: "var(--color-text)" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <span className="landing__badge" style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
            <BookOpen size={12} /> Terms of Use
          </span>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginTop: "12px", marginBottom: "8px" }}>Terms of Service</h1>
          <p style={{ color: "var(--color-text-muted)" }}>Last updated: July 17, 2026</p>
        </div>

        <div className="legal-content" style={{ display: "grid", gap: "28px", lineHeight: "1.7", fontSize: "1.05rem" }}>
          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>1. Acceptance of Terms</h2>
            <p>
              By accessing or using the MailForge cold email outreach software (the "Service"), you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not access or use the Service.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>2. Usage Restrictions & Anti-Spam Policy</h2>
            <div style={{ display: "flex", gap: "12px", background: "rgba(186, 52, 64, 0.05)", border: "1px solid rgba(186, 52, 64, 0.1)", padding: "16px", borderRadius: "8px", margin: "12px 0" }}>
              <AlertTriangle size={24} style={{ color: "var(--color-error)", flexShrink: 0 }} />
              <div>
                <strong style={{ color: "var(--color-text)" }}>Zero Tolerance Spam Policy</strong>
                <p style={{ margin: "4px 0 0", fontSize: "0.95rem" }}>
                  MailForge is designed for high-quality, targeted B2B sales development and relationship building. Sending unsolicited mass bulk emails (spam), purchasing low-quality list scrapers to send marketing messages, or distributing deceptive content will result in immediate termination of your account without a refund.
                </p>
              </div>
            </div>
            <p>You agree NOT to use the Service to:</p>
            <ul style={{ paddingLeft: "20px", display: "grid", gap: "8px", marginTop: "8px" }}>
              <li>Send emails violating CAN-SPAM, GDPR, or other regional commercial email regulations.</li>
              <li>Impersonate any person or entity, or fake email headers to bypass authentication.</li>
              <li>Upload malicious code, phishing scripts, or harmful files to the secure template sharing vault.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>3. Connected Accounts & Security</h2>
            <p>
              You are responsible for keeping your connected SMTP profiles, Google OAuth connections, and Microsoft Outlook credentials secure. MailForge acts as an orchestration client and is not responsible for any domain suspensions, provider bans, or connection failures resulting from your sending volume decisions.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>4. Subscriptions, Payments & Refunds</h2>
            <p>
              Billing is processed securely via Razorpay. Subscriptions are billed in advance on a recurring monthly or annual basis. You can cancel your subscription at any time. Refund requests are subject to review and are generally processed only if the service fails to operate or credentials connection issues cannot be resolved.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>5. Limitation of Liability</h2>
            <p>
              MailForge is provided "as is" without warranty of any kind. Under no circumstances shall MailForge be liable for direct, indirect, incidental, or consequential damages resulting from domain warming metrics, deliverability fluctuations, or lost revenue from paused campaigns.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>6. Amendments</h2>
            <p>
              We reserve the right to modify these Terms of Service at any time. Continuing to use MailForge after changes are posted constitutes your acceptance of the updated terms.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="landing__footer" style={{ borderTop: "1px solid var(--color-border)", marginTop: "80px" }}>
        <div className="landing__footer-inner" style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.8fr 1.2fr", gap: "40px", paddingBottom: "40px", borderBottom: "1px solid #1e293b" }}>
          <div className="landing__footer-brand" style={{ alignItems: "flex-start" }}>
            <img src={logoDark} alt="MailForge Logo" style={{ height: "55px", width: "auto", objectFit: "contain", marginBottom: "8px" }} />
            <p style={{ marginTop: 0, lineHeight: "1.6", color: "var(--color-text-muted)" }}>
              Intelligent multi-sender outreach platform for modern B2B growth teams.
            </p>
          </div>
          
          <div className="landing__footer-col">
            <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-text-muted)", marginBottom: "16px" }}>Product</h4>
            <div style={{ display: "grid", gap: "10px" }}>
              <Link to="/#features" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Features</Link>
              <Link to="/#how-it-works" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>How it works</Link>
              <Link to="/#testimonials" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Testimonials</Link>
              <Link to="/#faq" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>FAQ</Link>
            </div>
          </div>

          <div className="landing__footer-col">
            <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-text-muted)", marginBottom: "16px" }}>Company</h4>
            <div style={{ display: "grid", gap: "10px" }}>
              <Link to="/privacy" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Privacy Policy</Link>
              <Link to="/terms" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Terms of Service</Link>
              <Link to="/contact" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Contact Us</Link>
              <a href="https://chandan-me.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-primary)", textDecoration: "none", fontSize: "0.9rem", fontWeight: "600" }}>Developer Profile</a>
            </div>
          </div>

          <div className="landing__footer-col">
            <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-text-muted)", marginBottom: "16px" }}>Contact & Developer</h4>
            <div style={{ display: "grid", gap: "12px", color: "#cbd5e1", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "var(--color-primary)", display: "flex" }}><Globe size={16} /></span>
                <span>
                  <strong>Developer:</strong>{" "}
                  <a href="https://chandan-me.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: "600" }}>
                    Chandan
                  </a>
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "var(--color-primary)", display: "flex" }}><Mail size={16} /></span>
                <a href="mailto:chandan.kushwaha.me@gmail.com" style={{ color: "#cbd5e1", textDecoration: "none" }}>chandan.kushwaha.me@gmail.com</a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "var(--color-primary)", display: "flex" }}><Mail size={16} /></span>
                <a href="mailto:support@mailforge.io" style={{ color: "#cbd5e1", textDecoration: "none" }}>support@mailforge.io</a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "var(--color-primary)", display: "flex" }}><Clock size={16} /></span>
                <a href="tel:+917986341501" style={{ color: "#cbd5e1", textDecoration: "none" }}>+91 79863 41501</a>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                <span style={{ color: "var(--color-primary)", display: "flex", marginTop: "2px" }}><MapPin size={16} /></span>
                <span style={{ lineHeight: "1.4" }}>Kot Ram Dass, Jalandhar, Punjab, India</span>
              </div>
            </div>
          </div>
        </div>

        <div className="landing__footer-bottom" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "30px 24px", marginTop: "0" }}>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--color-text-muted)" }}>© 2026 MailForge. All rights reserved.</p>
          <div style={{ display: "flex", gap: "20px", fontSize: "0.85rem" }}>
            <Link to="/privacy" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>Privacy</Link>
            <Link to="/terms" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>Terms</Link>
            <Link to="/contact" style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
