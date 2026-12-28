const API_BASE = import.meta.env.VITE_API_BASE || "/api";

async function request(path, options = {}, token) {
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  if (options.expect === "blob") {
    if (!response.ok) {
      throw new Error("Unable to download file.");
    }

    return response.blob();
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      window.dispatchEvent(new CustomEvent("auth:unauthorized", { detail: payload }));
    }
    const error = new Error(payload.message || "Request failed.");
    error.status = response.status;
    error.upgradeRequired = payload.upgradeRequired || false;
    error.feature = payload.feature || "";
    throw error;
  }

  return payload;
}

export const api = {
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  googleLogin: (payload) =>
    request("/auth/google", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  forgotPassword: (payload) =>
    request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  resetPassword: (payload) =>
    request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  me: (token) => request("/auth/me", {}, token),
  listSmtpProfiles: (token) => request("/smtp-profiles", {}, token),
  createSmtpProfile: (payload, token) =>
    request(
      "/smtp-profiles",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  updateSmtpProfile: (id, payload, token) =>
    request(
      `/smtp-profiles/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload)
      },
      token
    ),
  deleteSmtpProfile: (id, token) =>
    request(
      `/smtp-profiles/${id}`,
      {
        method: "DELETE"
      },
      token
    ),
  listTemplates: (token) => request("/templates", {}, token),
  createTemplate: (payload, token) =>
    request(
      "/templates",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  updateTemplate: (id, payload, token) =>
    request(
      `/templates/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload)
      },
      token
    ),
  deleteTemplate: (id, token) =>
    request(
      `/templates/${id}`,
      {
        method: "DELETE"
      },
      token
    ),
  listRecipientLists: (token) => request("/recipient-lists", {}, token),
  createRecipientList: (payload, token) =>
    request(
      "/recipient-lists",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  updateRecipientList: (id, payload, token) =>
    request(
      `/recipient-lists/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload)
      },
      token
    ),
  deleteRecipientList: (id, token) =>
    request(
      `/recipient-lists/${id}`,
      {
        method: "DELETE"
      },
      token
    ),
  listResumes: (token) => request("/resumes", {}, token),
  uploadResume: (payload, token) =>
    request(
      "/resumes",
      {
        method: "POST",
        body: payload
      },
      token
    ),
  deleteResume: (id, token) =>
    request(
      `/resumes/${id}`,
      {
        method: "DELETE"
      },
      token
    ),
  listProviderConnections: (token) => request("/provider-connections", {}, token),
  createProviderConnection: (payload, token) =>
    request(
      "/provider-connections",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  updateProviderConnection: (id, payload, token) =>
    request(
      `/provider-connections/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload)
      },
      token
    ),
  deleteProviderConnection: (id, token) =>
    request(
      `/provider-connections/${id}`,
      {
        method: "DELETE"
      },
      token
    ),
  listCampaigns: (token, params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.archived) query.set("archived", "true");
    return request(`/campaigns?${query.toString()}`, {}, token);
  },
  getCampaign: (id, token) => request(`/campaigns/${id}`, {}, token),
  archiveCampaign: (id, token) =>
    request(
      `/campaigns/${id}/archive`,
      {
        method: "POST"
      },
      token
    ),
  unarchiveCampaign: (id, token) =>
    request(
      `/campaigns/${id}/unarchive`,
      {
        method: "POST"
      },
      token
    ),
  deleteCampaign: (id, token) =>
    request(
      `/campaigns/${id}`,
      {
        method: "DELETE"
      },
      token
    ),
  validateContent: (payload, token) =>
    request(
      "/campaigns/validate-content",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  previewCampaign: (payload, token) =>
    request(
      "/campaigns/preview",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  detectDuplicates: (payload, token) =>
    request(
      "/campaigns/duplicate-check",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  validateRecipients: (payload, token) =>
    request(
      "/campaigns/validate-recipients",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  createCampaign: (payload, token) =>
    request(
      "/campaigns",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  pauseCampaign: (id, token) =>
    request(
      `/campaigns/${id}/pause`,
      {
        method: "POST"
      },
      token
    ),
  resumeCampaign: (id, token) =>
    request(
      `/campaigns/${id}/resume`,
      {
        method: "POST"
      },
      token
    ),
  stopCampaign: (id, token) =>
    request(
      `/campaigns/${id}/stop`,
      {
        method: "POST"
      },
      token
    ),
  retryFailedCampaign: (id, token) =>
    request(
      `/campaigns/${id}/retry-failed`,
      {
        method: "POST"
      },
      token
    ),
  exportCampaign: (id, token, query = "") =>
    request(
      `/campaigns/${id}/export${query}`,
      {
        expect: "blob"
      },
      token
    ),
  getAnalytics: (token) => request("/analytics", {}, token),
  createOrder: (payload, token) =>
    request(
      "/payments/create-order",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  verifyPayment: (payload, token) =>
    request(
      "/payments/verify-payment",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),
  getPaymentHistory: (token) => request("/payments/history", {}, token),
  sendCertificates: (payload, token) =>
    request(
      "/certificates/send",
      {
        method: "POST",
        body: JSON.stringify(payload)
      },
      token
    ),

  // --- Domain Verification ---
  listDomains: (token) => request("/domains", {}, token),
  addDomain: (payload, token) =>
    request("/domains", { method: "POST", body: JSON.stringify(payload) }, token),
  checkDomainDns: (id, token) =>
    request(`/domains/${id}/check`, { method: "POST" }, token),
  deleteDomain: (id, token) =>
    request(`/domains/${id}`, { method: "DELETE" }, token),

  // --- Sender Email Verification ---
  listSenderEmails: (token) => request("/sender-emails", {}, token),
  addSenderEmail: (payload, token) =>
    request("/sender-emails", { method: "POST", body: JSON.stringify(payload) }, token),
  resendSenderEmailVerification: (id, token) =>
    request(`/sender-emails/${id}/resend`, { method: "POST" }, token),
  updateSenderEmail: (id, payload, token) =>
    request(`/sender-emails/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, token),
  configureSenderSmtp: (id, payload, token) =>
    request(`/sender-emails/${id}/smtp`, { method: "PUT", body: JSON.stringify(payload) }, token),
  connectSenderGoogle: (id, token) =>
    request(`/sender-emails/${id}/connect-google`, {}, token),
  deleteSenderEmail: (id, token) =>
    request(`/sender-emails/${id}`, { method: "DELETE" }, token),

  // --- SMTP Test Connection ---
  testSmtpProfile: (id, token) =>
    request(`/smtp-profiles/${id}/test`, { method: "POST" }, token),
  testSmtpCredentials: (payload, token) =>
    request("/smtp-profiles/test-credentials", { method: "POST", body: JSON.stringify(payload) }, token),

  // --- Suppression List ---
  listSuppressions: (token, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/suppressions?${query}`, {}, token);
  },
  addSuppression: (payload, token) =>
    request("/suppressions", { method: "POST", body: JSON.stringify(payload) }, token),
  bulkAddSuppressions: (payload, token) =>
    request("/suppressions/bulk", { method: "POST", body: JSON.stringify(payload) }, token),
  checkSuppression: (email, token) =>
    request(`/suppressions/check/${encodeURIComponent(email)}`, {}, token),
  removeSuppression: (id, token) =>
    request(`/suppressions/${id}`, { method: "DELETE" }, token),

  // --- Deliverability ---
  getDeliverabilityOverview: (token) => request("/deliverability/overview", {}, token),
  getInboxHealth: (token) => request("/deliverability/inbox-health", {}, token),
  getISPStats: (token) => request("/deliverability/isp-stats", {}, token),
  pauseInbox: (id, payload, token) =>
    request(`/deliverability/inbox/${id}/pause`, { method: "POST", body: JSON.stringify(payload || {}) }, token),
  resumeInbox: (id, token) =>
    request(`/deliverability/inbox/${id}/resume`, { method: "POST" }, token),
  checkBlacklist: (payload, token) =>
    request("/deliverability/blacklist-check", { method: "POST", body: JSON.stringify(payload) }, token),
  getDomainReputation: (domain, token) =>
    request(`/deliverability/domain/${encodeURIComponent(domain)}/reputation`, {}, token),

  // --- Warmup ---
  listWarmupAccounts: (token) => request("/warmup", {}, token),
  startWarmup: (payload, token) =>
    request("/warmup", { method: "POST", body: JSON.stringify(payload) }, token),
  pauseWarmup: (id, token) =>
    request(`/warmup/${id}/pause`, { method: "POST" }, token),
  resumeWarmup: (id, token) =>
    request(`/warmup/${id}/resume`, { method: "POST" }, token),

  // --- AI ---
  generateSubjects: (payload, token) =>
    request("/ai/subjects", { method: "POST", body: JSON.stringify(payload) }, token),
  generateEmailBody: (payload, token) =>
    request("/ai/email-body", { method: "POST", body: JSON.stringify(payload) }, token),
  generateReplySuggestions: (payload, token) =>
    request("/ai/reply-suggestions", { method: "POST", body: JSON.stringify(payload) }, token),
  personalizeEmail: (payload, token) =>
    request("/ai/personalize", { method: "POST", body: JSON.stringify(payload) }, token),
  predictVariants: (payload, token) =>
    request("/ai/predict-variants", { method: "POST", body: JSON.stringify(payload) }, token),


  // --- Teams ---
  listTeams: (token) => request("/teams", {}, token),
  createTeam: (payload, token) =>
    request("/teams", { method: "POST", body: JSON.stringify(payload) }, token),
  getTeam: (id, token) => request(`/teams/${id}`, {}, token),
  updateTeam: (id, payload, token) =>
    request(`/teams/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, token),
  inviteTeamMember: (teamId, payload, token) =>
    request(`/teams/${teamId}/invite`, { method: "POST", body: JSON.stringify(payload) }, token),
  acceptTeamInvite: (payload, token) =>
    request("/teams/accept-invite", { method: "POST", body: JSON.stringify(payload) }, token),
  updateMemberRole: (teamId, userId, payload, token) =>
    request(`/teams/${teamId}/members/${userId}/role`, { method: "PATCH", body: JSON.stringify(payload) }, token),
  removeTeamMember: (teamId, userId, token) =>
    request(`/teams/${teamId}/members/${userId}`, { method: "DELETE" }, token),
  revokeTeamInvite: (teamId, inviteId, token) =>
    request(`/teams/${teamId}/invites/${inviteId}`, { method: "DELETE" }, token),
  switchTeam: (teamId, token) =>
    request(`/teams/${teamId}/switch`, { method: "POST" }, token),

  // --- Microsoft OAuth ---
  microsoftLogin: (payload) =>
    request("/auth/microsoft", { method: "POST", body: JSON.stringify(payload) }),

  // --- A/B Test Results ---
  getAbTestResults: (campaignId, token) =>
    request(`/campaigns/${campaignId}/ab-results`, {}, token),

  // --- Admin ---
  adminOverview: (token) => request("/admin/overview", {}, token),
  adminUsers: (token, search = "") => request(`/admin/users?search=${encodeURIComponent(search)}`, {}, token),
  adminUserDetail: (id, token) => request(`/admin/users/${id}`, {}, token),
  adminUpdateUser: (id, payload, token) => request(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, token),
  adminDeleteUser: (id, token) => request(`/admin/users/${id}`, { method: "DELETE" }, token),
  adminRevenue: (token) => request("/admin/revenue", {}, token),
  adminCampaigns: (token) => request("/admin/campaigns", {}, token),
  adminPauseCampaign: (id, token) => request(`/admin/campaigns/${id}/pause`, { method: "POST" }, token),
  adminStopCampaign: (id, token) => request(`/admin/campaigns/${id}/stop`, { method: "POST" }, token),
  adminSystemHealth: (token) => request("/admin/system-health", {}, token),

  // --- Support Tickets ---
  listTickets: (token) => request("/support/tickets", {}, token),
  createTicket: (payload, token) => request("/support/tickets", { method: "POST", body: JSON.stringify(payload) }, token),
  replyToTicket: (id, payload, token) => request(`/support/tickets/${id}/reply`, { method: "POST", body: JSON.stringify(payload) }, token),
  submitPublicContact: (payload) => request("/support/public-contact", { method: "POST", body: JSON.stringify(payload) }),
  
  // Admin support
  adminListTickets: (token, status = "") => request(`/support/admin/tickets${status ? `?status=${status}` : ""}`, {}, token),
  adminGetTicket: (id, token) => request(`/support/admin/tickets/${id}`, {}, token),
  adminReplyTicket: (id, payload, token) => request(`/support/admin/tickets/${id}/reply`, { method: "POST", body: JSON.stringify(payload) }, token),
  adminUpdateTicket: (id, payload, token) =>
    request(`/support/admin/tickets/${id}/status`, { method: "POST", body: JSON.stringify(payload) }, token),
  adminListContacts: (token, search = "") =>
    request(`/support/admin/contacts${search ? `?search=${encodeURIComponent(search)}` : ""}`, {}, token),
  adminDeleteContact: (id, token) =>
    request(`/support/admin/contacts/${id}`, { method: "DELETE" }, token),

  // --- Secure Connections ---
  createConnection: (payload, token) =>
    request("/connections", { method: "POST", body: JSON.stringify(payload) }, token),
  joinConnection: (codeOrLink, token) =>
    request("/connections/join", { method: "POST", body: JSON.stringify({ codeOrLink }) }, token),
  getConnection: (code, token) => 
    request(`/connections/${code}`, {}, token),
  leaveConnection: (code, token) =>
    request(`/connections/${code}/leave`, { method: "POST" }, token),
  getConnectionMessages: (code, token) =>
    request(`/connections/${code}/messages`, {}, token),
  uploadConnectionFile: (code, file, token) => {
    const formData = new FormData();
    formData.append("file", file);
    return request(`/connections/${code}/files`, { method: "POST", body: formData }, token);
  },

  // --- User Profile & Resume Intelligence ---
  getUserProfile: (token) => request("/user/profile", {}, token),
  updateUserProfile: (payload, token) =>
    request("/user/profile", { method: "PUT", body: JSON.stringify(payload) }, token),
  parseResumeForProfile: (file, token) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/user/profile/parse-resume", { method: "POST", body: formData }, token);
  }
};

