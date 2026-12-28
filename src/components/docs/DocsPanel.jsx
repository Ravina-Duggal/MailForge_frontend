import React, { useState } from "react";
import { SectionCard } from "../common/SectionCard.jsx";
import { ChevronDown } from "lucide-react";

const documentationSteps = [
  {
    id: 1,
    title: "Step 1: Setup & Credentials",
    description: "Before sending emails, you must configure an SMTP Profile.",
    accordions: [
      {
        id: "1a",
        title: "How to Create an SMTP Profile (Gmail)",
        content: (
          <div>
            <p style={{ marginBottom: "12px" }}>To send emails using Gmail, you need an App Password (since Google disables less secure apps).</p>
            <ol style={{ paddingLeft: "20px", marginBottom: "16px", lineHeight: "1.6" }}>
              <li>Go to your <a href="https://myaccount.google.com/security" target="_blank" rel="noreferrer" style={{ color: "#3B82F6", textDecoration: "underline" }}>Google Account Security page</a>.</li>
              <li>Ensure <strong>2-Step Verification</strong> is turned on.</li>
              <li>Search for "App passwords" in the search bar.</li>
              <li>Select "Mail" and "Other (Custom name)", type "HI HR Mailer", and click <strong>Generate</strong>.</li>
              <li>Copy the 16-character password.</li>
            </ol>
            <p>Go to the <strong>Resources</strong> tab in this app, click <em>Create SMTP Profile</em>, and use <code>smtp.gmail.com</code> (Port 587 or 465) with your email and the generated App Password.</p>
          </div>
        )
      },
      {
        id: "1b",
        title: "Other Providers (SendGrid, AWS SES)",
        content: <p>If you are using a transactional email service, enter their specific SMTP Host, Port, Username (usually "apikey"), and your secret API key.</p>
      }
    ]
  },
  {
    id: 2,
    title: "Step 2: Preparing Resources",
    description: "Gather the templates and lists you need for your outreach.",
    accordions: [
      {
        id: "2a",
        title: "Creating Templates",
        content: <p>In the <strong>Resources</strong> tab, create templates for your emails. You can use tokens like <code>{"{{name}}"}</code> or <code>{"{{company}}"}</code> to personalize the content for each recipient.</p>
      },
      {
        id: "2b",
        title: "Uploading Recipient Lists",
        content: <p>Upload a CSV file containing your contacts. Ensure the file has headers matching your tokens (e.g., <code>email</code>, <code>name</code>, <code>company</code>). The system will parse these to customize the emails.</p>
      },
      {
        id: "2c",
        title: "Uploading Resumes",
        content: <p>Upload a PDF version of your resume to the Resume Library so you can attach it to your campaigns.</p>
      }
    ]
  },
  {
    id: 3,
    title: "Step 3: Campaign Composer",
    description: "Assemble and queue your bulk email campaign.",
    accordions: [
      {
        id: "3a",
        title: "Building the Campaign",
        content: <p>Go to the <strong>Compose</strong> tab. Select your SMTP Profile, Recipient List, Template, and (optionally) your Resume. Give your campaign a memorable name.</p>
      },
      {
        id: "3b",
        title: "Validating Content & Duplicates",
        content: <p>Use the <strong>Validate Content</strong> button to check for spam triggers. The system automatically detects duplicates to prevent emailing the same person twice.</p>
      }
    ]
  },
  {
    id: 4,
    title: "Step 4: Tracking & Analytics",
    description: "Monitor the performance of your campaigns.",
    accordions: [
      {
        id: "4a",
        title: "Campaign Status",
        content: <p>In the <strong>Campaigns</strong> tab, you can pause, resume, or stop active campaigns. The progress bar shows how many emails have been sent.</p>
      },
      {
        id: "4b",
        title: "Analytics Dashboard",
        content: <p>Visit the <strong>Analytics</strong> tab to see Open rates and Reply rates. The app injects a hidden tracking pixel to monitor opens.</p>
      }
    ]
  },
  {
    id: 5,
    title: "Step 5: Certificate Generator",
    description: "Design and send custom certificates to your students or team.",
    accordions: [
      {
        id: "5a",
        title: "Designing the Certificate",
        content: (
          <div>
            <p style={{ marginBottom: "12px" }}>Upload your certificate background image (JPG/PNG). Once uploaded:</p>
            <ol style={{ paddingLeft: "20px", marginBottom: "16px", lineHeight: "1.6" }}>
              <li>Click anywhere on the certificate to set the <strong>Name Position</strong>.</li>
              <li>Customize the <strong>Font Size</strong>, <strong>Weight</strong>, and <strong>Color</strong> using the controls.</li>
              <li>Toggle "Show Name Preview" to see how the student names will look.</li>
            </ol>
          </div>
        )
      },
      {
        id: "5b",
        title: "Bulk Sending Certificates",
        content: (
          <div>
            <p style={{ marginBottom: "12px" }}>To send certificates to a list:</p>
            <ol style={{ paddingLeft: "20px", marginBottom: "16px", lineHeight: "1.6" }}>
              <li>Upload a CSV file containing <strong>Name</strong> and <strong>Email</strong>.</li>
              <li>Write your congratulatory message using the <code>{"{name}"}</code> placeholder.</li>
              <li>The system will automatically generate a unique certificate for each person and send it as an attachment.</li>
            </ol>
          </div>
        )
      }
    ]
  }
];

