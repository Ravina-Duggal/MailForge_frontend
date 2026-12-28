import { driver } from "driver.js";
import "driver.js/dist/driver.css";

/**
 * Starts the Driver.js product tour for new users.
 * @param {function} onChangeTab - Callback to switch the active tab in the app.
 */
export function startAppTour(onChangeTab) {
  const driverObj = driver({
    showProgress: true,
    animate: true,
    smoothScroll: true,
    allowClose: true,
    overlayColor: "rgba(13, 26, 42, 0.75)",
    stagePadding: 8,
    stageRadius: 12,
    popoverClass: "hi-hr-tour-popover",
    progressText: "Step {{current}} of {{total}}",
    nextBtnText: "Next →",
    prevBtnText: "← Back",
    doneBtnText: "🎉 Let's Go!",
    onDestroyStarted: () => {
      localStorage.setItem("hi-hr-tour-seen", "true");
      driverObj.destroy();
    },
    steps: [
      // ─── 1. WELCOME ───────────────────────────────────────────────
      {
        popover: {
          title: "👋 Welcome to HI HR Mailer!",
          description:
            "This guided tour covers every section, dropdown, and option so you can hit the ground running. Let's go!",
          side: "over",
          align: "center",
        },
      },

      // ─── 2. SIDEBAR OVERVIEW ──────────────────────────────────────
      {
        element: "#tour-sidebar-brand",
        popover: {
          title: "🏠 Your Dashboard",
          description:
            "This is the HI HR Mailer dashboard — your central hub for managing all bulk email campaigns. Use the sidebar to navigate between sections.",
          side: "right",
          align: "start",
        },
      },

      // ─── 3. COMPOSE NAV ──────────────────────────────────────────
      {
        element: "#tour-nav-compose",
        popover: {
          title: "✍️ Compose — Start Here",
          description:
            "The <strong>Compose</strong> tab is where you build and launch email campaigns. Choose your template, recipients, sender, and hit send. We'll walk through every field in detail now.",
          side: "right",
          align: "start",
        },
        onHighlightStarted: () => onChangeTab("compose"),
      },

      // ─── 4. CAMPAIGN NAME ─────────────────────────────────────────
      {
        element: "#tour-campaign-name",
        popover: {
          title: "🏷️ Campaign Name",
          description:
            "Give your campaign a descriptive name (e.g. <em>MERN Outreach – May</em>). This label appears in your Campaigns history so you can identify it later.",
          side: "bottom",
          align: "start",
        },
        onHighlightStarted: () => onChangeTab("compose"),
      },

      // ─── 5. TEMPLATE DROPDOWN ─────────────────────────────────────
      {
        element: "#tour-template-dropdown",
        popover: {
          title: "📄 Saved Template Dropdown",
          description:
            "Pick a pre-built email template from this dropdown. Selecting a template auto-fills the <strong>Subject</strong> and <strong>Message</strong> fields below. Choose <em>Custom message</em> to write from scratch.",
          side: "bottom",
          align: "start",
        },
      },

      // ─── 6. SENDER MODE ──────────────────────────────────────────
      {
        element: "#tour-sender-mode",
        popover: {
          title: "📤 Sender Mode — 4 Options",
          description:
            "<strong>Saved SMTP</strong> — Use a Gmail/Outlook profile you configured in Resources.<br><br>" +
            "<strong>One-time SMTP</strong> — Enter SMTP credentials directly for a single campaign without saving them.<br><br>" +
            "<strong>Saved Provider</strong> — Use a third-party API provider (e.g. SendGrid, Mailgun) you connected in Resources.<br><br>" +
            "<strong>Default SMTP (Subscribers)</strong> — Our managed mail server. No setup needed — requires an active paid subscription.",
          side: "bottom",
          align: "start",
        },
      },

      // ─── 7. ATTACHMENTS ──────────────────────────────────────────
      {
        element: "#tour-attachments",
        popover: {
          title: "📎 Attachments from Library",
          description:
            "Select one or more files from your <strong>Resume Library</strong> to attach to every email. Go to Resources → Resume Library to upload PDFs, portfolios, or any document first.",
          side: "bottom",
          align: "start",
        },
      },

      // ─── 8. SCHEDULE ─────────────────────────────────────────────
      {
        element: "#tour-schedule",
        popover: {
          title: "🗓️ Schedule for Later",
          description:
            "By default, campaigns start immediately after you click <em>Start campaign now</em>. Tick <strong>Schedule for later</strong> to pick a specific date and time to send automatically — great for targeting business hours across timezones.",
          side: "bottom",
          align: "start",
        },
      },

      // ─── 9. RECIPIENTS DROPDOWN ──────────────────────────────────
      {
        element: "#tour-recipients-dropdown",
        popover: {
          title: "👥 Recipients — 4 Input Methods",
          description:
            "<strong>Paste CSV / TSV</strong> — Copy-paste rows directly from Google Sheets or Excel. Must include Name and Email columns.<br><br>" +
            "<strong>Upload CSV / TSV</strong> — Upload a .csv or .tsv file from your computer.<br><br>" +
            "<strong>Manual input</strong> — Type each recipient line by line in the format: <em>Name, email, title, company</em>.<br><br>" +
            "<strong>Saved list</strong> — Use a pre-saved recipient list from your Resources section.",
          side: "top",
          align: "start",
        },
      },

      // ─── 10. BATCH SIZE ──────────────────────────────────────────
      {
        element: "#tour-batch-size",
        popover: {
          title: "⚙️ Batch Size",
          description:
            "How many emails to send per batch before pausing. <strong>Default: 20.</strong> Lower this (e.g. 5–10) for Gmail accounts to avoid hitting rate limits. Higher values work fine with dedicated SMTP servers.",
          side: "top",
          align: "start",
        },
      },

      // ─── 11. HOURLY LIMIT ────────────────────────────────────────
      {
        element: "#tour-hourly-limit",
        popover: {
          title: "⏱️ Hourly Limit",
          description:
            "Maximum emails sent per hour across all batches. <strong>Default: 80.</strong> Gmail's safe limit is ~100/day. Set this lower (e.g. 30–50) for personal Gmail accounts to stay within Google's sending limits.",
          side: "top",
          align: "start",
        },
      },

      // ─── 12. ACTION BUTTONS ──────────────────────────────────────
      {
        element: "#tour-compose-actions",
        popover: {
          title: "🚀 Action Buttons",
          description:
            "<strong>Preview email</strong> — See a rendered sample email with your first recipient's details substituted in.<br><br>" +
            "<strong>Check duplicates</strong> — Detect emails that may have already been contacted in previous campaigns.<br><br>" +
            "<strong>Validate content</strong> — Check your email body for spam triggers and broken links before sending.<br><br>" +
            "<strong>Start campaign now</strong> — Queue and launch the campaign immediately.",
          side: "top",
          align: "center",
        },
      },

      // ─── 13. RESOURCES ───────────────────────────────────────────
      {
        element: "#tour-nav-resources",
        popover: {
          title: "📦 Resources — Configure First",
          description:
            "Before composing, set up your assets here:<br><br>" +
            "• <strong>SMTP Profiles</strong> — Your email sender credentials (Gmail, Outlook, etc.)<br>" +
            "• <strong>Email Templates</strong> — Reusable message drafts with personalization tokens<br>" +
            "• <strong>Recipient Lists</strong> — Saved contact groups you can reuse across campaigns<br>" +
            "• <strong>Resume Library</strong> — PDF attachments for your outreach<br>" +
            "• <strong>Provider Connections</strong> — API integrations (SendGrid, Mailgun)",
          side: "right",
          align: "start",
        },
      },

      // ─── 14. CAMPAIGNS ───────────────────────────────────────────
      {
        element: "#tour-nav-campaigns",
        popover: {
          title: "📊 Campaigns — Live Tracking",
          description:
            "See all past and active campaigns here. For each campaign you can:<br>" +
            "• View sent / pending / failed counts<br>" +
            "• Pause, resume, or stop a running campaign<br>" +
            "• Retry failed recipients<br>" +
            "• Export results as CSV (all, sent, pending, or duplicates)",
          side: "right",
          align: "start",
        },
      },

      // ─── 15. ANALYTICS ───────────────────────────────────────────
      {
        element: "#tour-nav-analytics",
        popover: {
          title: "📈 Analytics",
          description:
            "The Analytics tab shows overall performance: total campaigns, emails sent, open rates, reply rates, bounces, and which templates perform best.",
          side: "right",
          align: "start",
        },
      },

      // ─── 16. CERTIFICATES ────────────────────────────────────────
      {
        element: "#tour-nav-certificates",
        popover: {
          title: "🎓 Certificate Generator",
          description:
            "Bulk-generate and send professional certificates. Upload a recipient list, choose a template, and send certificates to all attendees at once.",
          side: "right",
          align: "start",
        },
      },

      // ─── 17. SUBSCRIPTION ────────────────────────────────────────
      {
        element: "#tour-nav-subscription",
        popover: {
          title: "⭐ Subscription Plans",
          description:
            "The free plan includes 100 emails/month. Upgrade to unlock:<br>" +
            "• Higher monthly email limits<br>" +
            "• Default SMTP (no personal server needed)<br>" +
            "• Priority support",
          side: "right",
          align: "start",
        },
      },

      // ─── 18. SUPPORT ─────────────────────────────────────────────
      {
        element: "#tour-nav-support",
        popover: {
          title: "💬 Support & Help",
          description:
            "Reach our team instantly via WhatsApp, email, or phone. The FAQ section also covers the most common setup questions.",
          side: "right",
          align: "start",
        },
      },

      // ─── 19. USER PROFILE ────────────────────────────────────────
      {
        element: "#tour-user-profile",
        popover: {
          title: "👤 Your Account",
          description:
            "Your name, email, plan badge (Free / PRO), and a live email usage bar are shown here. The bar fills as you send more emails this month.",
          side: "top",
          align: "start",
        },
      },

      // ─── 20. UPGRADE BUTTON ──────────────────────────────────────
      {
        element: "#tour-upgrade-btn",
        popover: {
          title: "🚀 Upgrade Now",
          description:
            "Hit this to unlock higher send limits and Default SMTP — no personal email server required. Scale your outreach without limits.",
          side: "right",
          align: "start",
        },
      },

      // ─── 21. DONE ────────────────────────────────────────────────
      {
        popover: {
          title: "✅ You're all set!",
          description:
            "Here's your quick-start checklist:<br><br>" +
            "1. 📦 Go to <strong>Resources</strong> → add an SMTP profile and a template<br>" +
            "2. ✍️ Go to <strong>Compose</strong> → pick your template, add recipients<br>" +
            "3. 🚀 Hit <strong>Start campaign now</strong><br>" +
            "4. 📊 Track progress in <strong>Campaigns</strong><br><br>" +
            "You can replay this tour anytime via <em>Take a Tour</em> in the sidebar. Good luck! 🎉",
          side: "over",
          align: "center",
        },
        onHighlightStarted: () => onChangeTab("compose"),
      },
    ],
  });

  driverObj.drive();
  return driverObj;
}
