import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";

export function ISPStatsGrid({ token }) {
  const [stats, setStats] = useState({});

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getISPStats(token);
        setStats(data.stats || {});
      } catch {
        // Silent fail — ISP stats are supplementary
      }
    }
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const entries = Object.entries(stats);

  if (entries.length === 0) {
    return <p style={{ color: "var(--color-text-muted)", padding: "8px 0" }}>No ISP data yet. Stats appear after sending emails.</p>;
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
      {entries.map(([key, isp]) => (
        <div key={key} className="isp-card">
          <div className="isp-card__header">
            <strong>{isp.name}</strong>
          </div>
          <div className="isp-card__stats">
            <div className="isp-card__row">
              <span>Hourly</span>
              <span>{isp.sentThisHour} / {isp.hourlyLimit}</span>
            </div>
            <div className="isp-card__bar">
              <div className="isp-card__bar-fill" style={{ width: isp.hourlyUsage, background: getBarColor(isp.hourlyUsage) }}></div>
            </div>
            <div className="isp-card__row">
              <span>Daily</span>
              <span>{isp.sentToday} / {isp.dailyLimit}</span>
            </div>
            <div className="isp-card__bar">
              <div className="isp-card__bar-fill" style={{ width: isp.dailyUsage, background: getBarColor(isp.dailyUsage) }}></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function getBarColor(usage) {
  const pct = parseInt(usage);
  if (pct > 90) return "var(--color-danger, #ef4444)";
  if (pct > 70) return "var(--color-warning, #f59e0b)";
  return "var(--color-primary, #b96b31)";
}
