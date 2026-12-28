import { startTransition, useCallback, useEffect, useState } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";

import { api } from "./lib/api.js";
import { startAppTour } from "./lib/tour.js";
import { useSocket } from "./hooks/useSocket.js";
import { LandingPage } from "./components/landing/LandingPage.jsx";
import { AuthScreen } from "./components/auth/AuthScreen.jsx";
import { ResetPasswordScreen } from "./components/auth/ResetPasswordScreen.jsx";
import { AppShell } from "./components/layout/AppShell.jsx";
import { useDashboardData } from "./hooks/useDashboardData.js";
import { UpgradeModal } from "./components/common/UpgradeModal.jsx";
import { CampaignComposer } from "./components/forms/CampaignComposer.jsx";
import { ResourcesPanel } from "./components/forms/ResourcesPanel.jsx";
import { ProfilePanel } from "./components/profile/ProfilePanel.jsx";
import { CampaignsPanel } from "./components/campaigns/CampaignsPanel.jsx";
import { AnalyticsPanel } from "./components/campaigns/AnalyticsPanel.jsx";
import { DocsPanel } from "./components/docs/DocsPanel.jsx";
import { SubscriptionPage } from "./components/subscription/SubscriptionPage.jsx";
import { SupportPage } from "./components/support/SupportPage.jsx";
import { CertificateGenerator } from "./components/certificates/CertificateGenerator.jsx";
import { SenderVerificationPanel } from "./components/verification/SenderVerificationPanel.jsx";
import { DomainVerificationPanel } from "./components/verification/DomainVerificationPanel.jsx";
import { SecureSharePanel } from "./components/secure-share/SecureSharePanel.jsx";
import { DeliverabilityPanel } from "./components/deliverability/DeliverabilityPanel.jsx";
import { WarmupPanel } from "./components/warmup/WarmupPanel.jsx";
import { TeamPanel } from "./components/team/TeamPanel.jsx";
import { AdminPanel } from "./components/admin/AdminPanel.jsx";
import PrivacyPolicy from "./components/legal/PrivacyPolicy.jsx";
import TermsOfService from "./components/legal/TermsOfService.jsx";
import ContactPage from "./components/legal/ContactPage.jsx";

const SESSION_STORAGE_KEY = "hi-hr-session";

