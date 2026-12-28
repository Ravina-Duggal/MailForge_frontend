import { useEffect, useState } from "react";
import { Check, Shield, Zap, Star } from "lucide-react";
import { api } from "../../lib/api.js";

const PLANS = [
  {
    name: "basic",
    displayName: "Basic",
    price: 999,
    features: [
      "1,000 emails/month",
      "3 verified senders",
      "10 active campaigns",
      "50 AI generations/month",
      "1 warmup account",
      "2-step follow-up sequences",
      "1 custom domain (DKIM)",
      "CSV export",
      "Full deliverability dashboard"
    ],
    icon: Zap,
    color: "var(--color-primary)"
  },
  {
    name: "pro",
    displayName: "Pro",
    price: 2499,
    features: [
      "5,000 emails/month",
      "10 verified senders",
      "Unlimited campaigns",
      "Unlimited AI generations",
      "5 warmup accounts",
      "Unlimited follow-up sequences",
      "A/B testing",
      "Inbox rotation (multi-sender)",
      "Smart send-time optimization",
      "3 custom domains",
      "3 team members",
      "Priority support"
    ],
    icon: Shield,
    color: "#8b5cf6",
    popular: true
  },
  {
    name: "enterprise",
    displayName: "Enterprise",
    price: 4999,
    features: [
      "Unlimited emails",
      "Unlimited everything",
      "Unlimited warmup accounts",
      "Unlimited team members",
      "Unlimited custom domains",
      "API access",
      "24/7 dedicated support",
      "Custom integrations"
    ],
    icon: Star,
    color: "#f59e0b"
  }
];

