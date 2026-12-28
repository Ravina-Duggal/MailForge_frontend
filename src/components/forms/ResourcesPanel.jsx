import { useState } from "react";

import { parseDelimitedText } from "../../lib/recipients.js";
import { SectionCard } from "../common/SectionCard.jsx";
import { CustomSelect } from "../common/CustomSelect.jsx";
import { RichTextEditor } from "../common/RichTextEditor.jsx";

import { Globe, Trash2, Edit2, Play, RefreshCw, UploadCloud } from "lucide-react";

function ItemList({ items, onLoad, onDelete, labelKey = "name", secondaryKey = "", currentUserId }) {
  const [deletingId, setDeletingId] = useState(null);

  if (!items.length) {
    return <p className="placeholder-copy">Nothing saved yet.</p>;
  }

  async function handleDelete(item) {
    const id = item._id || item.id;
    setDeletingId(id);
    try {
      await onDelete(item);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <ul className="item-list">
      {items.map((item) => {
        const isPublic = item.isPublic;
        const isOwner = item.user === currentUserId || !item.user; // If no user, treat as owner (for now)
        const itemId = item._id || item.id;
        const isDeleting = deletingId === itemId;

        return (
          <li key={itemId} className={isPublic ? "item-list__item--public" : ""}>
            <div className="item-list__info">
              <div className="item-list__name-row">
                <strong>{item[labelKey]}</strong>
                {isPublic && (
                  <span className="badge badge--system" title="Global List - Available to all users">
                    <Globe size={10} style={{ marginRight: '4px' }} /> GLOBAL
                  </span>
                )}
              </div>
              {secondaryKey ? <span className="item-list__secondary">{item[secondaryKey]}</span> : null}
            </div>
            <div className="button-group">
              {onLoad ? (
                <button type="button" className="button button--ghost button--icon" onClick={() => onLoad(item)} title="Load details" disabled={isDeleting}>
                  <Edit2 size={14} />
                </button>
              ) : null}
              {(!isPublic || isOwner) ? (
                <button type="button" className="button button--ghost button--icon button--danger" onClick={() => handleDelete(item)} title="Delete" disabled={isDeleting}>
                  {isDeleting ? <RefreshCw size={14} className="spin" /> : <Trash2 size={14} />}
                </button>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function ResourcesPanel({
  smtpProfiles,
  templates,
  recipientLists,
  resumes,
  providerConnections,
  onCreateSmtpProfile,
  onUpdateSmtpProfile,
  onDeleteSmtpProfile,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onCreateRecipientList,
  onUpdateRecipientList,
  onDeleteRecipientList,
  onUploadResume,
  onDeleteResume,
  onCreateProviderConnection,
  onUpdateProviderConnection,
  onDeleteProviderConnection,
  user // Added user prop
}) {
  const [smtpForm, setSmtpForm] = useState({
    id: "",
    name: "",
    fromName: "",
    fromEmail: "",
    host: "",
    port: 587,
    secure: false,
    username: "",
    password: ""
  });
  const [templateForm, setTemplateForm] = useState({
    id: "",
    name: "",
    subject: "",
    body: ""
  });
  const [recipientListForm, setRecipientListForm] = useState({
    id: "",
    name: "",
    rawRecipients: ""
  });
  const [providerForm, setProviderForm] = useState({
    id: "",
    name: "",
    provider: "gmail",
    type: "oauth",
    email: "",
    host: "",
    port: 587,
    secure: false,
    username: "",
    secret: ""
  });
  const [resumeFiles, setResumeFiles] = useState([]);
  const [resumeUploadBusy, setResumeUploadBusy] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState("");
  const [smtpBusy, setSmtpBusy] = useState(false);
  const [templateBusy, setTemplateBusy] = useState(false);
  const [recipientListBusy, setRecipientListBusy] = useState(false);
  const [providerBusy, setProviderBusy] = useState(false);

  async function handleSmtpSubmit(event) {
    event.preventDefault();
    setSmtpBusy(true);

    try {
      if (smtpForm.id) {
        await onUpdateSmtpProfile(smtpForm.id, smtpForm);
      } else {
        await onCreateSmtpProfile(smtpForm);
      }

      setSmtpForm({
        id: "",
        name: "",
        fromName: "",
        fromEmail: "",
        host: "",
        port: 587,
        secure: false,
        username: "",
        password: ""
      });
    } finally {
      setSmtpBusy(false);
    }
  }

  async function handleTemplateSubmit(event) {
    event.preventDefault();
    setTemplateBusy(true);

    try {
      if (templateForm.id) {
        await onUpdateTemplate(templateForm.id, templateForm);
      } else {
        await onCreateTemplate(templateForm);
      }

      setTemplateForm({
        id: "",
        name: "",
        subject: "",
        body: ""
      });
    } finally {
      setTemplateBusy(false);
    }
  }

  async function handleRecipientListSubmit(event) {
    event.preventDefault();
    setRecipientListBusy(true);

    try {
      const payload = {
        name: recipientListForm.name,
        recipients: parseDelimitedText(recipientListForm.rawRecipients)
      };

      if (recipientListForm.id) {
        await onUpdateRecipientList(recipientListForm.id, payload);
      } else {
        await onCreateRecipientList(payload);
      }

      setRecipientListForm({
        id: "",
        name: "",
        rawRecipients: ""
      });
    } finally {
      setRecipientListBusy(false);
    }
  }

  async function handleProviderSubmit(event) {
    event.preventDefault();
    setProviderBusy(true);

    try {
      const payload = {
        name: providerForm.name,
        provider: providerForm.provider,
        type: providerForm.type,
        email: providerForm.email,
        secret: providerForm.secret,
        metadata: {
          host: providerForm.host,
          port: providerForm.port,
          secure: providerForm.secure,
          username: providerForm.username
        }
      };

      if (providerForm.id) {
        await onUpdateProviderConnection(providerForm.id, payload);
      } else {
        await onCreateProviderConnection(payload);
      }

      setProviderForm({
        id: "",
        name: "",
        provider: "gmail",
        type: "oauth",
        email: "",
        host: "",
        port: 587,
        secure: false,
        username: "",
        secret: ""
      });
    } finally {
      setProviderBusy(false);
    }
  }

  async function handleResumeSubmit(event) {
    event.preventDefault();
    setResumeUploadError("");

    if (resumeFiles.length === 0) {
      setResumeUploadError("Please select at least one file to upload.");
      return;
    }

    setResumeUploadBusy(true);

    try {
      const formData = new FormData();
      // Add all files to the same formData with the field name 'files'
      Array.from(resumeFiles).forEach((file) => {
        formData.append("files", file);
      });
      
      await onUploadResume(formData);
      setResumeFiles([]);
      // Reset input manually
      event.target.reset();
    } catch (err) {
      setResumeUploadError(err.message || "Failed to upload files.");
    } finally {
      setResumeUploadBusy(false);
    }
  }

  return (
    <div className="page-grid">
      <SectionCard title="SMTP Profiles" subtitle="Encrypted SMTP credentials stored against each user in MongoDB.">
        <form className="stack" onSubmit={handleSmtpSubmit}>
          <div className="grid grid--two">
            <label className="field">
              <span>Profile name</span>
              <input
                value={smtpForm.name}
                onChange={(event) => setSmtpForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>From name</span>
              <input
                value={smtpForm.fromName}
                onChange={(event) => setSmtpForm((current) => ({ ...current, fromName: event.target.value }))}
              />
            </label>
            <label className="field">
              <span>From email</span>
              <input
                value={smtpForm.fromEmail}
                onChange={(event) => setSmtpForm((current) => ({ ...current, fromEmail: event.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Host</span>
              <input
                value={smtpForm.host}
                onChange={(event) => setSmtpForm((current) => ({ ...current, host: event.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Port</span>
              <input
                type="number"
                value={smtpForm.port}
                onChange={(event) =>
                  setSmtpForm((current) => ({ ...current, port: Number(event.target.value) }))
                }
              />
            </label>
            <label className="field">
              <span>Username</span>
              <input
                value={smtpForm.username}
                onChange={(event) => setSmtpForm((current) => ({ ...current, username: event.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={smtpForm.password}
                onChange={(event) => setSmtpForm((current) => ({ ...current, password: event.target.value }))}
                placeholder={smtpForm.id ? "Leave blank to keep existing password" : ""}
              />
            </label>
          </div>

          <div className="button-group">
            <button type="submit" className="button button--solid" disabled={smtpBusy}>
              {smtpBusy ? (
                <><RefreshCw size={14} className="spin" /> Saving…</>
              ) : (
                smtpForm.id ? "Update SMTP profile" : "Save SMTP profile"
              )}
            </button>
          </div>
        </form>

        <ItemList
          items={smtpProfiles}
          onLoad={(item) =>
            setSmtpForm({
              id: item.id,
              name: item.name,
              fromName: item.fromName || "",
              fromEmail: item.fromEmail,
              host: item.host,
              port: item.port,
              secure: item.secure,
              username: item.username,
              password: ""
            })
          }
          onDelete={(item) => onDeleteSmtpProfile(item.id)}
          secondaryKey="fromEmail"
          currentUserId={user?._id}
        />
      </SectionCard>

      <SectionCard title="Templates" subtitle="Edit saved subject and message templates without touching code.">
        <form className="stack" onSubmit={handleTemplateSubmit}>
          <label className="field">
            <span>Template name</span>
            <input
              value={templateForm.name}
              onChange={(event) => setTemplateForm((current) => ({ ...current, name: event.target.value }))}
              required
            />
          </label>
          <label className="field">
            <span>Subject</span>
            <input
              value={templateForm.subject}
              onChange={(event) => setTemplateForm((current) => ({ ...current, subject: event.target.value }))}
              required
            />
          </label>
          <label className="field">
            <span>Body</span>
            <RichTextEditor
              value={templateForm.body}
              onChange={(html) => setTemplateForm((current) => ({ ...current, body: html }))}
              placeholder="Write your template body... Add images, GIFs, formatting."
            />
          </label>
          <button type="submit" className="button button--solid" disabled={templateBusy}>
            {templateBusy ? (
              <><RefreshCw size={14} className="spin" /> Saving…</>
            ) : (
              templateForm.id ? "Update template" : "Save template"
            )}
          </button>
        </form>

        <ItemList
          items={templates}
          onLoad={(item) =>
            setTemplateForm({
              id: item._id,
              name: item.name,
              subject: item.subject,
              body: item.body
            })
          }
          onDelete={(item) => onDeleteTemplate(item._id)}
          secondaryKey="subject"
          currentUserId={user?._id}
        />
      </SectionCard>

      <SectionCard title="Recipient Lists" subtitle="Keep reusable saved lists or import CSV/TSV style contact data.">
        <form className="stack" onSubmit={handleRecipientListSubmit}>
          <label className="field">
            <span>List name</span>
            <input
              value={recipientListForm.name}
              onChange={(event) =>
                setRecipientListForm((current) => ({ ...current, name: event.target.value }))
              }
              required
            />
          </label>
          <label className="field">
            <span>Recipients CSV / TSV</span>
            <textarea
              rows="10"
              value={recipientListForm.rawRecipients}
              onChange={(event) =>
                setRecipientListForm((current) => ({ ...current, rawRecipients: event.target.value }))
              }
              placeholder="Name,Email,Title,Company"
              required
            />
          </label>
          <div className="button-group">
            <button type="submit" className="button button--solid" disabled={recipientListBusy}>
              {recipientListBusy ? (
                <><RefreshCw size={14} className="spin" /> Saving…</>
              ) : (
                recipientListForm.id ? "Update list" : "Save list"
              )}
            </button>
            <button
              type="button"
              className="button button--ghost"
              onClick={() => setRecipientListForm({ id: "", name: "", rawRecipients: "" })}
            >
              Clear
            </button>
          </div>
        </form>

        <ItemList
          items={recipientLists}
          onLoad={(item) =>
            setRecipientListForm({
              id: item._id,
              name: item.name,
              rawRecipients: `Name,Email,Title,Company\n${item.recipients
                .map((recipient) => {
                  return [
                    recipient.name,
                    recipient.email,
                    recipient.title,
                    recipient.company
                  ].join(",");
                })
                .join("\n")}`
            })
          }
          onDelete={(item) => onDeleteRecipientList(item._id)}
          currentUserId={user?._id}
        />
      </SectionCard>

      <SectionCard title="File Library" subtitle="Upload and manage all your attachments (PDF, JPG, ZIP, Video, etc.) here.">
        <form className="stack" onSubmit={handleResumeSubmit}>
          <div className="field">
            <span>Choose files (Multiple allowed)</span>
            <div 
              className="custom-file-upload"
              onClick={() => document.getElementById("resume-file-input").click()}
            >
              <UploadCloud size={28} className="upload-icon" />
              <p className="upload-text">Drag & drop files here, or <span className="browse-link">browse</span></p>
              <p className="upload-hint">Supports PDF, DOCX, DOC, TXT, etc.</p>
              <input
                id="resume-file-input"
                type="file"
                multiple
                style={{ display: "none" }}
                onChange={(event) => {
                  setResumeFiles(event.target.files);
                }}
              />
            </div>
            {resumeFiles && resumeFiles.length > 0 && (
              <div className="selected-files-list">
                <strong>Selected Files ({resumeFiles.length}):</strong>
                <ul>
                  {Array.from(resumeFiles).map((file, i) => (
                    <li key={i}>{file.name} ({Math.round(file.size / 1024)} KB)</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {resumeUploadError ? <p className="message message--error">{resumeUploadError}</p> : null}

          <button type="submit" className="button button--solid" disabled={resumeUploadBusy}>
            {resumeUploadBusy ? "Uploading..." : "Upload files"}
          </button>
        </form>

        <ItemList
          items={resumes}
          onDelete={(item) => onDeleteResume(item._id)}
          secondaryKey="fileName"
          currentUserId={user?._id}
        />
      </SectionCard>

      <SectionCard title="Provider Connections" subtitle="Store Gmail or Outlook style connections and optionally SMTP metadata.">
        <form className="stack" onSubmit={handleProviderSubmit}>
          <div className="grid grid--two">
            <label className="field">
              <span>Connection name</span>
              <input
                value={providerForm.name}
                onChange={(event) => setProviderForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>
            <label className="field">
              <span>Provider</span>
              <CustomSelect
                value={providerForm.provider}
                onChange={(value) => setProviderForm((current) => ({ ...current, provider: value }))}
                options={[
                  { value: "gmail", label: "Gmail" },
                  { value: "outlook", label: "Outlook" },
                  { value: "custom", label: "Custom" }
                ]}
              />
            </label>
            <label className="field">
              <span>Connection type</span>
              <CustomSelect
                value={providerForm.type}
                onChange={(value) => setProviderForm((current) => ({ ...current, type: value }))}
                options={[
                  { value: "oauth", label: "OAuth metadata" },
                  { value: "smtp", label: "SMTP send-ready" }
                ]}
              />
            </label>
            <label className="field">
              <span>Email</span>
              <input
                value={providerForm.email}
                onChange={(event) => setProviderForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>
          </div>

          {providerForm.type === "smtp" ? (
            <div className="grid grid--two">
              <label className="field">
                <span>Host</span>
                <input
                  value={providerForm.host}
                  onChange={(event) => setProviderForm((current) => ({ ...current, host: event.target.value }))}
                />
              </label>
              <label className="field">
                <span>Port</span>
                <input
                  type="number"
                  value={providerForm.port}
                  onChange={(event) =>
                    setProviderForm((current) => ({ ...current, port: Number(event.target.value) }))
                  }
                />
              </label>
              <label className="field">
                <span>Username</span>
                <input
                  value={providerForm.username}
                  onChange={(event) =>
                    setProviderForm((current) => ({ ...current, username: event.target.value }))
                  }
                />
              </label>
              <label className="field">
                <span>Secret / app password</span>
                <input
                  type="password"
                  value={providerForm.secret}
                  onChange={(event) => setProviderForm((current) => ({ ...current, secret: event.target.value }))}
                />
              </label>
            </div>
          ) : (
            <p className="placeholder-copy">
              OAuth connections are saved in MongoDB for future provider wiring. Live sending still needs provider
              app credentials and token exchange.
            </p>
          )}

          <button type="submit" className="button button--solid" disabled={providerBusy}>
            {providerBusy ? (
              <><RefreshCw size={14} className="spin" /> Saving…</>
            ) : (
              providerForm.id ? "Update connection" : "Save connection"
            )}
          </button>
        </form>

        <ItemList
          items={providerConnections}
          onLoad={(item) =>
            setProviderForm({
              id: item.id,
              name: item.name,
              provider: item.provider,
              type: item.type,
              email: item.email,
              host: item.metadata?.host || "",
              port: item.metadata?.port || 587,
              secure: item.metadata?.secure || false,
              username: item.metadata?.username || "",
              secret: ""
            })
          }
          onDelete={(item) => onDeleteProviderConnection(item.id)}
          secondaryKey="email"
          currentUserId={user?._id}
        />
      </SectionCard>
    </div>
  );
}

