import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Mail, Zap, Shield, BarChart3, Users, Clock, 
  CheckCircle, ArrowRight, Star, Send, Target,
  TrendingUp, Lock, Globe, ChevronDown, MapPin, Sun, Moon
} from "lucide-react";
import { AnalyticsPanel } from "../campaigns/AnalyticsPanel.jsx";

const mockAnalytics = {
  summary: {
    totalSent: 18450,
    totalOpened: 12620,
    totalReplied: 4440,
    totalBounced: 36
  },
  templatePerformance: [
    { name: "Subject A: Direct Introduction", sent: 9225, opened: 6310, replied: 2220 },
    { name: "Subject B: Quick Question?", sent: 9225, opened: 6310, replied: 2220 }
  ]
};

const mockCampaigns = [
  { id: "1", name: "Cold Outreach", status: "active" },
  { id: "2", name: "Followup", status: "sending" },
  { id: "3", name: "Inbound Lead Nurturing", status: "paused" }
];

const features = [
  {
    icon: <Send size={24} />,
    title: "Send bulk emails at scale",
    description: "Create personalized campaigns with dynamic tokens. Send thousands of emails that feel one-to-one."
  },
  {
    icon: <Shield size={24} />,
    title: "Protect your sender reputation",
    description: "AI Reputation Guardian monitors bounces, complaints, and auto-pauses campaigns before damage occurs."
  },
  {
    icon: <TrendingUp size={24} />,
    title: "Inbox warmup engine",
    description: "Gradually build domain reputation with simulated engagement. Go from cold inbox to campaign-ready in 14 days."
  },
  {
    icon: <Target size={24} />,
    title: "Smart send-time optimization",
    description: "AI picks the perfect time to deliver each email based on recipient timezone and engagement patterns."
  },
  {
    icon: <BarChart3 size={24} />,
    title: "Real-time campaign analytics",
    description: "Track opens, clicks, replies, and bounces with live dashboards. A/B test subject lines and copy."
  },
  {
    icon: <Users size={24} />,
    title: "Multi-sender inbox rotation",
    description: "Distribute sends across multiple accounts based on health scores. Self-healing network balances traffic."
  }
];

const steps = [
  { number: "1", title: "Verify your email", description: "Add your sender email and connect with one click via Google OAuth." },
  { number: "2", title: "Import your recipients", description: "Paste CSV, upload a file, or pick from saved contact lists." },
  { number: "3", title: "Compose & personalize", description: "Write your email with dynamic tokens like {{name}}, {{company}}." },
  { number: "4", title: "Send or schedule", description: "Launch immediately or schedule for the perfect time. Track results live." }
];

const testimonials = [
  { name: "Arjun M.", role: "Founder, TechScale", text: "Went from 0 to 40 meetings in the first month. The warmup engine and rotation saved our domain.", rating: 5 },
  { name: "Priya S.", role: "Growth Lead, SaaS Studio", text: "Finally an outreach tool that doesn't destroy your sender reputation. The AI guardian is a game changer.", rating: 5 },
  { name: "Rahul K.", role: "Sales, DevAgency", text: "Simple, fast, and the deliverability is insane. Our open rates jumped from 12% to 48%.", rating: 5 }
];

import logoLight from "../../../assets/logo-light.png";
import logoDark from "../../../assets/logo-dark.png";