export function SubscriptionPage({ user, token, onRefreshUser }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await api.getPaymentHistory(token);
      setHistory(data.transactions);
    } catch (err) {
      console.error("Failed to fetch payment history:", err);
    }
  };

  const handlePurchase = async (plan) => {
    setLoading(true);
    setError("");

    try {
      const orderData = await api.createOrder(
        { amount: plan.price, planName: plan.name },
        token
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_YOUR_KEY_HERE",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "HI HR Mailer",
        description: `Subscription for ${plan.displayName}`,
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            await api.verifyPayment(
              {
                ...response,
                planName: plan.name
              },
              token
            );
            alert("Subscription successful!");
            onRefreshUser();
          } catch (err) {
            setError("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: user.name,
          email: user.email
        },
        theme: {
          color: "#0f172a"
        },
        modal: {
          ondismiss: () => setLoading(false)
        },
        config: {
          display: {
            blocks: {
              upi: {
                name: "Pay via UPI (PhonePe, GPay, etc.)",
                instruments: [
                  {
                    method: "upi"
                  }
                ]
              }
            },
            sequence: ["block.upi", "block.card", "block.netbanking"],
            preferences: {
              show_default_blocks: true
            }
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.message || "Failed to initiate payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="subscription-container">
      <div className="subscription-header">
        <h1>Choose Your Plan</h1>
        <p>Unlock the power of our default SMTP service and scale your outreach.</p>
        {user.subscription && user.subscription.plan !== "none" ? (
          <div className="current-plan-badge">
            Current Plan: <span className={`plan-badge plan-badge--${user.subscription.plan}`} style={{ marginLeft: '8px' }}>
              {user.subscription.plan === "standard" ? "PRO" : user.subscription.plan}
            </span>
            <span style={{ marginLeft: '12px', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              (Expires: {new Date(user.subscription.expiryDate).toLocaleDateString()})
            </span>
          </div>
        ) : (
          <div className="free-tier-badge">
            Free Credits: <strong>{Math.max(0, 100 - (user.emailsSent || 0))}</strong> / 100 emails remaining
          </div>
        )}
      </div>

      {error && <div className="message message--error">{error}</div>}

      <div className="plans-grid">
        {PLANS.map((plan) => (
          <div 
            key={plan.name} 
            className={`plan-card ${plan.popular ? "plan-card--popular" : ""}`}
            style={{"--plan-color": plan.color}}
          >
            {plan.popular && <div className="popular-label">Most Popular</div>}
            <div className="plan-icon">
              <plan.icon size={32} color={plan.color} />
            </div>
            <h3>{plan.displayName}</h3>
            <div className="plan-price">
              <span className="currency">₹</span>
              <span className="amount">{plan.price}</span>
              <span className="period">/ month</span>
            </div>
            <ul className="plan-features">
              {plan.features.map((feature, idx) => (
                <li key={idx}>
                  <Check size={16} className="check-icon" />
                  {feature}
                </li>
              ))}
            </ul>
            <button 
              className={`btn ${plan.popular ? "btn--primary" : "btn--outline"}`}
              onClick={() => handlePurchase(plan)}
              disabled={loading || user.subscription?.plan === plan.name}
            >
              {user.subscription?.plan === plan.name ? "Current Plan" : "Upgrade Now"}
            </button>
          </div>
        ))}
      </div>
      <div className="payment-history">
        <h2>Payment History</h2>
        <div className="history-table-container">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Order ID</th>
                <th>Expiry</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.length > 0 ? (
                history.map((tx) => (
                  <tr key={tx._id}>
                    <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td style={{ textTransform: 'capitalize' }}>{tx.planName}</td>
                    <td>₹{tx.amount}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{tx.razorpayOrderId}</td>
                    <td>{tx.expiryDate ? new Date(tx.expiryDate).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <span className="status-badge status-badge--success">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                    No payment history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .subscription-container {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }
        .subscription-header {
          text-align: center;
          margin-bottom: 4rem;
        }
        .subscription-header h1 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          color: var(--color-primary);
        }
        .current-plan-badge {
          margin-top: 1.5rem;
          display: inline-block;
          padding: 0.5rem 1rem;
          background: var(--color-surface-hover);
          border-radius: 2rem;
          border: 1px solid var(--color-border);
          font-size: 0.9rem;
        }
        .free-tier-badge {
          margin-top: 1.5rem;
          display: inline-block;
          padding: 0.5rem 1rem;
          background: rgba(37, 211, 102, 0.1);
          color: #10b981;
          border-radius: 2rem;
          border: 1px solid rgba(37, 211, 102, 0.2);
          font-size: 0.9rem;
          font-weight: 500;
        }
        .plans-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }
        @media (max-width: 960px) {
          .plans-grid {
            grid-template-columns: 1fr;
          }
        }
        .plan-card {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 1.5rem;
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: all 0.3s ease;
          overflow: hidden;
        }
        .plan-card:hover {
          transform: translateY(-5px);
          border-color: var(--plan-color);
          box-shadow: 0 10px 30px -10px rgba(0,0,0,0.1);
        }
        .plan-card--popular {
          border: 2px solid var(--plan-color);
          transform: scale(1.05);
        }
        .plan-card--popular:hover {
          transform: scale(1.05) translateY(-5px);
        }
        .popular-label {
          position: absolute;
          top: 0;
          right: 0;
          background: var(--plan-color);
          color: white;
          padding: 0.5rem 1.5rem;
          font-size: 0.8rem;
          font-weight: 600;
          border-bottom-left-radius: 1rem;
        }
        .plan-icon {
          width: 64px;
          height: 64px;
          background: var(--color-surface-hover);
          border-radius: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
        }
        .plan-price {
          margin: 1.5rem 0;
          display: flex;
          align-items: baseline;
        }
        .plan-price .currency {
          font-size: 1.5rem;
          font-weight: 600;
        }
        .plan-price .amount {
          font-size: 3rem;
          font-weight: 700;
          margin: 0 0.25rem;
        }
        .plan-price .period {
          color: var(--color-text-muted);
        }
        .plan-features {
          list-style: none;
          padding: 0;
          margin: 0 0 2.5rem 0;
          flex-grow: 1;
        }
        .plan-features li {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          color: var(--color-text-muted);
        }
        .check-icon {
          color: #10b981;
        }
        .plan-card .btn {
          width: 100%;
          padding: 1rem;
          font-weight: 600;
          border-radius: 1rem;
        }
        .payment-history {
          margin-top: 5rem;
        }
        .payment-history h2 {
          margin-bottom: 2rem;
          font-size: 1.8rem;
        }
        .history-table-container {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 1rem;
          overflow: hidden;
        }
        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .history-table th, .history-table td {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--color-border);
        }
        .history-table th {
          background: var(--color-surface-hover);
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--color-text-muted);
        }
        .history-table tr:last-child td {
          border-bottom: none;
        }
        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 1rem;
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        .status-badge--success {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }
      `}} />
    </div>
  );
}