export function DocsPanel() {
  const [currentStep, setCurrentStep] = useState(0);
  const [openAccordions, setOpenAccordions] = useState({});

  const activeStepData = documentationSteps[currentStep];

  const toggleAccordion = (id) => {
    setOpenAccordions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleNext = () => {
    if (currentStep < documentationSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
      setOpenAccordions({});
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setOpenAccordions({});
    }
  };

  return (
    <div className="page-grid">
      <SectionCard title="Documentation Wizard" subtitle="Follow this step-by-step guide to master your outreach.">
        <div style={{ display: "flex", flexDirection: "column", minHeight: "450px" }}>
          
          {/* Progress Indicator */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <span style={{ fontSize: "0.9rem", color: "#64748B", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px" }}>
              Step {currentStep + 1} of {documentationSteps.length}
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              {documentationSteps.map((_, index) => (
                <div 
                  key={index}
                  style={{
                    height: "8px",
                    borderRadius: "4px",
                    transition: "all 0.3s ease",
                    width: index === currentStep ? "32px" : "8px",
                    backgroundColor: index === currentStep ? "#3B82F6" : "#E2E8F0"
                  }}
                />
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div style={{ flex: 1, marginBottom: "32px" }}>
            <h3 style={{ fontSize: "1.5rem", marginBottom: "8px", color: "#0F172A" }}>
              {activeStepData.title}
            </h3>
            <p style={{ fontSize: "1rem", color: "#64748B", paddingBottom: "16px", borderBottom: "1px solid #E2E8F0", marginBottom: "24px" }}>
              {activeStepData.description}
            </p>

            {/* Accordions */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {activeStepData.accordions.map((acc) => {
                const isOpen = openAccordions[acc.id];
                return (
                  <div 
                    key={acc.id}
                    style={{
                      border: "1px solid",
                      borderColor: isOpen ? "#93C5FD" : "#E2E8F0",
                      borderRadius: "8px",
                      overflow: "hidden",
                      transition: "all 0.2s ease",
                      backgroundColor: isOpen ? "#EFF6FF" : "#FFFFFF"
                    }}
                  >
                    <button
                      onClick={() => toggleAccordion(acc.id)}
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "16px",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "1.1rem",
                        fontWeight: "600",
                        color: "#1E293B",
                        textAlign: "left"
                      }}
                    >
                      <span>{acc.title}</span>
                      <span style={{ 
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.3s ease",
                        color: "#64748B",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <ChevronDown size={20} />
                      </span>
                    </button>
                    
                    <div style={{
                      maxHeight: isOpen ? "500px" : "0",
                      opacity: isOpen ? 1 : 0,
                      overflow: "hidden",
                      transition: "all 0.3s ease-in-out",
                    }}>
                      <div style={{ padding: "0 16px 16px 16px", color: "#475569", fontSize: "0.95rem" }}>
                        {acc.content}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            paddingTop: "24px",
            borderTop: "1px solid #E2E8F0"
          }}>
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="button button--secondary"
              style={{ opacity: currentStep === 0 ? 0.5 : 1, cursor: currentStep === 0 ? "not-allowed" : "pointer" }}
            >
              &larr; Previous Step
            </button>
            <button
              onClick={handleNext}
              disabled={currentStep === documentationSteps.length - 1}
              className="button button--primary"
              style={{ opacity: currentStep === documentationSteps.length - 1 ? 0.5 : 1, cursor: currentStep === documentationSteps.length - 1 ? "not-allowed" : "pointer" }}
            >
              Next Step &rarr;
            </button>
          </div>

        </div>
      </SectionCard>

      {/* Side Content */}
      <div className="stack">
        <SectionCard title="Token Cheat Sheet" subtitle="Copy and paste these into your templates.">
          <ul className="item-list">
            <li><code>{"{{name}}"}</code> - Recipient's full name</li>
            <li><code>{"{{company}}"}</code> - Company name</li>
            <li><code>{"{{title}}"}</code> - Job title</li>
            <li><code>{"{{email}}"}</code> - Recipient's email address</li>
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
