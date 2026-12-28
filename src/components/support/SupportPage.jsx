import React, { useState, useEffect } from "react";
import { MessageCircle, Mail, Phone, ExternalLink, HelpCircle, Send, RefreshCw } from "lucide-react";
import { api } from "../../lib/api.js";

export function SupportPage({ token }) {
  const [tickets, setTickets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "", message: "", priority: "medium" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    if (token) loadTickets();
  }, [token]);

  async function loadTickets() {
    try {
      const data = await api.listTickets(token);
      setTickets(data.tickets || []);
    } catch (err) { /* ignore */ }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.subject || !form.message) return;
    setBusy(true);
    setMsg("");
    try {
      await api.createTicket(form, token);
      setMsg("✓ Ticket submitted! We'll get back to you soon.");
      setForm({ subject: "", message: "", priority: "medium" });
      setShowForm(false);
      loadTickets();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleReply(ticketId) {
    if (!replyText.trim()) return;
    setBusy(true);
    try {
      await api.replyToTicket(ticketId, { message: replyText }, token);
      setReplyText("");
      loadTickets();
    } finally {
      setBusy(false);
    }
  }
  const supportChannels = [
    {
      title: "WhatsApp Support",
      description: "Chat with our team for instant help with your campaigns.",
      icon: MessageCircle,
      action: "Chat Now",
      link: "https://wa.me/917986341501?text=Hello!%20I%20need%20help%20with%20HI%20HR%20Mailer.",
      color: "#25D366"
    },
    {
      title: "Email Support",
      description: "Drop us an email and we'll get back to you within 24 hours.",
      icon: Mail,
      action: "Send Email",
      link: "mailto:devchandan.kushwaha@gmail.com",
      color: "var(--color-primary)"
    },
    {
      title: "Priority Call",
      description: "Exclusive for Premium plan users. Direct phone support.",
      icon: Phone,
      action: "Call Now",
      link: "tel:+917986341501",
      color: "#f59e0b"
    }
  ];

  return (
    <div className="support-container">
      <div className="support-header">
        <h1>Help & Support</h1>
        <p>Our team is ready to help you get the most out of HI HR Mailer. Reach out through any of the channels below — we typically respond within hours.</p>
      </div>

      <div className="support-grid">
        {supportChannels.map((channel, idx) => (
          <div key={idx} className="support-card">
            <div className="support-card__icon" style={{ backgroundColor: `${channel.color}15`, color: channel.color }}>
              <channel.icon size={24} />
            </div>
            <h3>{channel.title}</h3>
            <p>{channel.description}</p>
            <a 
              href={channel.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="support-card__link"
              style={{ color: channel.color }}
            >
              {channel.action} <ExternalLink size={14} />
            </a>
          </div>
        ))}
      </div>

      <div className="faq-section">
        <h2>Your Support Tickets</h2>
        
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <button className="button button--solid" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "Submit a Ticket"}
          </button>
        </div>

        {msg && <p style={{ textAlign: "center", color: msg.startsWith("✓") ? "#16a34a" : "#ef4444", marginBottom: "16px" }}>{msg}</p>}

        {showForm && (
          <form onSubmit={handleSubmit} style={{ maxWidth: "600px", margin: "0 auto 32px", padding: "24px", border: "1px solid var(--color-border)", borderRadius: "12px" }}>
            <label className="field" style={{ marginBottom: "12px" }}>
              <span>Subject</span>
              <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Brief description of your issue" required />
            </label>
            <label className="field" style={{ marginBottom: "12px" }}>
              <span>Message</span>
              <textarea rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Describe your issue in detail..." required />
            </label>
            <label className="field" style={{ marginBottom: "16px" }}>
              <span>Priority</span>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <button type="submit" className="button button--solid" disabled={busy} style={{ width: "100%" }}>
              {busy ? <><RefreshCw size={14} className="spin" /> Submitting...</> : <><Send size={14} /> Submit Ticket</>}
            </button>
          </form>
        )}

        {tickets.length > 0 && (
          <div style={{ maxWidth: "700px", margin: "0 auto" }}>
            {tickets.map(ticket => (
              <div key={ticket._id} style={{ border: "1px solid var(--color-border)", borderRadius: "12px", marginBottom: "12px", overflow: "hidden" }}>
                <div 
                  onClick={() => setExpandedTicket(expandedTicket === ticket._id ? null : ticket._id)}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", cursor: "pointer", background: "#fafbfc" }}
                >
                  <div>
                    <strong>{ticket.subject}</strong>
                    <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "2px" }}>
                      {new Date(ticket.createdAt).toLocaleDateString()} • {ticket.priority}
                    </div>
                  </div>
                  <span className={`badge badge--${ticket.status === "open" ? "warning" : ticket.status === "resolved" ? "success" : "default"}`}>
                    {ticket.status}
                  </span>
                </div>

                {expandedTicket === ticket._id && (
                  <div style={{ padding: "16px 18px", borderTop: "1px solid var(--color-border)" }}>
                    <p style={{ fontSize: "0.9rem", color: "#475569", marginBottom: "12px" }}>{ticket.message}</p>
                    
                    {ticket.replies?.length > 0 && (
                      <div style={{ marginBottom: "12px" }}>
                        {ticket.replies.map((r, i) => (
                          <div key={i} style={{ padding: "10px 12px", marginBottom: "6px", background: r.isAdmin ? "#f0fdf4" : "#f8fafc", borderRadius: "8px", fontSize: "0.85rem", borderLeft: r.isAdmin ? "3px solid #16a34a" : "3px solid #e2e8f0" }}>
                            <strong style={{ fontSize: "0.75rem", color: r.isAdmin ? "#16a34a" : "#64748b" }}>{r.isAdmin ? "Support Team" : "You"}</strong>
                            <p style={{ margin: "4px 0 0" }}>{r.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {ticket.status !== "resolved" && ticket.status !== "closed" && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          placeholder="Type a reply..."
                          style={{ flex: 1, padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                          onKeyDown={e => { if (e.key === "Enter") handleReply(ticket._id); }}
                        />
                        <button className="button button--solid button--small" disabled={busy || !replyText.trim()} onClick={() => handleReply(ticket._id)}>
                          Send
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="faq-section" style={{ marginTop: "48px" }}>
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h4><HelpCircle size={18} /> How do I use Default SMTP?</h4>
            <p>Once you activate a subscription, the <strong>Default SMTP</strong> option becomes available in the Campaign Composer. It uses our pre-configured, high-deliverability mail servers — no setup required.</p>
          </div>
          <div className="faq-item">
            <h4><HelpCircle size={18} /> What happens if my emails fail?</h4>
            <p>Failed emails are tracked in your campaign dashboard. You can retry them individually or in bulk. If you're using Default SMTP, verify your subscription is active and that you haven't exceeded your monthly send limit.</p>
          </div>
          <div className="faq-item">
            <h4><HelpCircle size={18} /> Can I cancel my subscription?</h4>
            <p>Yes. Subscriptions are billed monthly and are fully flexible — there are no long-term contracts. You can stop your subscription at any time and retain access until the end of your billing period.</p>
          </div>
          <div className="faq-item">
            <h4><HelpCircle size={18} /> How many emails can I send per month?</h4>
            <p>The Free plan includes 100 emails/month. Standard (Pro) plan users get significantly higher limits. For enterprise volume needs, contact our team directly via WhatsApp or email.</p>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .support-container {
          padding: 2rem;
          max-width: 1000px;
          margin: 0 auto;
        }
        .support-header {
          text-align: center;
          margin-bottom: 4rem;
        }
        .support-header h1 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }
        .support-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          margin-bottom: 5rem;
        }
        .support-card {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 1.5rem;
          padding: 2rem;
          text-align: center;
          transition: all 0.3s ease;
        }
        .support-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05);
        }
        .support-card__icon {
          width: 56px;
          height: 56px;
          border-radius: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
        }
        .support-card h3 {
          margin-bottom: 0.75rem;
        }
        .support-card p {
          color: var(--color-text-muted);
          font-size: 0.95rem;
          margin-bottom: 1.5rem;
        }
        .support-card__link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          text-decoration: none;
        }
        .faq-section h2 {
          text-align: center;
          margin-bottom: 3rem;
        }
        .faq-grid {
          display: grid;
          gap: 1.5rem;
        }
        .faq-item {
          background: rgba(19, 34, 56, 0.03);
          padding: 1.5rem;
          border-radius: 1rem;
        }
        .faq-item h4 {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
          color: var(--color-primary);
        }
        .faq-item p {
          color: var(--color-text-muted);
          margin-left: 2.25rem;
        }
      `}} />
    </div>
  );
}
