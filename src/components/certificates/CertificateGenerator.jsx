import React, { useState, useRef, useEffect } from "react";
import { Upload, Download, Send, Move, Type, Palette, Users, FileText } from "lucide-react";
import { parseDelimitedText } from "../../lib/recipients.js";
import { SectionCard } from "../common/SectionCard.jsx";
import { api } from "../../lib/api.js";

export function CertificateGenerator({ user, token, onSendCertificates }) {
  const [image, setImage] = useState(null);
  const [students, setStudents] = useState([]);
  const [config, setConfig] = useState({
    x: 500,
    y: 400,
    fontSize: 40,
    fontWeight: "bold",
    color: "#000000",
    textAlign: "center",
    subject: "Congratulations on Your Course Completion! 🎓",
    body: "Dear {name},\n\nCongratulations! We are thrilled to inform you that you have successfully completed the course. Your hard work and dedication have paid off.\n\nPlease find your official Completion Certificate attached to this email. We wish you all the best in your future endeavors!\n\nBest regards,\nThe Course Instructor Team"
  });
  const [previewStudent, setPreviewStudent] = useState({ name: "John Doe", email: "john@example.com" });
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const csvInputRef = useRef(null);

  useEffect(() => {
    if (image) {
      drawCertificate();
    }
  }, [image, config, previewStudent]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
          // Auto-adjust center
          setConfig(prev => ({ ...prev, x: img.width / 2, y: img.height / 2 }));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const text = await file.text();
        const parsed = parseDelimitedText(text);
        
        if (parsed.length === 0) {
          alert("The CSV file is empty or invalid.");
          return;
        }

        // Basic validation: Check if at least one recipient has both name and email
        const hasValidData = parsed.some(s => s.name && s.email);
        if (!hasValidData) {
          alert("Invalid CSV format. Please ensure your file has 'Name' and 'Email' (or 'Mail') columns.");
          return;
        }

        setStudents(parsed);
        setPreviewStudent(parsed[0]);
      } catch (err) {
        alert("Error reading file: " + err.message);
      }
    }
  };

  const drawCertificate = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    canvas.width = image.width;
    canvas.height = image.height;

    // Draw background certificate
    ctx.drawImage(image, 0, 0);

    // Draw text
    ctx.font = `${config.fontWeight} ${config.fontSize}px Inter, sans-serif`;
    ctx.fillStyle = config.color;
    ctx.textAlign = config.textAlign;
    ctx.fillText(previewStudent.name || "Student Name", config.x, config.y);
  };

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    setConfig(prev => ({ ...prev, x: Math.round(x), y: Math.round(y) }));
  };

  const generateAndSend = async () => {
    if (!image || students.length === 0) {
      alert("Please upload a certificate image and a student list.");
      return;
    }

    if (window.confirm(`Generate and send ${students.length} certificates?`)) {
      setBusy(true);
      setResults(null);
      try {
        const response = await api.sendCertificates({
          students,
          config,
          templateImage: image.src
        }, token);
        
        setResults(response.results);
        alert(`Successfully sent ${response.results.sent} certificates!`);
      } catch (err) {
        alert("Failed to send certificates: " + err.message);
      } finally {
        setBusy(false);
      }
    }
  };

  const clearAll = () => {
    if (window.confirm("Clear template and student list?")) {
      setImage(null);
      setStudents([]);
      setResults(null);
      setPreviewStudent({ name: "John Doe", email: "john@example.com" });
    }
  };

  return (
    <div className="certificate-page">
      <div className="certificate-layout">
        <div className="certificate-editor">
          <SectionCard 
            title="Certificate Editor" 
            subtitle="Upload template and position the student name."
            actions={
              <button type="button" className="button button--ghost button--small" onClick={clearAll}>
                Clear All
              </button>
            }
          >
            <div className="upload-controls">
              <button className="button button--ghost" onClick={() => fileInputRef.current.click()}>
                <Upload size={18} /> Upload Template Image
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: "none" }} 
                accept="image/*" 
                onChange={handleImageUpload} 
              />
              
              <button className="button button--ghost" onClick={() => csvInputRef.current.click()}>
                <Users size={18} /> Upload Student CSV
              </button>
              <input 
                type="file" 
                ref={csvInputRef} 
                style={{ display: "none" }} 
                accept=".csv,.tsv" 
                onChange={handleCsvUpload} 
              />
              <button 
                className="button button--link" 
                style={{ fontSize: "0.8rem", color: "var(--color-primary)" }}
                onClick={() => {
                  const blob = new Blob(["Name,Email\nJohn Doe,john@example.com\nJane Smith,jane@example.com"], { type: "text/csv" });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "example_students.csv";
                  a.click();
                }}
              >
                <Download size={14} /> Example CSV
              </button>
            </div>

            {image && (
              <div className="config-grid">
                <div className="field">
                  <span>Font Size</span>
                  <input 
                    type="range" min="10" max="200" 
                    value={config.fontSize} 
                    onChange={(e) => setConfig(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))} 
                  />
                </div>
                <div className="field">
                  <span>Color</span>
                  <input 
                    type="color" 
                    value={config.color} 
                    onChange={(e) => setConfig(prev => ({ ...prev, color: e.target.value }))} 
                  />
                </div>
                <div className="field">
                  <span>Weight</span>
                  <select 
                    value={config.fontWeight} 
                    onChange={(e) => setConfig(prev => ({ ...prev, fontWeight: e.target.value }))}
                  >
                    <option value="normal">Normal</option>
                    <option value="bold">Bold</option>
                    <option value="900">Black</option>
                  </select>
                </div>
              </div>
            )}

            <div className="email-template-section" style={{ marginBottom: "24px" }}>
              <h4>Email Template</h4>
              <div className="field" style={{ marginBottom: "12px" }}>
                <label>Email Subject</label>
                <input 
                  type="text" 
                  value={config.subject} 
                  onChange={(e) => setConfig(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Subject..."
                />
              </div>
              <div className="field">
                <label>Email Message (Use {name} placeholder)</label>
                <textarea 
                  rows="4"
                  value={config.body} 
                  onChange={(e) => setConfig(prev => ({ ...prev, body: e.target.value }))}
                  placeholder="Message..."
                />
              </div>
            </div>

            <div className="canvas-container" style={{ position: "relative", cursor: "crosshair" }}>
              {!image ? (
                <div className="image-placeholder">
                  <FileText size={48} color="#cbd5e1" />
                  <p>Upload a certificate template to start</p>
                </div>
              ) : (
                <canvas 
                  ref={canvasRef} 
                  onClick={handleCanvasClick}
                  style={{ maxWidth: "100%", height: "auto", border: "1px solid var(--color-border)", borderRadius: "8px" }}
                />
              )}
              {image && <p className="hint">Click on the certificate to position the name</p>}
            </div>
          </SectionCard>
        </div>

        <div className="certificate-sidebar">
          <SectionCard 
            title="Student List" 
            subtitle={`${students.length} students loaded.`}
            actions={
              students.length > 0 && (
                <button type="button" className="button button--ghost button--small" onClick={() => setStudents([])}>
                  Clear List
                </button>
              )
            }
          >
            <div className="student-list-preview">
              {students.length > 0 ? (
                <ul className="item-list">
                  {students.slice(0, 10).map((s, i) => (
                    <li key={i} onClick={() => setPreviewStudent(s)} style={{ cursor: "pointer", background: previewStudent.email === s.email ? "rgba(139, 92, 246, 0.1)" : "transparent" }}>
                      <strong>{s.name}</strong>
                      <span>{s.email}</span>
                    </li>
                  ))}
                  {students.length > 10 && <li className="more-hint">+{students.length - 10} more...</li>}
                </ul>
              ) : (
                <p className="placeholder-copy">Upload a CSV with name, email columns.</p>
              )}
            </div>
            
            <button 
              className="button button--solid" 
              style={{ width: "100%", marginTop: "24px" }} 
              onClick={generateAndSend}
              disabled={!image || students.length === 0}
            >
              {busy ? "Sending..." : "Send Certificates"}
            </button>

            {results && (
              <div className="results-summary" style={{ marginTop: "16px", padding: "12px", background: "rgba(16, 185, 129, 0.1)", borderRadius: "8px", fontSize: "0.85rem" }}>
                <p style={{ color: "var(--color-success)", fontWeight: "bold" }}>Sent: {results.sent}</p>
                {results.failed > 0 && <p style={{ color: "var(--color-error)" }}>Failed: {results.failed}</p>}
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .certificate-page {
          padding: 24px;
        }
        .certificate-layout {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 24px;
        }
        .upload-controls {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }
        .config-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 24px;
          background: rgba(19, 34, 56, 0.02);
          padding: 16px;
          border-radius: 12px;
        }
        .image-placeholder {
          aspect-ratio: 1.414;
          background: rgba(19, 34, 56, 0.02);
          border: 2px dashed var(--color-border);
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--color-text-muted);
        }
        .hint {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          text-align: center;
          margin-top: 8px;
        }
        .student-list-preview {
          max-height: 500px;
          overflow-y: auto;
          margin: 0 -16px;
          padding: 0 16px;
        }
        .item-list li {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 12px 16px;
          border-radius: 10px;
          transition: all 0.2s;
        }
        .item-list li strong {
          font-size: 0.95rem;
          color: var(--color-text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .item-list li span {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .email-template-section h4 {
          margin-bottom: 12px;
          font-size: 1rem;
        }
        .field label {
          display: block;
          font-size: 0.85rem;
          margin-bottom: 4px;
          color: var(--color-text-muted);
        }
        textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid var(--color-border);
          border-radius: 8px;
          font-family: inherit;
          resize: vertical;
        }
        .more-hint {
          text-align: center;
          padding: 12px;
          color: var(--color-text-muted);
          font-size: 0.85rem;
        }
        @media (max-width: 1000px) {
          .certificate-layout {
            grid-template-columns: 1fr;
          }
        }
      `}} />
    </div>
  );
}
