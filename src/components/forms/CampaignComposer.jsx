import { useDeferredValue, useEffect, useState } from "react";

import { api } from "../../lib/api.js";
import { defaultBody, defaultSubject, sampleRecipient } from "../../lib/defaults.js";
import { parseDelimitedText, parseManualRecipients } from "../../lib/recipients.js";
import { SectionCard } from "../common/SectionCard.jsx";
import { StatCard } from "../common/StatCard.jsx";
import { CustomSelect } from "../common/CustomSelect.jsx";
import { MultiSelect } from "../common/MultiSelect.jsx";
import { Tooltip } from "../common/Tooltip.jsx";
import { RichTextEditor } from "../common/RichTextEditor.jsx";
import { AISubjectGenerator } from "../ai/AISubjectGenerator.jsx";
import { AIEmailWriter } from "../ai/AIEmailWriter.jsx";
import { AIVariantPredictor } from "../ai/AIVariantPredictor.jsx";

export function CampaignComposer({
  templates,
  smtpProfiles,
  recipientLists,
  resumes,
  providerConnections,
  senderEmails = [],
  onPreview,
  onDetectDuplicates,
  onValidateContent,
  onCreateCampaign,
  onConnectGoogle,
  onUpgrade,
  user,
  token
}) {
  const [campaignName, setCampaignName] = useState("MERN Outreach Batch");
  const [subjectTemplate, setSubjectTemplate] = useState(defaultSubject);
  const [bodyTemplate, setBodyTemplate] = useState(defaultBody);
  const [templateId, setTemplateId] = useState("");
  const [senderMode, setSenderMode] = useState("verifiedEmail");
  const [senderEmailId, setSenderEmailId] = useState("");
  const [smtpProfileId, setSmtpProfileId] = useState("");
  const [providerConnectionId, setProviderConnectionId] = useState("");
  const [senderAccountIds, setSenderAccountIds] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [attachmentIds, setAttachmentIds] = useState([]);
  const [recipientSource, setRecipientSource] = useState("paste");
  const [recipientListId, setRecipientListId] = useState("");
  const [pastedRecipients, setPastedRecipients] = useState("");
  const [manualRecipients, setManualRecipients] = useState("");
  const [parsedRecipients, setParsedRecipients] = useState([]);
  const [scheduledFor, setScheduledFor] = useState("");
  const [shouldSchedule, setShouldSchedule] = useState(false);
  const [preview, setPreview] = useState(null);
  const [duplicateReport, setDuplicateReport] = useState(null);
  const [validationReport, setValidationReport] = useState(null);
  const [recipientValidation, setRecipientValidation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [oneTimeSender, setOneTimeSender] = useState({
    fromName: "",
    fromEmail: "",
    host: "",
    port: 587,
    secure: false,
    username: "",
    password: ""
  });
  const [rateLimit, setRateLimit] = useState({
    batchSize: 20,
    pauseBetweenBatchesMs: 15000,
    hourlyLimit: 80,
    humanLike: false
  });
  const [warmup, setWarmup] = useState({
    enabled: false,
    startRate: 10
  });
  const [sequences, setSequences] = useState([]);
  const [sendTimeOptimization, setSendTimeOptimization] = useState({
    enabled: false,
    timezone: "UTC",
    windowStart: 9,
    windowEnd: 17,
    sendDays: [1, 2, 3, 4, 5]
  });
  const [abTest, setAbTest] = useState({
    enabled: false,
    variants: [
      { name: "A", subjectTemplate: "", bodyTemplate: "", percentage: 50 },
      { name: "B", subjectTemplate: "", bodyTemplate: "", percentage: 50 }
    ],
    winnerCriteria: "open_rate",
    testSize: 20
  });

  const deferredRecipients = useDeferredValue(parsedRecipients);

  const [hasInitialTemplate, setHasInitialTemplate] = useState(false);

  useEffect(() => {
    if (!hasInitialTemplate && templates.length > 0) {
      const defaultTemplate = templates[0];
      setTemplateId(defaultTemplate._id);
      setSubjectTemplate(defaultTemplate.subject);
      setBodyTemplate(defaultTemplate.body);
      setHasInitialTemplate(true);
    }
  }, [templates, hasInitialTemplate]);

  useEffect(() => {
    if (!smtpProfileId && smtpProfiles.length > 0) {
      setSmtpProfileId(smtpProfiles[0].id);
    }
  }, [smtpProfiles]);

  useEffect(() => {
    if (!senderEmailId && senderEmails.length > 0) {
      const firstVerified = senderEmails.find(e => e.status === "verified");
      if (firstVerified) {
        setSenderEmailId(firstVerified.id);
      }
    }
  }, [senderEmails]);

  useEffect(() => {
    if (!resumeId && resumes.length > 0) {
      setResumeId(resumes[0]._id);
    }
  }, [resumes]);

  useEffect(() => {
    if (!providerConnectionId && providerConnections.length > 0) {
      setProviderConnectionId(providerConnections[0].id);
    }
  }, [providerConnections]);

  useEffect(() => {
    if (recipientSource === "saved") {
      const selectedList = recipientLists.find((list) => list._id === recipientListId);
      setParsedRecipients(selectedList?.recipients || []);
    }
  }, [recipientSource, recipientListId, recipientLists]);

  function applySelectedTemplate(nextTemplateId) {
    const selectedTemplate = templates.find((template) => template._id === nextTemplateId);
    setTemplateId(nextTemplateId);

    if (selectedTemplate) {
      setSubjectTemplate(selectedTemplate.subject);
      setBodyTemplate(selectedTemplate.body);
    } else {
      setSubjectTemplate("");
      setBodyTemplate("");
    }
  }

  function updateRateLimit(field, value) {
    setRateLimit((current) => ({
      ...current,
      [field]: Number(value)
    }));
  }

  function updateOneTimeSender(field, value) {
    setOneTimeSender((current) => ({
      ...current,
      [field]: field === "secure" ? Boolean(value) : value
    }));
  }

  function handleParsePaste() {
    setFormSuccess("");
    const parsed = parseDelimitedText(pastedRecipients);
    if (parsed.length === 0) {
      setFormError("No valid recipients found. Use format: Name,Email,Title,Company (one per line)");
      setParsedRecipients([]);
      return;
    }
    setParsedRecipients(parsed);
    setFormError("");
    setFormSuccess(`✓ ${parsed.length} recipient${parsed.length > 1 ? "s" : ""} parsed successfully`);
  }

  function handleParseManual() {
    const parsed = parseManualRecipients(manualRecipients);
    if (parsed.length === 0) {
      setFormError("No valid recipients found in manual input. Ensure format is 'Name, Email'.");
      return;
    }
    setParsedRecipients(parsed);
    setFormError("");
  }

  async function handleFileUpload(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseDelimitedText(text);
      if (parsed.length === 0) {
        setFormError("No valid recipients found in uploaded file. Ensure you have 'Name' and 'Email' columns.");
        return;
      }
      setParsedRecipients(parsed);
      setFormError("");
    } catch (error) {
      setFormError("Failed to read file: " + error.message);
    }
  }

  async function handlePreview() {
    const response = await onPreview({
      subject: subjectTemplate,
      body: bodyTemplate,
      recipient: deferredRecipients[0] || sampleRecipient
    });

    setPreview(response.preview);
  }

  async function handleDuplicateCheck() {
    const response = await onDetectDuplicates({
      recipients: deferredRecipients
    });

    setDuplicateReport(response);
  }

  async function handleValidateContent() {
    setBusy(true);
    try {
      const response = await onValidateContent({
        subject: subjectTemplate,
        body: bodyTemplate
      });
      setValidationReport(response);
    } finally {
      setBusy(false);
    }
  }

  async function handleValidateRecipients() {
    if (deferredRecipients.length === 0) {
      setFormError("Parse recipients first before validating.");
      return;
    }
    setBusy(true);
    try {
      const response = await api.validateRecipients({ recipients: deferredRecipients }, token);
      setRecipientValidation(response);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const [showConnectModal, setShowConnectModal] = useState(false);
  const [connectingEmail, setConnectingEmail] = useState(null);

  async function handleCreateCampaign(event) {
    event.preventDefault();
    setFormError("");

    if (deferredRecipients.length === 0) {
      setFormError("Please add at least one recipient before sending.");
      return;
    }

    if (senderMode === "verifiedEmail" && !senderEmailId) {
      setFormError("Please select a verified email address.");
      return;
    }

    if (senderMode === "verifiedEmail" && senderEmailId) {
      const selected = senderEmails.find(e => e.id === senderEmailId);
      if (selected && !selected.smtpConfigured) {
        setConnectingEmail(selected);
        setShowConnectModal(true);
        return;
      }
    }

    if (senderMode === "smtpProfile" && !smtpProfileId) {
      setFormError("Please select an SMTP profile.");
      return;
    }

    setBusy(true);

    try {
      await onCreateCampaign({
        name: campaignName,
        subjectTemplate,
        bodyTemplate,
        senderMode,
        smtpProfileId,
        providerConnectionId,
        senderEmailId: senderMode === "verifiedEmail" ? senderEmailId : undefined,
        senderAccountIds: senderMode === "rotation" ? senderAccountIds : undefined,
        resumeId: resumeId || undefined,
        attachmentIds,
        recipients: deferredRecipients,
        scheduledFor: shouldSchedule ? (scheduledFor || null) : null,
        rateLimit,
        warmup,
        sequences,
        oneTimeSender,
        sendTimeOptimization: sendTimeOptimization.enabled ? sendTimeOptimization : undefined,
        abTest: abTest.enabled ? abTest : undefined
      });
      setDuplicateReport(null);
      setPreview(null);
    } finally {
      setBusy(false);
    }
  }

  function resetForm() {
    if (window.confirm("Are you sure you want to clear all fields?")) {
      setCampaignName("MERN Outreach Batch");
      setTemplateId("");
      setSubjectTemplate("");
      setBodyTemplate("");
      setSenderMode("smtpProfile");
      setAttachmentIds([]);
      setRecipientSource("paste");
      setRecipientListId("");
      setPastedRecipients("");
      setManualRecipients("");
      setParsedRecipients([]);
      setScheduledFor("");
      setShouldSchedule(false);
      setPreview(null);
      setDuplicateReport(null);
      setValidationReport(null);
      setFormError("");
      setSequences([]);
      setRateLimit({
        batchSize: 20,
        pauseBetweenBatchesMs: 15000,
        hourlyLimit: 80,
        humanLike: false
      });
    }
  }

  return (
    <div className="page-grid page-grid--composer">
      <SectionCard
        title="Campaign Composer"
        subtitle="Choose a sender, build the recipient list, attach a resume, and queue the campaign."
        action={
          <button type="button" className="button button--ghost button--small" onClick={resetForm}>
            Clear Form
          </button>
        }
      >
        <form className="stack" onSubmit={handleCreateCampaign}>
          <div className="grid grid--two">
            <label className="field">
              <span>Campaign name</span>
              <input id="tour-campaign-name" value={campaignName} onChange={(event) => setCampaignName(event.target.value)} />
            </label>

            <div className="field" id="tour-template-dropdown">
              <span>Saved template</span>
              <CustomSelect
                value={templateId}
                onChange={applySelectedTemplate}
                options={[
                  { value: "", label: "Custom message" },
                  ...templates.map((t) => ({ value: t._id, label: t.name }))
                ]}
              />
            </div>
          </div>

          <label className="field">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Subject</span>
              <AISubjectGenerator token={token} onSelect={(s) => setSubjectTemplate(s)} onUpgrade={onUpgrade} />
            </div>
            <input value={subjectTemplate} onChange={(event) => setSubjectTemplate(event.target.value)} />
          </label>

          <div className="field">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Message</span>
              <div style={{ display: "flex", alignItems: "center" }}>
                <AIEmailWriter token={token} onUse={(body) => setBodyTemplate(body)} onUpgrade={onUpgrade} />
                <AIVariantPredictor 
                  token={token} 
                  subject={subjectTemplate} 
                  body={bodyTemplate} 
                  onSelectVariant={(sub, b) => {
                    setSubjectTemplate(sub);
                    setBodyTemplate(b);
                  }} 
                  onUpgrade={onUpgrade} 
                />
              </div>
            </div>
            <RichTextEditor
              value={bodyTemplate}
              onChange={setBodyTemplate}
              placeholder="Write your email message... Drag & drop images or GIFs here."
            />
          </div>

          <div className="token-list">
            <span>Tokens:</span>
            <code>{"{{name}}"}</code>
            <code>{"{{company}}"}</code>
            <code>{"{{title}}"}</code>
            <code>{"{{email}}"}</code>
          </div>

          <div className="grid" style={{ gridTemplateColumns: "1fr 1.5fr", alignItems: "start" }}>
            <div className="field" id="tour-sender-mode">
              <span>Sender mode</span>
              <CustomSelect
                value={senderMode}
                onChange={setSenderMode}
                options={[
                  { value: "smtpProfile", label: "Saved SMTP" },
                  { value: "verifiedEmail", label: "Verified Email" },
                  { value: "oneTimeSmtp", label: "One-time SMTP" }
                ]}
              />
            </div>

            <div className="field" id="tour-attachments">
              <span>Attachments from library</span>
              <MultiSelect
                placeholder="Choose attachments"
                value={attachmentIds}
                onChange={setAttachmentIds}
                options={resumes.map(file => ({
                  value: file._id,
                  label: file.fileName || file.name
                }))}
              />
            </div>
          </div>

          {/* Schedule */}
          <div className="field" id="tour-schedule" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input
                type="checkbox"
                id="schedule-toggle"
                checked={shouldSchedule}
                onChange={(event) => setShouldSchedule(event.target.checked)}
                style={{ width: "18px", height: "18px", cursor: "pointer" }}
              />
              <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>Schedule for later</span>
            </label>
            {shouldSchedule ? (
              <label className="field" style={{ margin: 0, flex: "1", minWidth: "200px" }}>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(event) => setScheduledFor(event.target.value)}
                  required={shouldSchedule}
                />
              </label>
            ) : (
              <span style={{ fontSize: "0.85rem", color: "#66788a" }}>
                Will send immediately upon queueing.
              </span>
            )}
          </div>

            {/* Send-Time Optimization */}
            <div style={{ marginTop: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <input
                  type="checkbox"
                  id="sendtime-toggle"
                  checked={sendTimeOptimization.enabled}
                  onChange={(e) => setSendTimeOptimization({ ...sendTimeOptimization, enabled: e.target.checked })}
                  style={{ width: "20px", height: "20px", cursor: "pointer" }}
                />
                <label htmlFor="sendtime-toggle" style={{ cursor: "pointer", fontWeight: "normal" }}>
                  Smart Send-Time <Tooltip text="Sends emails only during business hours in the recipient's timezone. Improves open rates by 20-40%." />
                </label>
              </div>
              {sendTimeOptimization.enabled && (
                <div className="grid grid--two" style={{ gap: "8px", marginTop: "8px" }}>
                  <label className="field">
                    <span>Window Start (hour)</span>
                    <input type="number" min={0} max={23} value={sendTimeOptimization.windowStart} onChange={(e) => setSendTimeOptimization({ ...sendTimeOptimization, windowStart: +e.target.value })} />
                  </label>
                  <label className="field">
                    <span>Window End (hour)</span>
                    <input type="number" min={0} max={23} value={sendTimeOptimization.windowEnd} onChange={(e) => setSendTimeOptimization({ ...sendTimeOptimization, windowEnd: +e.target.value })} />
                  </label>
                  <label className="field" style={{ gridColumn: "span 2" }}>
                    <span>Send Days</span>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => (
                        <label key={i} style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.85rem" }}>
                          <input
                            type="checkbox"
                            checked={sendTimeOptimization.sendDays.includes(i)}
                            onChange={(e) => {
                              const days = e.target.checked
                                ? [...sendTimeOptimization.sendDays, i]
                                : sendTimeOptimization.sendDays.filter((d) => d !== i);
                              setSendTimeOptimization({ ...sendTimeOptimization, sendDays: days });
                            }}
                          />
                          {day}
                        </label>
                      ))}
                    </div>
                  </label>
                </div>
              )}
            </div>

            {/* A/B Test Toggle */}
            <div style={{ marginTop: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <input
                  type="checkbox"
                  id="abtest-toggle"
                  checked={abTest.enabled}
                  onChange={(e) => setAbTest({ ...abTest, enabled: e.target.checked })}
                  style={{ width: "20px", height: "20px", cursor: "pointer" }}
                />
                <label htmlFor="abtest-toggle" style={{ cursor: "pointer", fontWeight: "normal" }}>
                  Enable A/B Testing <Tooltip text="Test multiple subject/body variations. The system sends to a test group first, then automatically uses the best-performing version for the rest." />
                </label>
              </div>
              {abTest.enabled && (
                <div style={{ padding: "12px", border: "1px solid var(--color-border)", borderRadius: "8px" }}>
                  <div className="grid grid--two" style={{ gap: "8px", marginBottom: "12px" }}>
                    <label className="field">
                      <span>Winner Criteria</span>
                      <select value={abTest.winnerCriteria} onChange={(e) => setAbTest({ ...abTest, winnerCriteria: e.target.value })}>
                        <option value="open_rate">Open Rate</option>
                        <option value="click_rate">Click Rate</option>
                        <option value="reply_rate">Reply Rate</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Test Size (%)</span>
                      <input type="number" min={5} max={50} value={abTest.testSize} onChange={(e) => setAbTest({ ...abTest, testSize: +e.target.value })} />
                    </label>
                  </div>
                  {abTest.variants.map((variant, i) => (
                    <div key={i} style={{ padding: "12px", marginBottom: "8px", background: "rgba(19,34,56,0.02)", borderRadius: "6px" }}>
                      <strong style={{ fontSize: "0.85rem" }}>Variant {variant.name} ({variant.percentage}%)</strong>
                      <label className="field" style={{ marginTop: "8px" }}>
                        <span>Subject</span>
                        <input value={variant.subjectTemplate} onChange={(e) => {
                          const next = [...abTest.variants];
                          next[i].subjectTemplate = e.target.value;
                          setAbTest({ ...abTest, variants: next });
                        }} placeholder="Subject for this variant" />
                      </label>
                      <label className="field">
                        <span>Body</span>
                        <textarea rows={4} value={variant.bodyTemplate} onChange={(e) => {
                          const next = [...abTest.variants];
                          next[i].bodyTemplate = e.target.value;
                          setAbTest({ ...abTest, variants: next });
                        }} placeholder="Email body for this variant" />
                      </label>
                      <label className="field">
                        <span>Traffic %</span>
                        <input type="number" min={10} max={90} value={variant.percentage} onChange={(e) => {
                          const next = [...abTest.variants];
                          next[i].percentage = +e.target.value;
                          setAbTest({ ...abTest, variants: next });
                        }} />
                      </label>
                    </div>
                  ))}
                  <button type="button" className="button button--ghost button--small" onClick={() => {
                    const name = String.fromCharCode(65 + abTest.variants.length);
                    setAbTest({ ...abTest, variants: [...abTest.variants, { name, subjectTemplate: "", bodyTemplate: "", percentage: 20 }] });
                  }}>+ Add Variant</button>
                </div>
              )}
            </div>

          {senderMode === "smtpProfile" ? (
            <label className="field">
              <span>Saved SMTP profile</span>
              {smtpProfiles.length === 0 ? (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", padding: "8px 0", margin: 0 }}>
                  No SMTP profiles saved yet. Go to <strong>Resources</strong> tab to add one.
                </p>
              ) : (
                <CustomSelect
                  value={smtpProfileId}
                  onChange={setSmtpProfileId}
                  placeholder="Choose a profile"
                  options={smtpProfiles.map((profile) => ({
                    value: profile.id,
                    label: `${profile.name} (${profile.fromEmail})`
                  }))}
                />
              )}
            </label>
          ) : null}

          {senderMode === "verifiedEmail" ? (
            <label className="field">
              <span>From address (verified email)</span>
              {senderEmails.filter(e => e.status === "verified").length === 0 ? (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", padding: "8px 0", margin: 0 }}>
                  No verified emails found. Go to <strong>Verification</strong> tab to verify a sender address.
                </p>
              ) : (
                <>
                  <CustomSelect
                    value={senderEmailId}
                    onChange={setSenderEmailId}
                    placeholder="Choose a verified email"
                    options={senderEmails
                      .filter(e => e.status === "verified")
                      .map((item) => ({
                        value: item.id,
                        label: item.fromName ? `${item.fromName} <${item.email}>` : item.email
                      }))}
                  />
                  {senderEmailId && !senderEmails.find(e => e.id === senderEmailId)?.smtpConfigured && (
                    <p style={{ fontSize: "0.82rem", color: "#e65100", padding: "6px 0", margin: 0 }}>
                      ⚠ SMTP not configured for this email. Go to <strong>Verification</strong> tab → click "Configure SMTP" to connect your email account.
                    </p>
                  )}
                </>
              )}
            </label>
          ) : null}

          {senderMode === "providerConnection" ? (
            <label className="field">
              <span>Provider connection</span>
              {providerConnections.length === 0 ? (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", padding: "8px 0", margin: 0 }}>
                  No provider connections saved yet. Go to <strong>Resources</strong> tab to connect Gmail, Outlook, or custom SMTP.
                </p>
              ) : (
                <CustomSelect
                  value={providerConnectionId}
                  onChange={setProviderConnectionId}
                  placeholder="Choose a provider"
                  options={providerConnections.map((connection) => ({
                    value: connection.id,
                    label: `${connection.name} (${connection.provider})`
                  }))}
                />
              )}
            </label>
          ) : null}

          {senderMode === "rotation" ? (
            <label className="field">
              <span>Select sender accounts for rotation</span>
              {smtpProfiles.length < 2 ? (
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", padding: "8px 0", margin: 0 }}>
                  Rotation requires at least 2 SMTP profiles. Go to <strong>Resources</strong> tab to add more.
                </p>
              ) : (
                <>
                  <MultiSelect
                    placeholder="Choose multiple SMTP profiles"
                    value={senderAccountIds}
                    onChange={setSenderAccountIds}
                    options={smtpProfiles.map((profile) => ({
                      value: profile._id || profile.id,
                      label: `${profile.name} (${profile.fromEmail})`
                    }))}
                  />
                  <small style={{ color: "#94a3b8", marginTop: "4px", display: "block" }}>
                    Emails will be distributed across selected accounts based on health score.
                  </small>
                </>
              )}
            </label>
          ) : null}

          {senderMode === "oneTimeSmtp" ? (
            <div className="grid grid--two">
              <label className="field">
                <span>From name</span>
                <input
                  value={oneTimeSender.fromName}
                  onChange={(event) => updateOneTimeSender("fromName", event.target.value)}
                />
              </label>
              <label className="field">
                <span>From email</span>
                <input
                  type="email"
                  value={oneTimeSender.fromEmail}
                  onChange={(event) => updateOneTimeSender("fromEmail", event.target.value)}
                />
              </label>
              <label className="field">
                <span>SMTP host</span>
                <input
                  value={oneTimeSender.host}
                  onChange={(event) => updateOneTimeSender("host", event.target.value)}
                />
              </label>
              <label className="field">
                <span>Port</span>
                <input
                  type="number"
                  value={oneTimeSender.port}
                  onChange={(event) => updateOneTimeSender("port", Number(event.target.value))}
                />
              </label>
              <label className="field">
                <span>Username</span>
                <input
                  value={oneTimeSender.username}
                  onChange={(event) => updateOneTimeSender("username", event.target.value)}
                />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  value={oneTimeSender.password}
                  onChange={(event) => updateOneTimeSender("password", event.target.value)}
                />
              </label>
            </div>
          ) : null}

          {/* Recipients Section */}
          <label className="field" id="tour-recipients-dropdown">
            <span>Recipients</span>
            <CustomSelect
              value={recipientSource}
              onChange={setRecipientSource}
              options={[
                { value: "paste", label: "Paste CSV / TSV" },
                { value: "upload", label: "Upload CSV / TSV" },
                { value: "manual", label: "Manual input" },
                { value: "saved", label: "Saved list" }
              ]}
            />
          </label>

          {recipientSource === "paste" ? (
            <div className="stack">
              <label className="field">
                <span>Paste spreadsheet data</span>
                <textarea
                  rows="8"
                  value={pastedRecipients}
                  onChange={(event) => setPastedRecipients(event.target.value)}
                  placeholder="Name,Email,Title,Company"
                />
              </label>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <button type="button" className="button button--ghost" onClick={handleParsePaste}>
                  Parse pasted rows
                </button>
                <button type="button" className="button button--ghost" onClick={() => setPastedRecipients("")}>
                  Clear
                </button>
                <button 
                  type="button" 
                  className="button button--link" 
                  onClick={() => {
                    const blob = new Blob(["Name,Email,Title,Company\nJohn Doe,john@example.com,Manager,Acme Corp"], { type: "text/csv" });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "example_recipients.csv";
                    a.click();
                  }}
                  style={{ fontSize: "0.85rem", color: "var(--color-primary)" }}
                >
                  Download Example
                </button>
              </div>
            </div>
          ) : null}

          {recipientSource === "upload" ? (
            <div className="field">
              <span>Upload CSV or TSV</span>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" onChange={handleFileUpload} />
                <button 
                  type="button" 
                  className="button button--link" 
                  onClick={() => {
                    const blob = new Blob(["Name,Email,Title,Company\nJohn Doe,john@example.com,Manager,Acme Corp"], { type: "text/csv" });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "example_recipients.csv";
                    a.click();
                  }}
                  style={{ fontSize: "0.85rem", color: "var(--color-primary)" }}
                >
                  Download Example
                </button>
              </div>
            </div>
          ) : null}

          {recipientSource === "manual" ? (
            <div className="stack">
              <label className="field">
                <span>Manual rows</span>
                <textarea
                  rows="8"
                  value={manualRecipients}
                  onChange={(event) => setManualRecipients(event.target.value)}
                  placeholder="Name, email, title, company"
                />
              </label>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <button type="button" className="button button--ghost" onClick={handleParseManual}>
                  Parse manual rows
                </button>
                <button type="button" className="button button--ghost" onClick={() => setManualRecipients("")}>
                  Clear
                </button>
                <button 
                  type="button" 
                  className="button button--link" 
                  onClick={() => {
                    const blob = new Blob(["Name,Email,Title,Company\nJohn Doe,john@example.com,Manager,Acme Corp"], { type: "text/csv" });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "example_recipients.csv";
                    a.click();
                  }}
                  style={{ fontSize: "0.85rem", color: "var(--color-primary)" }}
                >
                  Download Example
                </button>
              </div>
            </div>
          ) : null}

          {recipientSource === "saved" ? (
            <label className="field">
              <span>Saved recipient list</span>
              <CustomSelect
                value={recipientListId}
                onChange={setRecipientListId}
                placeholder="Choose a saved list"
                options={recipientLists.map((list) => ({
                  value: list._id,
                  label: list.name,
                  badge: list.isPublic ? "GLOBAL" : "",
                  description: `${list.recipients.length} contacts`
                }))}
              />
            </label>
          ) : null}

          <div className="stats-grid">
            <StatCard label="Recipients ready" value={deferredRecipients.length} />
            <StatCard
              label="Potential duplicates"
              value={duplicateReport?.duplicates?.length || 0}
              tone="warning"
            />
            <StatCard label="Sender mode" value={senderMode} />
          </div>

          {formError ? <p className="message message--error">{formError}</p> : null}
          {formSuccess ? <p className="message message--success">{formSuccess}</p> : null}

          {/* Advanced Settings (collapsible) */}
          <div style={{ marginTop: "20px", borderTop: "1px solid rgba(19, 34, 56, 0.08)", paddingTop: "16px" }}>
            <button
              type="button"
              className="button button--ghost button--small"
              onClick={() => setShowAdvanced(!showAdvanced)}
              style={{ display: "flex", alignItems: "center", gap: "6px" }}
            >
              {showAdvanced ? "▾" : "▸"} Advanced Settings
              <Tooltip text="Rate limiting, warmup, and throttling options. Default values work well for most campaigns." />
            </button>

            {showAdvanced && (
              <div style={{ marginTop: "12px", padding: "16px", background: "rgba(19, 34, 56, 0.02)", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                <div className="grid grid--three" style={{ gap: "12px" }}>
                  <label className="field" id="tour-batch-size">
                    <span>Batch size <Tooltip text="Emails sent per burst before pausing." /></span>
                    <input type="number" min="1" value={rateLimit.batchSize} onChange={(event) => updateRateLimit("batchSize", event.target.value)} />
                  </label>
                  <label className="field" id="tour-hourly-limit">
                    <span>Hourly limit <Tooltip text="Max emails per hour." /></span>
                    <input type="number" min="1" value={rateLimit.hourlyLimit} onChange={(event) => updateRateLimit("hourlyLimit", event.target.value)} />
                  </label>
                  <label className="field">
                    <span>Pause (ms) <Tooltip text="Delay between batches in milliseconds." /></span>
                    <input type="number" min="0" value={rateLimit.pauseBetweenBatchesMs} onChange={(event) => updateRateLimit("pauseBetweenBatchesMs", event.target.value)} />
                  </label>
                </div>
                <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <input type="checkbox" id="warmup-toggle" checked={warmup.enabled} onChange={(e) => setWarmup(prev => ({ ...prev, enabled: e.target.checked }))} style={{ width: "18px", height: "18px", cursor: "pointer" }} />
                    <label htmlFor="warmup-toggle" style={{ cursor: "pointer", fontWeight: "normal", fontSize: "0.9rem" }}>
                      Enable warm-up <Tooltip text="Gradually ramps up sending speed to protect reputation." />
                    </label>
                    {warmup.enabled && (
                      <label className="field" style={{ margin: 0, marginLeft: "auto", width: "140px" }}>
                        <input type="number" min="1" value={warmup.startRate} onChange={(e) => setWarmup(prev => ({ ...prev, startRate: Number(e.target.value) }))} placeholder="Start rate/hr" />
                      </label>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <input type="checkbox" id="human-like-toggle" checked={rateLimit.humanLike} onChange={(e) => setRateLimit(prev => ({ ...prev, humanLike: e.target.checked }))} style={{ width: "18px", height: "18px", cursor: "pointer" }} />
                    <label htmlFor="human-like-toggle" style={{ cursor: "pointer", fontWeight: "normal", fontSize: "0.9rem" }}>
                      Enable human-like sending strategy <Tooltip text="Staggers emails with randomized delays instead of fixed batches, helping bypass spam filters." />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="stack" style={{ marginTop: "24px", paddingTop: "24px", borderTop: "1px solid rgba(19, 34, 56, 0.08)" }}>
            <h3>Follow-up Sequence</h3>
            <p className="placeholder-copy">Automatically send a second email if the recipient doesn't open the previous one.</p>
            
            {sequences.map((step, index) => (
              <div key={index} className="section-card" style={{ padding: "16px", background: "rgba(19, 34, 56, 0.02)" }}>
                <div className="grid grid--two">
                  <label className="field">
                    <span>Follow-up Step {index + 2} - Delay (hours)</span>
                    <input 
                      type="number" 
                      value={step.delayHours} 
                      onChange={(e) => {
                        const next = [...sequences];
                        next[index].delayHours = Number(e.target.value);
                        setSequences(next);
                      }}
                    />
                  </label>
                  <label className="field">
                    <span>Template</span>
                    <CustomSelect 
                      value={step.templateId || ""}
                      onChange={(val) => {
                        const selected = templates.find(t => t._id === val);
                        if (selected) {
                          const next = [...sequences];
                          next[index].templateId = selected._id;
                          next[index].subjectTemplate = selected.subject;
                          next[index].bodyTemplate = selected.body;
                          setSequences(next);
                        }
                      }}
                      placeholder="Choose template..."
                      options={templates.map(t => ({ value: t._id, label: t.name }))}
                    />
                  </label>
                  <label className="field">
                    <span>Send Condition</span>
                    <select
                      value={step.conditions?.sendIf || "always"}
                      onChange={(e) => {
                        const next = [...sequences];
                        next[index].conditions = { ...next[index].conditions, sendIf: e.target.value };
                        setSequences(next);
                      }}
                    >
                      <option value="always">Always send</option>
                      <option value="not_opened">Only if NOT opened</option>
                      <option value="not_clicked">Only if NOT clicked</option>
                      <option value="not_replied">Only if NOT replied</option>
                      <option value="opened">Only if opened</option>
                      <option value="clicked">Only if clicked</option>
                    </select>
                  </label>
                </div>
                <button 
                  type="button" 
                  className="button button--ghost" 
                  style={{ marginTop: "10px" }}
                  onClick={() => setSequences(sequences.filter((_, i) => i !== index))}
                >
                  Remove step
                </button>
              </div>
            ))}

            <button 
              type="button" 
              className="button button--ghost" 
              onClick={() => setSequences([...sequences, { step: sequences.length + 2, delayHours: 48, subjectTemplate: "", bodyTemplate: "" }])}
            >
              + Add follow-up step
            </button>
          </div>

          <div className="button-group" id="tour-compose-actions" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
            <button type="button" className="button button--ghost" onClick={handlePreview}>
              Preview email
            </button>
            <button type="button" className="button button--ghost" onClick={handleValidateRecipients}>
              Validate emails
            </button>
            <button type="button" className="button button--ghost" onClick={handleDuplicateCheck}>
              Check duplicates
            </button>
            <button type="button" className="button button--ghost" onClick={handleValidateContent}>
              Validate content
            </button>
            <button type="button" className="button button--ghost" onClick={resetForm} style={{ color: "var(--color-error, #ef4444)", fontWeight: "600" }}>
              Clear Form
            </button>
            <button type="submit" className="button button--solid" disabled={busy}>
              {busy ? "Queueing..." : shouldSchedule ? "Schedule campaign" : "Start campaign now"}
            </button>
          </div>

          {recipientValidation && (
            <div style={{ marginTop: "12px", padding: "14px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "#fafbfc" }}>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", fontSize: "0.85rem" }}>
                <span style={{ color: "#16a34a" }}>✓ {recipientValidation.valid?.length || 0} valid</span>
                <span style={{ color: "#d97706" }}>⚠ {recipientValidation.risky?.length || 0} risky</span>
                <span style={{ color: "#ef4444" }}>✗ {recipientValidation.invalid?.length || 0} invalid</span>
                <span style={{ color: "#64748b" }}>⊘ {recipientValidation.suppressed?.length || 0} suppressed</span>
              </div>
              {recipientValidation.invalid?.length > 0 && (
                <div style={{ marginTop: "8px", fontSize: "0.8rem", color: "#ef4444" }}>
                  Invalid: {recipientValidation.invalid.map(r => r.email).join(", ")}
                </div>
              )}
            </div>
          )}
        </form>
      </SectionCard>

      <SectionCard
        title="Content Analysis"
        subtitle="Spam score analysis and link validation results for your template."
      >
        {validationReport ? (
          <div className="stack">
            <div className="stats-grid">
              <StatCard 
                label="Spam Score" 
                value={`${validationReport.spamScore}/10`} 
                tone={validationReport.spamScore > 5 ? "warning" : "default"}
              />
              <StatCard label="Links Found" value={validationReport.links.length} />
              <StatCard label="Recommendation" value={validationReport.recommendation} />
            </div>

            {validationReport.spamKeywords.length > 0 && (
              <div>
                <h4>Trigger words found:</h4>
                <div className="token-list">
                  {validationReport.spamKeywords.map(word => <code key={word}>{word}</code>)}
                </div>
              </div>
            )}

            <div>
              <h4>Link Report:</h4>
              <ul className="item-list">
                {validationReport.links.map((link, idx) => (
                  <li key={idx}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                      <strong>{link.url}</strong>
                      <span className={link.ok ? "text-success" : "text-error"}>
                        {link.ok ? "Reachable" : `Broken: ${link.message}`}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="placeholder-copy">Run a content analysis to check for spam risks and broken links.</p>
        )}
      </SectionCard>

      <SectionCard
        title="Live Preview"
        subtitle="This mirrors the default plain email layout while still supporting personalization tokens."
      >
        {preview ? (
          <div className="preview-card">
            <h3>{preview.subject}</h3>
            <pre>{preview.body}</pre>
          </div>
        ) : (
          <p className="placeholder-copy">Run a preview to inspect the rendered email before sending.</p>
        )}
      </SectionCard>

      <SectionCard
        title="Duplicate Check"
        subtitle="Use this before sending if you combined saved lists, pasted data, and manual rows."
      >
        {duplicateReport?.duplicates?.length ? (
          <ul className="item-list">
            {duplicateReport.duplicates.map((duplicate) => (
              <li key={duplicate.email}>
                <strong>{duplicate.email}</strong>
                <span>{duplicate.count} occurrences</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="placeholder-copy">No duplicate report yet, or there are no duplicate emails.</p>
        )}
      </SectionCard>

      {/* Connect to Google Modal */}
      {showConnectModal && connectingEmail && (
        <div className="modal-overlay" onClick={() => setShowConnectModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowConnectModal(false)} type="button">×</button>
            <h3 style={{ marginBottom: "8px" }}>First time here?</h3>
            <p style={{ color: "var(--color-text-muted)", marginBottom: "20px", lineHeight: 1.5 }}>
              To send emails using <strong>{connectingEmail.email}</strong>, you'll need to configure it first.
            </p>
            <div className="button-group" style={{ justifyContent: "center" }}>
              <button
                type="button"
                className="button button--ghost"
                onClick={() => setShowConnectModal(false)}
              >
                Other options
              </button>
              <button
                type="button"
                className="button button--solid"
                onClick={() => {
                  setShowConnectModal(false);
                  onConnectGoogle(connectingEmail.id);
                }}
              >
                Connect to Google
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

