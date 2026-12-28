import React, { useState } from "react";
import { Menu, X, MapPin, PenTool, FolderOpen, Send, BarChart3, Shield, Flame, CheckCircle, Users, Link2, Award, CreditCard, HelpCircle, BookOpen, Sun, Moon, User } from "lucide-react";

import logoDark from "../../../assets/logo-dark.png";
import logoLight from "../../../assets/logo-light.png";

import { NavLink, Link } from "react-router-dom";

const tabs = [
  { id: "compose", label: "Compose", icon: PenTool },
  { id: "profile", label: "My Profile", icon: User },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "resources", label: "Resources", icon: FolderOpen },
  { id: "campaigns", label: "Campaigns", icon: Send },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "deliverability", label: "Deliverability", icon: Shield },
  { id: "warmup", label: "Warmup", icon: Flame },
  { id: "verification", label: "Verification", icon: CheckCircle },
  { id: "team", label: "Team", icon: Users },
  { id: "secure_share", label: "Secure Share", icon: Link2 },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "support", label: "Support", icon: HelpCircle },
  { id: "documentation", label: "Documentation", icon: BookOpen }
];

export function AppShell({ user, activeTab, onChangeTab, onLogout, onStartTour, theme, onToggleTheme, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleTabClick = (id) => {
    onChangeTab(id);
    setIsSidebarOpen(false); // Close sidebar on mobile after clicking
  };

  const currentLogo = theme === "dark" ? logoDark : logoLight;

  return (
    <div className="app-shell">
      {/* Mobile Header with Hamburger */}
      <div className="mobile-header">
        <button
          onClick={() => setIsSidebarOpen(true)}
          style={{ background: "transparent", border: "none", color: "#132238" }}
        >
          <Menu size={24} />
        </button>
        {/* <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <img src={currentLogo} alt="MailForge Logo" style={{ height: "36px" }} />
        </div> */}
        <Link to="/dashboard/compose" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none", color: "inherit" }}>
          <span style={{ fontWeight: "800", fontSize: "1.15rem", letterSpacing: "-0.3px", color: "var(--color-text)" }}>MailForge</span>
        </Link>
      </div>

      {/* Overlay for mobile sidebar */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? "sidebar-overlay--open" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside className={`sidebar ${isSidebarOpen ? "sidebar--open" : ""}`}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "8px 6px 20px 6px", position: "relative" }}>
          <Link
            to="/dashboard/compose"
            id="tour-sidebar-brand"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
              color: "inherit"
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, var(--color-primary) 0%, #e67e22 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                boxShadow: "0 4px 12px rgba(185, 107, 49, 0.25)"
              }}
            >
              <Send size={18} />
            </div>
            <div>
              <div style={{ fontWeight: "800", fontSize: "1.25rem", letterSpacing: "-0.5px", lineHeight: "1.1", color: "var(--color-text)" }}>
                MailForge
              </div>
              <div style={{ fontSize: "0.68rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1.2px", color: "var(--color-primary)", marginTop: "2px" }}>
                Outreach OS
              </div>
            </div>
          </Link>
          {/* Close button inside sidebar on mobile */}
          <button
            className="mobile-only-close"
            style={{ display: isSidebarOpen ? "block" : "none", background: "transparent", border: "none", color: "var(--color-text)", cursor: "pointer" }}
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="nav">
          {tabs
            .filter((tab) => !(tab.id === "subscription" && (user?.bypassPaidLimits || user?.subscription?.plan === "enterprise")))
            .map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  to={`/dashboard/${tab.id}`}
                  key={tab.id}
                  id={`tour-nav-${tab.id}`}
                  className={({ isActive }) => isActive ? "nav__button nav__button--active" : "nav__button"}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Icon size={16} />
                  {tab.label}
                </NavLink>
              );
            })}
          {user.isAdmin ? (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) => isActive ? "nav__button nav__button--active" : "nav__button"}
              onClick={() => setIsSidebarOpen(false)}
              style={{ borderTop: "1px solid var(--color-border)", marginTop: "8px", paddingTop: "12px" }}
            >
              <Shield size={16} />
              Admin
            </NavLink>
          ) : null}
        </nav>

        <div className="sidebar__footer">
          {(!user.subscription || user.subscription.plan === "none") && (
            <Link
              to="/dashboard/subscription"
              id="tour-upgrade-btn"
              className="button button--solid"
              style={{ width: "100%", marginBottom: "16px ", display: "block", textAlign: "center", textDecoration: "none" }}
              onClick={() => setIsSidebarOpen(false)}
            >
              Upgrade Now
            </Link>
          )}
          <Link
            to="/dashboard/profile"
            className="user-profile"
            id="tour-user-profile"
            style={{ textDecoration: "none", color: "inherit", display: "block", cursor: "pointer" }}
            onClick={() => setIsSidebarOpen(false)}
            title="Manage Your Profile & Outreach Identity"
          >
            <div className="user-profile__name-row">
              <strong className="user-profile__name">{user.name}</strong>
              {user.subscription && user.subscription.plan !== "none" ? (
                <span className={`plan-badge plan-badge--${user.subscription.plan}`}>
                  {user.subscription.plan === "standard" ? "PRO" : user.subscription.plan}
                </span>
              ) : null}
            </div>
            <span className="user-profile__email">{user.email}</span>
            <div className="usage-indicator" style={{ marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Email Usage</span>
                <span style={{ fontWeight: 600 }}>
                  {user.emailsSent || 0} / {(user.emailLimit || 100) >= 1000000 ? "Unlimited" : (user.emailLimit || 100)}
                </span>
              </div>
              <div style={{ height: '4px', background: 'var(--color-border)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(100, ((user.emailsSent || 0) / (user.emailLimit || 100)) * 100)}%`,
                  background: 'var(--color-primary)',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>
          </Link>

          {/* Theme Toggle Button */}
          <button
            type="button"
            className="button button--ghost"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center", marginBottom: "8px" }}
            onClick={onToggleTheme}
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} mode`}
          >
            {theme === "light" ? (
              <>
                <Moon size={16} />
                <span>Dark Mode</span>
              </>
            ) : (
              <>
                <Sun size={16} />
                <span>Light Mode</span>
              </>
            )}
          </button>

          {/* Tour trigger button */}
          <button
            id="tour-start-btn"
            type="button"
            className="button button--ghost"
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "8px", justifyContent: "center" }}
            onClick={onStartTour}
            title="Take a guided tour of the app"
          >
            <MapPin size={16} />
            Take a Tour
          </button>

          <button type="button" className="button button--ghost" onClick={onLogout}>
            Log Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        {(!user.subscription || user.subscription.plan === "none") && activeTab !== "subscription" && (
          <div className="top-upgrade-banner">
            <span>Free plan: {user.emailsSent || 0} of {user.emailLimit} emails used. Upgrade for unlimited sends.</span>
            <button
              type="button"
              className="button button--solid button--small"
              onClick={() => onChangeTab("subscription")}
            >
              Upgrade
            </button>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
