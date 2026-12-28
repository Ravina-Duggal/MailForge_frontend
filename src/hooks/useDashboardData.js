import { useEffect, useEffectEvent, useState } from "react";

import { api } from "../lib/api.js";

const initialData = {
  smtpProfiles: [],
  templates: [],
  recipientLists: [],
  resumes: [],
  providerConnections: [],
  campaigns: [],
  analytics: null,
  domains: [],
  senderEmails: []
};

export function useDashboardData(token) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useEffectEvent(async ({ silent = false, filters = {} } = {}) => {
    if (!token) {
      setData(initialData);
      return;
    }

    if (!silent) {
      setLoading(true);
    }

    try {
      const [
        smtpProfiles,
        templates,
        recipientLists,
        resumes,
        providerConnections,
        campaigns,
        analytics,
        domains,
        senderEmails
      ] = await Promise.all([
        api.listSmtpProfiles(token),
        api.listTemplates(token),
        api.listRecipientLists(token),
        api.listResumes(token),
        api.listProviderConnections(token),
        api.listCampaigns(token, filters),
        api.getAnalytics(token),
        api.listDomains(token),
        api.listSenderEmails(token)
      ]);

      setData({
        smtpProfiles: smtpProfiles.items || [],
        templates: templates.items || [],
        recipientLists: recipientLists.items || [],
        resumes: resumes.items || [],
        providerConnections: providerConnections.items || [],
        campaigns: campaigns.items || [],
        analytics,
        domains: domains.items || [],
        senderEmails: senderEmails.items || []
      });
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  });

  useEffect(() => {
    if (!token) {
      setData(initialData);
      return undefined;
    }

    loadDashboard();
    const intervalId = setInterval(() => {
      loadDashboard({ silent: true });
    }, 30000);

    return () => {
      clearInterval(intervalId);
    };
  }, [token]);

  return {
    data,
    loading,
    error,
    refresh: loadDashboard,
    setData
  };
}