const faqs = [
  {
    q: "How does MailForge protect sender domain reputation and deliverability?",
    a: "MailForge uses an automated Inbox Warmup Engine to gradually increase send limits, a Deliverability Guardian that auto-pauses campaigns showing high bounce rates, and multi-sender inbox rotation to split daily email volumes across multiple sender accounts."
  },
  {
    q: "What is SMTP fallback configuration in MailForge?",
    a: "SMTP fallback ensures that if a custom SMTP profile fails, the system administrators can set default base parameters so campaign emails are sent reliably through active fallback profiles, preserving campaign momentum without disruptions."
  },
  {
    q: "Can I connect custom SMTP, Google OAuth, and Microsoft Outlook to rotate sends?",
    a: "Yes, MailForge supports custom SMTP profiles, IMAP connections, Google OAuth credentials, and Microsoft Outlook senders. You can group these senders to rotate automatically during bulk campaigns."
  },
  {
    q: "How does the secure template sharing feature work?",
    a: "The Secure Share feature allows you to upload templates and assets securely, and generate a dynamic shared access link. You can configure access rights, and password protection, and revoke access instantly."
  },
  {
    q: "Does MailForge support A/B testing of cold email campaigns?",
    a: "Yes, MailForge has built-in subject line and copy A/B testing. You can run multiple content variants, track engagement statistics dynamically, and identify the highest performing email template based on live analytics."
  }
];

