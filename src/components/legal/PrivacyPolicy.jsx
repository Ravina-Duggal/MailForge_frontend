import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Shield, Lock, Eye, Globe, Mail, Phone, MapPin, Clock } from "lucide-react";
import logoLight from "../../../assets/logo-light.png";
import logoDark from "../../../assets/logo-dark.png";

export default function PrivacyPolicy() {
  return (
    <div className="landing" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Navbar */}
      <nav className="landing__nav" style={{ position: "static" }}>
        <div className="landing__nav-inner">
          <Link to="/" className="landing__logo" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
            <img src={logoLight} alt="MailForge Logo" style={{ height: "75px", width: "auto" }} />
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
            <Shield size={12} /> Privacy First
          </span>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "800", marginTop: "12px", marginBottom: "8px" }}>Privacy Policy</h1>
          <p style={{ color: "var(--color-text-muted)" }}>Last updated: July 17, 2026</p>
        </div>

        <div className="legal-content" style={{ display: "grid", gap: "28px", lineHeight: "1.7", fontSize: "1.05rem" }}>
          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>1. Introduction</h2>
            <p>
              Welcome to MailForge. We value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our cold email outreach SaaS platform, including our inbox warmup engine, sender rotation, and secure template sharing tools.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>2. Data We Collect</h2>
            <p>We may collect and process the following categories of data:</p>
            <ul style={{ paddingLeft: "20px", display: "grid", gap: "8px", marginTop: "8px" }}>
              <li><strong>Account Credentials</strong>: Information used to register accounts, including name, email, and password.</li>
              <li><strong>Connected Sender Profiles</strong>: Verification credentials and connection strings for Google OAuth, Microsoft Outlook, and custom SMTP/IMAP servers.</li>
              <li><strong>Campaign Data</strong>: Uploaded recipient lists, cold email copy, subject lines, attachments, and configuration rules.</li>
              <li><strong>Usage Information</strong>: Statistics regarding email opens, link clicks, bounce rates, spam flags, and warmup engine milestones.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>3. How We Use Your Data</h2>
            <p>Your data is processed to ensure clean deliverability and campaign performance:</p>
            <ul style={{ paddingLeft: "20px", display: "grid", gap: "8px", marginTop: "8px" }}>
              <li>Orchestrating campaign delivery and sender rotation schedules.</li>
              <li>Running the automated warmup engine to improve domain sender reputations.</li>
              <li>Monitoring bounce thresholds via the Deliverability Guardian to protect your domains.</li>
              <li>Securing shared templates and documents using link access parameters.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>4. Security of Google OAuth & SMTP Data</h2>
            <p>
              Security is our highest priority. All API keys, Google OAuth tokens, and custom SMTP login credentials are encrypted in transit and at rest using industry-standard AES-256 encryption. We never read or store your incoming personal emails; we only connect to send campaign emails and monitor bounce signals.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>5. Sharing Your Information</h2>
            <p>
              We do not sell, rent, or trade your personal information to third parties. We only share data with trusted infrastructure providers (like secure database servers and payment processors like Razorpay) required to run the service, all of whom are contractually bound to preserve data security.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "6px" }}>6. Contact Us</h2>
            <p>
              If you have any questions or feedback regarding this Privacy Policy, please contact our support team at <a href="mailto:support@mailforge.io" style={{ color: "var(--color-primary)", fontWeight: "600", textDecoration: "none" }}>support@mailforge.io</a>.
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