function loadStoredSession() {
  try {
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return rawSession ? JSON.parse(rawSession) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(loadStoredSession);
  console.log("App Session:", session);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const navigate = useNavigate();
  const location = useLocation();

  // Active tab is derived from path name
  let activeTab = "compose";
  if (location.pathname.startsWith("/dashboard/")) {
    activeTab = location.pathname.substring("/dashboard/".length);
  } else if (location.pathname.startsWith("/admin/dashboard")) {
    activeTab = "admin";
  }

  const setActiveTab = (tab) => {
    if (tab === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate(`/dashboard/${tab}`);
    }
  };

  // Redirect root path to active default /dashboard/compose when logged in
  useEffect(() => {
    if (session?.token && (location.pathname === "/" || location.pathname === "/login" || location.pathname === "/dashboard" || location.pathname === "/dashboard/")) {
      navigate("/dashboard/compose", { replace: true });
    }
  }, [session, location.pathname, navigate]);

  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [authPending, setAuthPending] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [campaignFilters, setCampaignFilters] = useState({ search: "", archived: false });

  const handleStartTour = useCallback(() => {
    startAppTour(setActiveTab);
  }, []);

  const { data, loading, error: dashboardError, refresh } = useDashboardData(session?.token);

  // Real-time campaign updates via WebSocket (debounced)
  const refreshTimeoutRef = { current: null };
  useSocket(session?.user?.id, () => {
    if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    refreshTimeoutRef.current = setTimeout(() => {
      startTransition(() => {
        refresh({ silent: true });
        handleRefreshUser();
      });
    }, 2000);
  });

  useEffect(() => {
    refresh({ filters: campaignFilters, silent: true });
  }, [campaignFilters]);

  useEffect(() => {
    if (session) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, [session]);

  // Automatically log out when token expires or user is not found in DB
  useEffect(() => {
    const handleUnauthorized = () => {
      setSession(null);
      setSelectedCampaignId("");
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      navigate("/login", { replace: true });
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [navigate]);

  useEffect(() => {
    if (data.campaigns.length > 0 && !selectedCampaignId) {
      setSelectedCampaignId(data.campaigns[0]._id);
    }
  }, [data.campaigns, selectedCampaignId]);

  // Auto-start tour for first-time users after login
  useEffect(() => {
    if (session?.token) {
      const hasSeen = localStorage.getItem("hi-hr-tour-seen");
      if (!hasSeen) {
        const timer = setTimeout(() => handleStartTour(), 900);
        return () => clearTimeout(timer);
      }
    }
  }, [session?.token, handleStartTour]);

  // Refresh user data on page load to get fresh emailsSent count
  useEffect(() => {
    if (session?.token) {
      handleRefreshUser();
    }
  }, [session?.token]);

  async function handleAuthenticate(mode, payload) {
    setAuthPending(true);
    setError("");

    try {
      if (mode === "forgot") {
        await api.forgotPassword(payload);
        return;
      }
      let response;
      if (mode === "google") {
        response = await api.googleLogin(payload);
      } else if (mode === "microsoft") {
        response = await api.microsoftLogin(payload);
      } else if (mode === "login") {
        response = await api.login(payload);
      } else {
        response = await api.register(payload);
      }
      setSession(response);
    } catch (authError) {
      setError(authError.message);
    } finally {
      setAuthPending(false);
    }
  }

  const [upgradeModal, setUpgradeModal] = useState(null);

  async function runAndRefresh(task, successMessage) {
    setMessage("");
    setError("");

    try {
      const result = await task();
      if (successMessage) {
        setMessage(successMessage);
      }
      startTransition(() => {
        refresh();
      });
      return result;
    } catch (taskError) {
      if (taskError.upgradeRequired || taskError.status === 402) {
        setUpgradeModal({ message: taskError.message, feature: taskError.feature });
        return;
      }
      setError(taskError.message);
      throw taskError;
    }
  }

  async function handleRefreshUser() {
    try {
      const response = await api.me(session.token);
      if (JSON.stringify(session.user) !== JSON.stringify(response.user)) {
        const updated = { ...session, user: response.user };
        setSession(updated);
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (err) {
      console.error("Failed to refresh user:", err);
    }
  }

  async function handleExportCampaign(campaignId, campaignName) {
    try {
      const csvBlob = await api.exportCampaign(campaignId, session.token);
      const downloadUrl = URL.createObjectURL(csvBlob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = `${campaignName}-results.csv`;
      anchor.click();
      URL.revokeObjectURL(downloadUrl);
    } catch (downloadError) {
      setError(downloadError.message);
    }
  }

  const resetMatch = window.location.pathname.match(/\/reset-password\/(.+)/);
  const resetToken = resetMatch ? resetMatch[1] : null;

  const inviteMatch = window.location.pathname.match(/\/invite\/(.+)/);
  const inviteToken = inviteMatch ? inviteMatch[1] : null;

  if (resetToken) {
    return (
      <ResetPasswordScreen 
        token={resetToken} 
        onComplete={() => window.location.href = "/"} 
      />
    );
  }

  // Handle team invite acceptance (requires login first)
  if (inviteToken && session?.token) {
    (async () => {
      try {
        await api.acceptTeamInvite({ token: inviteToken }, session.token);
        window.location.href = "/";
      } catch (err) {
        console.error("Failed to accept invite:", err);
        window.location.href = "/";
      }
    })();
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <p>Accepting team invite...</p>
      </div>
    );
  }

  if (!session?.token) {
    return (
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <Routes>
          <Route path="/" element={<LandingPage onGetStarted={() => navigate("/login")} theme={theme} onToggleTheme={() => setTheme((t) => t === "light" ? "dark" : "light")} />} />
          <Route path="/login" element={<AuthScreen onAuthenticate={handleAuthenticate} pending={authPending} error={error} />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GoogleOAuthProvider>
    );
  }

  return (
    <>
    <AppShell
      user={session.user}
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      onStartTour={handleStartTour}
      theme={theme}
      onToggleTheme={() => setTheme((t) => t === "light" ? "dark" : "light")}
      onLogout={() => {
        setSession(null);
        setSelectedCampaignId("");
        navigate("/", { replace: true });
      }}
    >
      <div className="page-centered">
        {/* Status messages */}
        <div className="page-header__status" style={{ marginBottom: message || error || dashboardError ? "12px" : "0" }}>
          {loading ? <span className="message">Refreshing data...</span> : null}
          {message ? <span className="message message--success">{message}</span> : null}
          {error || dashboardError ? (
            <span className="message message--error">{error || dashboardError}</span>
          ) : null}
        </div>

        <Routes>
          <Route path="/dashboard/compose" element={
            <CampaignComposer
              templates={data?.templates}
              smtpProfiles={data?.smtpProfiles}
              recipientLists={data?.recipientLists}
              resumes={data?.resumes}
              providerConnections={data?.providerConnections}
              senderEmails={data?.senderEmails}
              user={session.user}
              token={session.token}
              onPreview={(payload) => api.previewCampaign(payload, session.token)}
              onDetectDuplicates={(payload) => api.detectDuplicates(payload, session.token)}
              onValidateContent={(payload) => api.validateContent(payload, session.token)}
              onConnectGoogle={async (id) => {
                const result = await api.connectSenderGoogle(id, session.token);
                window.location.href = result.authUrl;
              }}
              onUpgrade={() => setActiveTab("subscription")}
              onCreateCampaign={(payload) =>
                runAndRefresh(async () => {
                  const response = await api.createCampaign(payload, session.token);
                  setActiveTab("campaigns");
                  setSelectedCampaignId(response.item._id);
                  return response;
                }, "Campaign queued successfully.")
              }
            />
          } />

          <Route path="/dashboard/resources" element={
            <ResourcesPanel
              smtpProfiles={data?.smtpProfiles}
              templates={data?.templates}
              recipientLists={data?.recipientLists}
              resumes={data?.resumes}
              providerConnections={data?.providerConnections}
              onCreateSmtpProfile={(payload) => runAndRefresh(() => api.createSmtpProfile(payload, session.token), "SMTP profile saved.")}
              onUpdateSmtpProfile={(id, payload) => runAndRefresh(() => api.updateSmtpProfile(id, payload, session.token), "SMTP profile updated.")}
              onDeleteSmtpProfile={(id) => runAndRefresh(() => api.deleteSmtpProfile(id, session.token), "SMTP profile deleted.")}
              onCreateTemplate={(payload) => runAndRefresh(() => api.createTemplate(payload, session.token), "Template saved.")}
              onUpdateTemplate={(id, payload) => runAndRefresh(() => api.updateTemplate(id, payload, session.token), "Template updated.")}
              onDeleteTemplate={(id) => runAndRefresh(() => api.deleteTemplate(id, session.token), "Template deleted.")}
              onCreateRecipientList={(payload) => runAndRefresh(() => api.createRecipientList(payload, session.token), "Recipient list saved.")}
              onUpdateRecipientList={(id, payload) => runAndRefresh(() => api.updateRecipientList(id, payload, session.token), "Recipient list updated.")}
              onDeleteRecipientList={(id) => runAndRefresh(() => api.deleteRecipientList(id, session.token), "Recipient list deleted.")}
              onUploadResume={(formData) => runAndRefresh(() => api.uploadResume(formData, session.token), "Resume uploaded.")}
              onDeleteResume={(id) => runAndRefresh(() => api.deleteResume(id, session.token), "Resume deleted.")}
              onCreateProviderConnection={(payload) => runAndRefresh(() => api.createProviderConnection(payload, session.token), "Provider connection saved.")}
              onUpdateProviderConnection={(id, payload) => runAndRefresh(() => api.updateProviderConnection(id, payload, session.token), "Provider connection updated.")}
              onDeleteProviderConnection={(id) => runAndRefresh(() => api.deleteProviderConnection(id, session.token), "Provider connection deleted.")}
              user={session.user}
            />
          } />

          <Route path="/dashboard/campaigns" element={
            <CampaignsPanel
              campaigns={data?.campaigns}
              selectedCampaignId={selectedCampaignId}
              filters={campaignFilters}
              token={session.token}
              onChangeFilters={setCampaignFilters}
              onSelectCampaign={setSelectedCampaignId}
              onPauseCampaign={(id) => runAndRefresh(() => api.pauseCampaign(id, session.token), "Campaign paused.")}
              onResumeCampaign={(id) => runAndRefresh(() => api.resumeCampaign(id, session.token), "Campaign resumed.")}
              onStopCampaign={(id) => runAndRefresh(() => api.stopCampaign(id, session.token), "Campaign stopped.")}
              onRetryCampaign={(id) => runAndRefresh(() => api.retryFailedCampaign(id, session.token), "Retrying failures.")}
              onArchiveCampaign={(id) => runAndRefresh(() => api.archiveCampaign(id, session.token), "Campaign archived.")}
              onUnarchiveCampaign={(id) => runAndRefresh(() => api.unarchiveCampaign(id, session.token), "Campaign unarchived.")}
              onDeleteCampaign={(id) => runAndRefresh(() => api.deleteCampaign(id, session.token), "Campaign deleted.")}
              onExportCampaign={(id, name, status = null) => {
                const query = status ? `?status=${status}` : "";
                api.exportCampaign(id, session.token, query).then(blob => {
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  const suffix = status ? `-${status}` : "-results";
                  a.download = `${name}${suffix}.csv`;
                  a.click();
                });
              }}
            />
          } />

          <Route path="/dashboard/analytics" element={<AnalyticsPanel analytics={data?.analytics} campaigns={data?.campaigns} />} />
          <Route path="/dashboard/deliverability" element={<DeliverabilityPanel token={session.token} />} />
          <Route path="/dashboard/warmup" element={<WarmupPanel token={session.token} smtpProfiles={data?.smtpProfiles} />} />
          
          <Route path="/dashboard/verification" element={
            <div className="page-grid">
              <SenderVerificationPanel
                senderEmails={data?.senderEmails}
                token={session.token}
                onAdd={(payload) => runAndRefresh(() => api.addSenderEmail(payload, session.token), "")}
                onResend={(id) => runAndRefresh(() => api.resendSenderEmailVerification(id, session.token), "")}
                onDelete={(id) => runAndRefresh(() => api.deleteSenderEmail(id, session.token), "Sender email removed.")}
                onConnectGoogle={async (id) => {
                  const result = await api.connectSenderGoogle(id, session.token);
                  window.location.href = result.authUrl;
                }}
              />
              <DomainVerificationPanel
                domains={data?.domains}
                onAdd={(payload) => runAndRefresh(() => api.addDomain(payload, session.token), "")}
                onCheck={async (id) => {
                  const result = await api.checkDomainDns(id, session.token);
                  startTransition(() => { refresh(); });
                  return result;
                }}
                onDelete={(id) => runAndRefresh(() => api.deleteDomain(id, session.token), "Domain removed.")}
              />
            </div>
          } />

          <Route path="/dashboard/secure_share" element={<SecureSharePanel session={session} />} />
          <Route path="/dashboard/profile" element={<ProfilePanel user={session.user} token={session.token} onUserUpdate={handleRefreshUser} />} />
          <Route path="/dashboard/team" element={<TeamPanel token={session.token} user={session.user} onRefreshUser={handleRefreshUser} />} />
          <Route path="/dashboard/subscription" element={<SubscriptionPage user={session.user} token={session.token} onRefreshUser={handleRefreshUser} />} />
          <Route path="/dashboard/support" element={<SupportPage token={session.token} />} />
          <Route path="/dashboard/documentation" element={<DocsPanel />} />
          <Route path="/dashboard/certificates" element={<CertificateGenerator user={session.user} token={session.token} />} />
          
          {session.user?.isAdmin && <Route path="/admin/dashboard" element={<AdminPanel token={session.token} />} />}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/dashboard/compose" replace />} />
        </Routes>
      </div>
    </AppShell>

    {upgradeModal && (
      <UpgradeModal
        message={upgradeModal.message}
        feature={upgradeModal.feature}
        onClose={() => setUpgradeModal(null)}
        onUpgrade={() => { setUpgradeModal(null); setActiveTab("subscription"); }}
      />
    )}
    </>
  );
}