export function LandingPage({ onGetStarted, theme, onToggleTheme }) {
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const navbarLogo = theme === "dark" ? logoDark : logoLight;

  return (
    <div className="landing">
      {/* Navbar */}
      <nav className="landing__nav">
        <div className="landing__nav-inner">
          <div className="landing__logo" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <img src={navbarLogo} alt="MailForge Logo" style={{ height: "75px", width: "auto", objectFit: "contain" }} />
          </div>
          <div className="landing__nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#testimonials">Testimonials</a>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button 
              className="button button--ghost" 
              onClick={onToggleTheme} 
              style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0", borderRadius: "50%", width: "40px", height: "40px", color: "var(--color-text)", minWidth: "40px" }}
              title="Toggle Theme"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="button button--solid" onClick={onGetStarted}>
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing__hero">
        <div className="landing__hero-content">
          <span className="landing__badge">🚀 Next-gen outreach platform</span>
          <h1>Send better emails.<br />Handle every reply.</h1>
          <p>
            The intelligent bulk email platform that protects your reputation, 
            optimizes delivery, and scales your outreach without limits.
          </p>
          <div className="landing__hero-actions">
            <button className="button button--solid button--lg" onClick={onGetStarted}>
              Start for free <ArrowRight size={18} />
            </button>
            <span className="landing__hero-note">No credit card required • 100 free emails</span>
          </div>
        </div>
        <div className="landing__hero-visual">
          <div className="landing__hero-card">
            <div className="landing__hero-card-header">
              <div className="landing__dot landing__dot--red" />
              <div className="landing__dot landing__dot--yellow" />
              <div className="landing__dot landing__dot--green" />
            </div>
            <div className="landing__hero-card-body">
              <div className="landing__stat-row">
                <div className="landing__stat-item">
                  <span className="landing__stat-value">48%</span>
                  <span className="landing__stat-label">Open Rate</span>
                </div>
                <div className="landing__stat-item">
                  <span className="landing__stat-value">12%</span>
                  <span className="landing__stat-label">Reply Rate</span>
                </div>
                <div className="landing__stat-item">
                  <span className="landing__stat-value">0.2%</span>
                  <span className="landing__stat-label">Bounce Rate</span>
                </div>
              </div>
              <div className="landing__mini-progress">
                <div className="landing__mini-progress-fill" style={{ width: "78%" }} />
              </div>
              <p style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "8px" }}>Campaign: MERN Outreach Batch • 2,450 sent</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="landing__trusted">
        <p>Trusted by teams shipping outreach at scale</p>
        <div className="landing__trusted-logos">
          <span>StartupScale</span>
          <span>DevAgency</span>
          <span>SaaS Studio</span>
          <span>TechHire</span>
          <span>GrowthOps</span>
        </div>
      </section>

      {/* Features */}
      <section className="landing__features" id="features">
        <div className="landing__section-header">
          <span className="landing__badge">Features</span>
          <h2>Everything you need to scale outreach</h2>
          <p>Built for teams who care about deliverability as much as volume.</p>
        </div>
        <div className="landing__features-grid">
          {features.map((feature, i) => (
            <div key={i} className="landing__feature-card">
              <div className="landing__feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Dashboard Showcase */}
      <section className="landing__dashboard-showcase" id="dashboard-preview" style={{ padding: "80px 24px", maxWidth: "1140px", margin: "0 auto" }}>
        <div className="landing__section-header" style={{ marginBottom: "40px" }}>
          <span className="landing__badge">Platform Tour</span>
          <h2>Visual Analytics at Your Fingertips</h2>
          <p>Get instant insights into your campaign statistics, deliverability health, and daily email rotation patterns.</p>
        </div>

        <div className="landing__dashboard-wrapper" style={{ border: "1px solid var(--color-border)", borderRadius: "24px", overflow: "hidden", boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)" }}>
          <AnalyticsPanel analytics={mockAnalytics} campaigns={mockCampaigns} />
        </div>
      </section>

      {/* How it works */}
      <section className="landing__how" id="how-it-works">
        <div className="landing__section-header">
          <span className="landing__badge">How it works</span>
          <h2>From zero to campaign in 4 steps</h2>
          <p>No SMTP setup headaches. Connect Google in one click and start sending.</p>
        </div>
        <div className="landing__steps">
          {steps.map((step, i) => (
            <div key={i} className="landing__step">
              <div className="landing__step-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="landing__testimonials" id="testimonials">
        <div className="landing__section-header">
          <span className="landing__badge">Testimonials</span>
          <h2>Loved by outreach teams</h2>
        </div>
        <div className="landing__testimonials-grid">
          {testimonials.map((t, i) => (
            <div key={i} className="landing__testimonial-card">
              <div className="landing__stars">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={14} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
              <p>"{t.text}"</p>
              <div className="landing__testimonial-author">
                <strong>{t.name}</strong>
                <span>{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="landing__faq" id="faq">
        <div className="landing__section-header">
          <span className="landing__badge">FAQ</span>
          <h2>Frequently Asked Questions</h2>
          <p>Find answers to common questions about MailForge outreach and warmup solutions.</p>
        </div>
        <div className="landing__faq-list">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className={`landing__faq-item ${activeFaq === idx ? "landing__faq-item--active" : ""}`}
            >
              <button
                className="landing__faq-question"
                onClick={() => toggleFaq(idx)}
                aria-expanded={activeFaq === idx}
              >
                {faq.q}
                <ChevronDown size={18} className="landing__faq-icon" />
              </button>
              {activeFaq === idx && (
                <div className="landing__faq-answer">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="landing__cta">
        <h2>Ready to scale your outreach?</h2>
        <p>Join hundreds of teams sending smarter emails with better deliverability.</p>
        <button className="button button--solid button--lg" onClick={onGetStarted}>
          Get Started Free <ArrowRight size={18} />
        </button>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        <div className="landing__footer-inner" style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.8fr 1.2fr", gap: "40px" }}>
          <div className="landing__footer-brand" style={{ alignItems: "flex-start" }}>
            <img src={logoDark} alt="MailForge Logo" style={{ height: "75px", width: "auto", objectFit: "contain", marginBottom: "8px" }} />
            <p style={{ marginTop: 0, lineHeight: "1.6", color: "var(--color-text-muted)" }}>
              Intelligent multi-sender outreach platform for modern B2B growth teams.
            </p>
          </div>
          
          <div className="landing__footer-col">
            <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-text-muted)", marginBottom: "16px" }}>Product</h4>
            <div style={{ display: "grid", gap: "10px" }}>
              <a href="#features" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Features</a>
              <a href="#how-it-works" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>How it works</a>
              <a href="#testimonials" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>Testimonials</a>
              <a href="#faq" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: "0.9rem" }}>FAQ</a>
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

        <div className="landing__footer-bottom" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "30px 24px", borderTop: "1px solid #1e293b", marginTop: "40px" }}>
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
