import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";
import { SectionCard } from "../common/SectionCard.jsx";

export function TeamPanel({ token, user, onRefreshUser }) {
  const [teams, setTeams] = useState([]);
  const [activeTeamData, setActiveTeamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadTeams() {
    try {
      const data = await api.listTeams(token);
      setTeams(data.items || []);

      if (user.activeTeam) {
        const teamData = await api.getTeam(user.activeTeam, token);
        setActiveTeamData(teamData.item);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTeams(); }, [token, user.activeTeam]);

  async function handleCreateTeam(e) {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    setBusy(true);
    try {
      await api.createTeam({ name: newTeamName.trim() }, token);
      setNewTeamName("");
      setShowCreate(false);
      setMessage("Team created!");
      loadTeams();
      if (onRefreshUser) onRefreshUser();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchTeam(teamId) {
    try {
      await api.switchTeam(teamId, token);
      if (onRefreshUser) onRefreshUser();
      loadTeams();
      setMessage("Switched team.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleInvite(e) {
    e.preventDefault();
    if (!inviteEmail.trim() || !activeTeamData) return;
    setBusy(true);
    try {
      await api.inviteTeamMember(activeTeamData._id, { email: inviteEmail.trim(), role: inviteRole }, token);
      setInviteEmail("");
      setMessage("Invitation sent!");
      loadTeams();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveMember(userId) {
    if (!window.confirm("Remove this member from the team?")) return;
    try {
      await api.removeTeamMember(activeTeamData._id, userId, token);
      loadTeams();
      setMessage("Member removed.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleRoleChange(userId, newRole) {
    try {
      await api.updateMemberRole(activeTeamData._id, userId, { role: newRole }, token);
      loadTeams();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (loading) return <p style={{ color: "var(--color-text-muted)" }}>Loading teams...</p>;

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <div>
          <span className="page-header__eyebrow">Workspace</span>
          <h2>Team Management</h2>
          <p>Collaborate with your team in a shared workspace. All members see the same campaigns, templates, contacts, and analytics.</p>
          <div style={{ marginTop: "12px", padding: "12px 16px", background: "rgba(185,107,49,0.08)", borderRadius: "8px", fontSize: "0.85rem", lineHeight: "1.5" }}>
            <strong>Roles:</strong> Owner (full control) → Admin (manage members & settings) → Member (create campaigns & send) → Viewer (read-only access to analytics & campaigns).
          </div>
        </div>
      </div>

      {message && <p className="message message--success" style={{ marginBottom: "16px" }}>{message}</p>}

      {/* Create Team Form */}
      {showCreate && (
        <SectionCard title="New Team" style={{ marginBottom: "20px" }}>
          <form onSubmit={handleCreateTeam} style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
            <label className="field" style={{ flex: 1, margin: 0 }}>
              <input
                type="text"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="Team name"
              />
            </label>
            <button type="submit" className="button button--solid" disabled={busy || !newTeamName.trim()}>
              {busy ? "Creating..." : "Create"}
            </button>
          </form>
        </SectionCard>
      )}

      {/* Team Switcher */}
      <SectionCard
        title="Your Teams"
        actions={
          <button className="button button--solid button--small" style={{ whiteSpace: "nowrap" }} onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? "Cancel" : "+ Create Team"}
          </button>
        }
        style={{ marginBottom: "20px" }}
      >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            {teams.map((team) => (
              <div
                key={team._id}
                style={{
                  padding: "16px",
                  borderRadius: "8px",
                  border: String(team._id) === String(user.activeTeam) ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                  cursor: "pointer",
                  background: String(team._id) === String(user.activeTeam) ? "rgba(185,107,49,0.05)" : "transparent"
                }}
                onClick={() => handleSwitchTeam(team._id)}
              >
                <strong>{team.name}</strong>
                <br />
                <small style={{ color: "var(--color-text-muted)" }}>
                  {team.members?.length || 0} member{team.members?.length !== 1 ? "s" : ""}
                </small>
                {String(team._id) === String(user.activeTeam) && (
                  <span className="badge badge--success" style={{ marginLeft: "8px" }}>Active</span>
                )}
              </div>
            ))}
          </div>
        {teams.length === 0 && !showCreate && (
          <p style={{ color: "var(--color-text-muted)", padding: "8px 0" }}>No teams yet. Create one to start collaborating.</p>
        )}
        </SectionCard>

      {/* Active Team Members */}
      {activeTeamData && (() => {
        const myMembership = activeTeamData.members?.find((m) => String(m.user?._id || m.user) === String(user.id));
        const canManageMembers = myMembership && ["owner", "admin"].includes(myMembership.role);

        return (
        <SectionCard
          title={`Members — ${activeTeamData.name}`}
          subtitle={`${activeTeamData.members?.length || 0} members`}
          actions={canManageMembers ? (
            <form onSubmit={handleInvite} style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
              <label className="field" style={{ margin: 0 }}>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Email to invite"
                  style={{ width: "200px" }}
                />
              </label>
              <label className="field" style={{ margin: 0 }}>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} style={{ width: "110px" }}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="viewer">Viewer</option>
                </select>
              </label>
              <button type="submit" className="button button--solid" disabled={busy || !inviteEmail.trim()}>
                {busy ? "Sending..." : "Invite"}
              </button>
            </form>
          ) : null}
        >
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  {canManageMembers && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {(activeTeamData.members || []).map((member) => {
                  const memberUser = member.user || {};
                  return (
                    <tr key={memberUser._id || member.user}>
                      <td>{memberUser.name || "—"}</td>
                      <td>{memberUser.email || "—"}</td>
                      <td>
                        {member.role === "owner" ? (
                          <span className="badge badge--success">Owner</span>
                        ) : canManageMembers ? (
                          <label className="field" style={{ margin: 0 }}>
                            <select
                              value={member.role}
                              onChange={(e) => handleRoleChange(memberUser._id, e.target.value)}
                              style={{ fontSize: "0.8rem", padding: "4px 10px" }}
                            >
                              <option value="admin">Admin</option>
                              <option value="member">Member</option>
                              <option value="viewer">Viewer</option>
                            </select>
                          </label>
                        ) : (
                          <span className={`badge badge--${member.role === "admin" ? "warning" : "default"}`}>{member.role}</span>
                        )}
                      </td>
                      <td style={{ fontSize: "0.8rem" }}>{member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : "—"}</td>
                      {canManageMembers && (
                        <td>
                          {member.role !== "owner" && (
                            <button
                              className="button button--small button--ghost"
                              style={{ color: "var(--color-danger)" }}
                              onClick={() => handleRemoveMember(memberUser._id)}
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pending Invites */}
          {canManageMembers && activeTeamData.invites?.length > 0 && (
            <div style={{ marginTop: "16px" }}>
              <h4 style={{ marginBottom: "8px" }}>Pending Invites</h4>
              {activeTeamData.invites.map((inv) => (
                <div key={inv._id} style={{ display: "flex", gap: "12px", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--color-border)" }}>
                  <span>{inv.email}</span>
                  <span className="badge badge--warning">{inv.role}</span>
                  <small style={{ color: "var(--color-text-muted)", marginLeft: "auto" }}>
                    Expires {new Date(inv.expiresAt).toLocaleDateString()}
                  </small>
                  <button
                    className="button button--small button--ghost"
                    style={{ color: "var(--color-danger)" }}
                    onClick={async () => {
                      try {
                        await api.revokeTeamInvite(activeTeamData._id, inv._id, token);
                        setMessage("Invite revoked.");
                        loadTeams();
                      } catch (err) {
                        setMessage(err.message);
                      }
                    }}
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
        );
      })()}
    </div>
  );
}
