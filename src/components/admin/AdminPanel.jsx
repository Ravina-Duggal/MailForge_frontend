import { useEffect, useState } from "react";
import { Users, BarChart3, Send, Activity, RefreshCw, ChevronDown, ChevronRight, Inbox, Search, Trash2, Eye, EyeOff, Mail, Calendar } from "lucide-react";
import { api } from "../../lib/api.js";
import { SectionCard } from "../common/SectionCard.jsx";
import { StatCard } from "../common/StatCard.jsx";

export function AdminPanel({ token }) {
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [campaigns, setCampaigns] = useState([]);
  const [campaignSearch, setCampaignSearch] = useState("");
  const [expandedUsers, setExpandedUsers] = useState({});
  const [revenue, setRevenue] = useState(null);
  const [health, setHealth] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [contactSearch, setContactSearch] = useState("");
  const [expandedContact, setExpandedContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => { loadTab(); }, [tab]);

  async function loadTab() {
    setLoading(true);
    try {
      if (tab === "overview") {
        const data = await api.adminOverview(token);
        setOverview(data);
      } else if (tab === "users") {
        const data = await api.adminUsers(token, userSearch);
        setUsers(data.users);
      } else if (tab === "campaigns") {
        const data = await api.adminCampaigns(token);
        setCampaigns(data.campaigns);
      } else if (tab === "tickets") {
        const data = await api.adminListTickets(token);
        setTickets(data.tickets);
      } else if (tab === "revenue") {
        const data = await api.adminRevenue(token);
        setRevenue(data);
      } else if (tab === "contacts") {
        const data = await api.adminListContacts(token, contactSearch);
        setContacts(data.contacts || []);
      } else if (tab === "system") {
        const data = await api.adminSystemHealth(token);
        setHealth(data);
      }
    } catch (err) {
      console.error("Admin load error:", err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUserAction(userId, action, extra = {}) {
    setActionBusy(true);
    try {
      await api.adminUpdateUser(userId, { action, ...extra }, token);
      loadTab();
      setSelectedUser(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDeleteUser(userId) {
    if (!window.confirm("Permanently delete this user and all their data?")) return;
    setActionBusy(true);
    try {
      await api.adminDeleteUser(userId, token);
      loadTab();
      setSelectedUser(null);
    } finally {
      setActionBusy(false);
    }
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "users", label: "Users", icon: Users },
    { id: "campaigns", label: "Campaigns", icon: Send },
    { id: "tickets", label: "Support", icon: Activity },
    { id: "contacts", label: "Contacts", icon: Inbox },
    { id: "revenue", label: "Revenue", icon: BarChart3 },
    { id: "system", label: "System", icon: Activity }
  ];

  return (
    <div className="page-grid">
      <SectionCard title="Admin Dashboard" subtitle="Manage users, monitor platform, and track revenue.">
        <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
          {tabs.map(t => (
            <button
              key={t.id}
              type="button"
              className={`button ${tab === t.id ? "button--solid" : "button--ghost"}`}
              onClick={() => setTab(t.id)}
              style={{ fontSize: "0.85rem", padding: "8px 16px" }}
            >
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {loading && <p style={{ color: "#64748b" }}>Loading...</p>}

        {/* Overview Tab */}
        {tab === "overview" && overview && (
          <div className="stack">
            <div className="stats-grid">
              <StatCard label="Total Users" value={overview.totalUsers} />
              <StatCard label="Emails Sent (all)" value={overview.totalEmailsSent} />
              <StatCard label="Active Campaigns" value={overview.activeCampaigns} />
              <StatCard label="Revenue (total)" value={`₹${overview.revenue?.total || 0}`} />
              <StatCard label="Revenue (this month)" value={`₹${overview.revenue?.thisMonth || 0}`} />
            </div>
            <div style={{ marginTop: "16px" }}>
              <h4>Subscriptions</h4>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "8px" }}>
                {Object.entries(overview.subscriptions || {}).map(([plan, count]) => (
                  <span key={plan} style={{ padding: "6px 12px", background: "#f1f5f9", borderRadius: "8px", fontSize: "0.85rem" }}>
                    <strong>{plan}</strong>: {count}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === "users" && (
          <div className="stack">
            <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
              <input
                placeholder="Search by name or email..."
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") loadTab(); }}
                style={{ flex: 1, padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: "10px" }}
              />
              <button className="button button--ghost" onClick={loadTab}>
                <RefreshCw size={14} /> Search
              </button>
            </div>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Plan</th>
                    <th>Emails Sent</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td><span className="badge badge--default">{u.subscription?.plan || "free"}</span></td>
                      <td>{u.emailsSent || 0}</td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        {u.isSuspended ? <span className="badge badge--danger">Suspended</span> : <span className="badge badge--success">Active</span>}
                        {u.isAdmin && <span className="badge badge--warning" style={{ marginLeft: "4px" }}>Admin</span>}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "4px" }}>
                          {u.isSuspended ? (
                            <button className="button button--ghost button--small" disabled={actionBusy} onClick={() => handleUserAction(u._id, "unsuspend")}>Unsuspend</button>
                          ) : (
                            <button className="button button--ghost button--small" disabled={actionBusy} onClick={() => handleUserAction(u._id, "suspend")}>Suspend</button>
                          )}
                          <button className="button button--ghost button--small" style={{ color: "#ef4444" }} disabled={actionBusy} onClick={() => handleDeleteUser(u._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Campaigns Tab — grouped by user, expand/collapse */}
        {tab === "campaigns" && (() => {
          // Filter campaigns by search
          const filtered = campaignSearch
            ? campaigns.filter(c => 
                c.name?.toLowerCase().includes(campaignSearch.toLowerCase()) ||
                c.user?.email?.toLowerCase().includes(campaignSearch.toLowerCase())
              )
            : campaigns;

          // Group by user email
          const grouped = {};
          filtered.forEach(c => {
            const key = c.user?.email || "Unknown";
            if (!grouped[key]) grouped[key] = { user: c.user, campaigns: [] };
            grouped[key].campaigns.push(c);
          });

          return (
            <div className="stack">
              <input
                placeholder="Search by campaign name or user email..."
                value={campaignSearch}
                onChange={e => setCampaignSearch(e.target.value)}
                style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: "10px", marginBottom: "12px" }}
              />

              {Object.entries(grouped).length === 0 && (
                <p style={{ color: "#64748b" }}>No campaigns found.</p>
              )}

              {Object.entries(grouped).map(([email, group]) => {
                const isExpanded = expandedUsers[email] !== false; // default expanded
                const totalSent = group.campaigns.reduce((s, c) => s + (c.progress?.sent || 0), 0);
                const totalCampaigns = group.campaigns.length;

                return (
                  <div key={email} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", overflow: "hidden", marginBottom: "8px" }}>
                    {/* User header — click to expand/collapse */}
                    <div
                      onClick={() => setExpandedUsers(prev => ({ ...prev, [email]: !isExpanded }))}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#f8fafc", cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "1.1rem" }}>{isExpanded ? "▾" : "▸"}</span>
                        <strong>{email}</strong>
                        <span className="badge badge--default">{totalCampaigns} campaigns</span>
                      </div>
                      <span style={{ fontSize: "0.85rem", color: "#64748b" }}>{totalSent} emails sent</span>
                    </div>

                    {/* Campaigns list */}
                    {isExpanded && (
                      <div style={{ padding: "0" }}>
                        <table className="table" style={{ margin: 0 }}>
                          <thead>
                            <tr>
                              <th>Campaign</th>
                              <th>Status</th>
                              <th>Sent</th>
                              <th>Failed</th>
                              <th>Created</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.campaigns.map(c => (
                              <tr key={c._id}>
                                <td>{c.name}</td>
                                <td><span className={`badge badge--${c.status === "running" ? "success" : c.status === "completed" ? "default" : "warning"}`}>{c.status}</span></td>
                                <td>{c.progress?.sent || 0}</td>
                                <td>{c.progress?.failed || 0}</td>
                                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                                <td>
                                  {(c.status === "running" || c.status === "queued") && (
                                    <div style={{ display: "flex", gap: "4px" }}>
                                      <button className="button button--ghost button--small" disabled={actionBusy} onClick={async (e) => { e.stopPropagation(); setActionBusy(true); await api.adminPauseCampaign(c._id, token); loadTab(); setActionBusy(false); }}>Pause</button>
                                      <button className="button button--ghost button--small" style={{ color: "#ef4444" }} disabled={actionBusy} onClick={async (e) => { e.stopPropagation(); setActionBusy(true); await api.adminStopCampaign(c._id, token); loadTab(); setActionBusy(false); }}>Stop</button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Support Tickets Tab */}
        {tab === "tickets" && (
          <div className="stack">
            {tickets.length === 0 ? (
              <p style={{ color: "#64748b" }}>No support tickets yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>User</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map(t => (
                      <tr key={t._id}>
                        <td>{t.subject}</td>
                        <td>{t.user?.email || "—"}</td>
                        <td><span className={`badge badge--${t.status === "open" ? "warning" : t.status === "resolved" ? "success" : "default"}`}>{t.status}</span></td>
                        <td>{t.priority}</td>
                        <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div style={{ display: "flex", gap: "4px" }}>
                            <button className="button button--ghost button--small" onClick={() => setReplyingTo(replyingTo === t._id ? null : t._id)}>
                              {replyingTo === t._id ? "Close" : "Reply"}
                            </button>
                            {t.status !== "resolved" && t.status !== "closed" && (
                              <button className="button button--ghost button--small" style={{ color: "#16a34a" }} disabled={actionBusy} onClick={async () => {
                                setActionBusy(true);
                                try {
                                  await api.adminUpdateTicket(t._id, { status: "resolved" }, token);
                                  loadTab();
                                } catch (err) { alert(err.message); }
                                setActionBusy(false);
                              }}>Resolve</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {replyingTo && (
              <div style={{ padding: "16px", border: "1px solid #e2e8f0", borderRadius: "10px", marginTop: "12px" }}>
                <h4 style={{ marginBottom: "8px" }}>Reply to ticket</h4>
                <div style={{ marginBottom: "12px", maxHeight: "200px", overflowY: "auto" }}>
                  {tickets.find(t => t._id === replyingTo)?.replies?.map((r, i) => (
                    <div key={i} style={{ padding: "8px", marginBottom: "6px", background: r.isAdmin ? "#f0fdf4" : "#f8fafc", borderRadius: "6px", fontSize: "0.85rem" }}>
                      <strong>{r.isAdmin ? "Admin" : "User"}:</strong> {r.message}
                    </div>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="Type your reply..."
                  style={{ width: "100%", padding: "10px", border: "1px solid #e2e8f0", borderRadius: "8px", marginBottom: "8px" }}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="button button--solid" disabled={!replyText.trim() || actionBusy} onClick={async () => {
                    setActionBusy(true);
                    await api.adminReplyTicket(replyingTo, { message: replyText, status: "in_progress" }, token);
                    setReplyText("");
                    loadTab();
                    setActionBusy(false);
                  }}>Send Reply</button>
                  <button className="button button--ghost" disabled={actionBusy} onClick={async () => {
                    setActionBusy(true);
                    try {
                      await api.adminUpdateTicket(replyingTo, { status: "resolved" }, token);
                      setReplyingTo(null);
                      loadTab();
                    } catch (err) { alert(err.message); }
                    setActionBusy(false);
                  }}>Mark Resolved</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Contacts Tab */}
        {tab === "contacts" && (
          <div className="stack">
            {/* Search bar */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "4px" }}>
              <div style={{ position: "relative", flex: 1 }}>
                <Search size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
                <input
                  placeholder="Search by name, email, subject or message..."
                  value={contactSearch}
                  onChange={e => setContactSearch(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") loadTab(); }}
                  style={{ width: "100%", padding: "10px 14px 10px 36px", border: "1px solid var(--color-border)", borderRadius: "10px", background: "var(--color-surface)", color: "var(--color-text)", fontSize: "0.875rem" }}
                />
              </div>
              <button className="button button--ghost" onClick={loadTab} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <RefreshCw size={14} /> Search
              </button>
            </div>

            {/* Stats bar */}
            <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "4px" }}>
              {contacts.length} contact{contacts.length !== 1 ? "s" : ""} found
            </p>

            {contacts.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--color-text-muted)" }}>
                <Inbox size={48} style={{ opacity: 0.3, marginBottom: "12px" }} />
                <p style={{ fontSize: "1rem" }}>No contact submissions yet.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {contacts.map(c => {
                  const isExpanded = expandedContact === c._id;
                  return (
                    <div
                      key={c._id}
                      style={{
                        border: "1px solid var(--color-border)",
                        borderRadius: "12px",
                        overflow: "hidden",
                        background: "var(--color-surface)",
                        transition: "box-shadow 0.2s"
                      }}
                    >
                      {/* Card Header */}
                      <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "16px" }}>
                        {/* Avatar */}
                        <div style={{
                          width: "40px", height: "40px", borderRadius: "50%",
                          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0, color: "#fff", fontWeight: 700, fontSize: "1rem"
                        }}>
                          {(c.name || "?")[0].toUpperCase()}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
                            <strong style={{ fontSize: "0.95rem" }}>{c.name}</strong>
                            <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                              <Mail size={12} /> {c.email}
                            </span>
                          </div>
                          <div style={{ fontSize: "0.88rem", fontWeight: 600, marginBottom: "4px", color: "var(--color-text)" }}>
                            {c.subject}
                          </div>
                          <p style={{
                            fontSize: "0.84rem",
                            color: "var(--color-text-muted)",
                            margin: 0,
                            display: isExpanded ? "block" : "-webkit-box",
                            WebkitLineClamp: isExpanded ? undefined : 2,
                            WebkitBoxOrient: "vertical",
                            overflow: isExpanded ? "visible" : "hidden",
                            lineHeight: "1.5",
                            whiteSpace: isExpanded ? "pre-wrap" : undefined
                          }}>
                            {c.message}
                          </p>
                        </div>

                        {/* Right actions */}
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px", flexShrink: 0 }}>
                          <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.78rem", color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>
                            <Calendar size={11} />
                            {new Date(c.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                          </span>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              className="button button--ghost button--small"
                              style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.8rem" }}
                              onClick={() => setExpandedContact(isExpanded ? null : c._id)}
                              title={isExpanded ? "Collapse" : "Read full message"}
                            >
                              {isExpanded ? <><EyeOff size={13} /> Hide</> : <><Eye size={13} /> View</>}
                            </button>
                            <button
                              className="button button--ghost button--small"
                              style={{ display: "flex", alignItems: "center", gap: "4px", color: "#ef4444", fontSize: "0.8rem" }}
                              disabled={actionBusy}
                              onClick={async () => {
                                if (!window.confirm(`Delete contact from ${c.name}?`)) return;
                                setActionBusy(true);
                                try {
                                  await api.adminDeleteContact(c._id, token);
                                  setContacts(prev => prev.filter(x => x._id !== c._id));
                                  if (expandedContact === c._id) setExpandedContact(null);
                                } catch (err) { alert(err.message); }
                                setActionBusy(false);
                              }}
                              title="Delete contact"
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                          <a
                            href={`mailto:${c.email}?subject=Re: ${encodeURIComponent(c.subject)}`}
                            className="button button--solid button--small"
                            style={{ fontSize: "0.8rem", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px" }}
                          >
                            <Mail size={12} /> Reply
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Revenue Tab */}
        {tab === "revenue" && revenue && (
          <div className="stack">
            <h4>Recent Transactions</h4>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>User</th>
                    <th>Plan</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(revenue.transactions || []).map(t => (
                    <tr key={t._id}>
                      <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                      <td>{t.userId?.email || "—"}</td>
                      <td>{t.planName}</td>
                      <td>₹{t.amount}</td>
                      <td><span className="badge badge--success">{t.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* System Health Tab */}
        {tab === "system" && health && (
          <div className="stack">
            <div className="stats-grid">
              <StatCard label="MongoDB" value={health.mongodb || "unknown"} />
              <StatCard label="Redis" value={health.redis || "unknown"} />
              <StatCard label="Queue: Waiting" value={health.bullmq?.waiting || 0} />
              <StatCard label="Queue: Active" value={health.bullmq?.active || 0} />
              <StatCard label="Queue: Completed" value={health.bullmq?.completed || 0} />
              <StatCard label="Queue: Failed" value={health.bullmq?.failed || 0} />
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
