import React, { useState, useEffect, useRef } from "react";
import { Copy, Plus, LogIn, Send, Upload, File as FileIcon, X, Check, Lock, Loader2, Download } from "lucide-react";
import { api } from "../../lib/api.js";
import { useSocket } from "../../hooks/useSocket.js";
import "../../styles/secure-share.css";

export function SecureSharePanel({ session }) {
  const [activeRoom, setActiveRoom] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check URL for invite link automatically
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteLink = params.get("invite");
    const isExpired = params.get("expired");

    if (isExpired) {
      setError("The connection you were in has expired.");
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (inviteLink && !activeRoom) {
      handleJoin(inviteLink);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const maxParticipants = parseInt(formData.get("maxParticipants"), 10) || 2;
    const isStorageEnabled = formData.get("isStorageEnabled") === "on";

    try {
      const response = await api.createConnection({ maxParticipants, isStorageEnabled }, session.token);
      setActiveRoom(response.item);
    } catch (err) {
      setError(err.message || "Failed to create connection");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (code) => {
    if (!code) return;
    setLoading(true);
    setError("");

    try {
      const response = await api.joinConnection(code, session.token);
      setActiveRoom(response.item);
    } catch (err) {
      setError(err.message || "Failed to join connection. It may be full or expired.");
    } finally {
      setLoading(false);
    }
  };

  if (activeRoom) {
    return (
      <ActiveRoom 
        room={activeRoom} 
        session={session} 
        onLeave={() => setActiveRoom(null)} 
      />
    );
  }

  return (
    <div className="secure-share-panel">
      <div className="panel-header" style={{ marginBottom: "2rem" }}>
        <h2>✦ Secure P2P Share</h2>
        <p>Instantly connect and share files, messages, and media securely.</p>
      </div>

      {error && (
        <div className="notification notification--error" style={{ marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      <div className="share-dashboard-grid">
        <div className="card share-card">
          <div className="share-card__header">
            <div className="share-card__icon"><Plus size={20} /></div>
            <h3>Create Connection</h3>
          </div>
          <p className="share-card__desc">Generate a secure room for sharing.</p>
                    <form onSubmit={handleCreate} className="share-form">
            <div className="form-inputs">
              <div className="form-group">
                <label>Participant Limit</label>
                <select name="maxParticipants" className="input" defaultValue="2">
                  <option value="2">2 Users (1-on-1)</option>
                  <option value="5">Up to 5 Users</option>
                  <option value="10">Up to 10 Users</option>
                </select>
              </div>
              
              <div className="form-group checkbox-group">
                <label className="checkbox-label" style={{ display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}>
                  <input type="checkbox" name="isStorageEnabled" />
                  <span>Save History & Files (Keep permanently)</span>
                </label>
                <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginLeft: "24px", display: "block" }}>
                  If disabled, everything is securely deleted when the room expires.
                </span>
              </div>
            </div>

            <button type="submit" className="button button--solid" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
              {loading ? <Loader2 className="spin" size={18} /> : "Generate Connection"}
            </button>
          </form>
        </div>

        <div className="card share-card">
          <div className="share-card__header">
            <div className="share-card__icon"><LogIn size={20} /></div>
            <h3>Join Connection</h3>
          </div>
          <p className="share-card__desc">Enter a code to join an active room.</p>
          
          <form 
            className="share-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleJoin(new FormData(e.currentTarget).get("code"));
            }}
          >
            <div className="form-inputs">
              <div className="form-group">
                <label>Connection Code or Link</label>
                <input 
                  name="code" 
                  type="text" 
                  className="input" 
                  placeholder="e.g. 123456" 
                  required 
                  style={{ width: "100%" }}
                />
              </div>
            </div>
            
            <button type="submit" className="button button--solid" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
              {loading ? <Loader2 className="spin" size={18} /> : "Connect Instantly"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ActiveRoom({ room, session, onLeave }) {
  const { 
    socket, 
    isConnected, 
    messages, 
    participantsCount, 
    typingUsers, 
    sendMessage, 
    sendTypingIndicator, 
    broadcastFile,
    setInitialMessages 
  } = useSocket(room.connectionCode, session.user);

  const [inputText, setInputText] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [copied, setCopied] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const messagesEndRef = useRef(null);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load history if storage enabled
  useEffect(() => {
    if (room.isStorageEnabled) {
      api.getConnectionMessages(room.connectionCode, session.token)
        .then(res => setInitialMessages(res.items))
        .catch(console.error);
    }
  }, [room.connectionCode, session.token, room.isStorageEnabled]);

  // Countdown timer logic
  useEffect(() => {
    const updateTimer = () => {
      const expiry = new Date(room.expiresAt).getTime();
      const now = new Date().getTime();
      const distance = expiry - now;

      if (distance < 0) {
        setTimeLeft("Expired");
        return;
      }

      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      setTimeLeft(`${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [room.expiresAt]);

  const handleCopyLink = () => {
    const inviteUrl = `${window.location.origin}/?invite=${room.inviteLink}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      sendMessage(inputText);
      setInputText("");
      sendTypingIndicator(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadProgress(0);
    try {
      // Simulate progress for UI feel
      const progressInterval = setInterval(() => {
        setUploadProgress(p => p < 90 ? p + 10 : p);
      }, 200);

      const response = await api.uploadConnectionFile(room.connectionCode, file, session.token);
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      broadcastFile(response.item);
      
      setTimeout(() => setUploadProgress(null), 1000);
    } catch (err) {
      console.error("Upload failed", err);
      setUploadProgress(null);
      alert("File upload failed: " + err.message);
    }
    
    e.target.value = ''; // reset input
  };

  return (
    <div className="active-room">
      <div className="room-header">
        <div className="room-header__left">
          <div className="room-badge">
            <Lock size={14} /> 
            <span>Secure Connection</span>
          </div>
          <h2 className="room-title">Room: {room.connectionCode}</h2>
          <div className="room-stats">
            <span className={`status-dot ${isConnected ? 'online' : 'offline'}`}></span>
            <span>{participantsCount} / {room.maxParticipants} Joined</span>
          </div>
        </div>
        <div className="room-header__right">
          <div className="countdown-timer">
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>Expires in</span>
            <strong>{timeLeft}</strong>
          </div>
          <button onClick={async () => {
            await api.leaveConnection(room.connectionCode, session.token).catch(()=>null);
            onLeave();
          }} className="button button--outline button--sm">
            Leave Room
          </button>
        </div>
      </div>

      <div className="room-invite-bar">
        <div className="invite-link-box">
          <span className="invite-label">Invite Link:</span>
          <code className="invite-code">{window.location.origin}/?invite={room.inviteLink}</code>
          <button onClick={handleCopyLink} className="copy-btn" title="Copy Link">
            {copied ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
          </button>
        </div>
        {!room.isStorageEnabled && (
          <div className="privacy-badge">
            Privacy Mode: Auto-Delete ON
          </div>
        )}
      </div>

      <div className="chat-container">
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-empty">
              <Lock size={40} className="empty-icon" />
              <h3>End-to-End Secure Room</h3>
              <p>Connection established. You can now share messages and files securely.</p>
            </div>
          )}
          
          {messages.map((msg, idx) => {
            const currentUserId = String(session.user?.id || session.user?._id || '').trim();
            const senderId = String(typeof msg.sender === 'object' ? (msg.sender?._id || msg.sender?.id || '') : (msg.sender || '')).trim();
            
            const currentUserEmail = String(session.user?.email || '').trim().toLowerCase();
            const senderEmail = String(typeof msg.sender === 'object' ? (msg.sender?.email || '') : '').trim().toLowerCase();
            
            const isMe = (currentUserId && senderId && currentUserId === senderId) ||
                         (currentUserEmail && senderEmail && currentUserEmail === senderEmail);

            console.log("DEBUG IDs:", { currentUserId, senderId, currentUserEmail, senderEmail, isMe, msgSender: msg.sender });
            return (
              <div key={msg._id || idx} className={`message-bubble ${isMe ? 'message-bubble--me' : 'message-bubble--other'}`}>
                {!isMe && <div className="message-sender">{typeof msg.sender === 'object' ? (msg.sender?.name || 'Peer') : 'Peer'}</div>}
                <div className="message-content">
                  {msg.type === "text" ? (
                    <p>{msg.content}</p>
                  ) : (
                    <div className="file-attachment">
                      <FileIcon size={24} />
                      <div className="file-info">
                        <span className="file-name">{msg.fileMetadata?.fileName || 'File'}</span>
                        <span className="file-size">{((msg.fileMetadata?.fileSize || 0) / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                      {msg.content ? (
                        <a 
                          href={`${import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE : 'http://localhost:4000/api'}/connections/download/${msg.content.split('/').pop()}?token=${session.token}`} 
                          download 
                          target="_blank" 
                          rel="noreferrer"
                          className="download-btn"
                        >
                          <Download size={18} />
                        </a>
                      ) : (
                        <span style={{ fontSize: "0.75rem", color: "#dc2626", fontStyle: "italic", marginLeft: "auto" }}>
                          Expired
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="message-time">
                  {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            );
          })}
          {typingUsers.size > 0 && (
            <div className="typing-indicator">
              <span>Someone is typing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {uploadProgress !== null && (
          <div className="upload-progress-bar">
            <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
            <span className="progress-text">Uploading... {uploadProgress}%</span>
          </div>
        )}

        <form className="chat-input-area" onSubmit={handleSend}>
          <label className="file-upload-btn">
            <input 
              type="file" 
              onChange={handleFileUpload} 
              style={{ display: "none" }} 
              disabled={uploadProgress !== null}
            />
            <Upload size={20} />
          </label>
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              sendTypingIndicator(true);
            }}
            onBlur={() => sendTypingIndicator(false)}
          />
          <button type="submit" className="send-btn" disabled={!inputText.trim()}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
