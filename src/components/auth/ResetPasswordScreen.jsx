import { useState } from "react";
import { api } from "../../lib/api.js";
import { Eye, EyeOff } from "lucide-react";

export function ResetPasswordScreen({ token, onComplete }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function calculateStrength(pass) {
    if (!pass) return 0;
    let score = 0;
    if (pass.length > 6) score++;
    if (pass.length > 10) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  }

  const strength = calculateStrength(password);

  async function handleSubmit(event) {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    setError("");
    try {
      await api.resetPassword({ token, password });
      setSuccess(true);
      setTimeout(() => onComplete(), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card" style={{ gridTemplateColumns: '1fr', maxWidth: '500px' }}>
        <div className="auth-card__form-area" style={{ padding: '20px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span className="auth-card__eyebrow">Secure Reset</span>
            <h1>New Password</h1>
            <p>Please enter your new password below.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>New Password</span>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              
              {password && (
                <div className="strength-meter">
                  <div className="strength-meter__bars">
                    {[1, 2, 3, 4].map((i) => (
                      <div 
                        key={i} 
                        className={`strength-meter__bar ${i <= strength ? 'strength-meter__bar--active' : ''}`}
                        data-strength={strength}
                      />
                    ))}
                  </div>
                  <div className="strength-meter__label">
                    <span className={`strength-meter__text strength-meter__text--${strength}`}>
                      {strength === 1 && "Weak"}
                      {strength === 2 && "Fair"}
                      {strength === 3 && "Good"}
                      {strength === 4 && "Strong"}
                    </span>
                    <span className="strength-meter__text">Security Level</span>
                  </div>
                </div>
              )}
            </label>

            <label className="field">
              <span>Confirm New Password</span>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {error ? <p className="message message--error">{error}</p> : null}
            {success ? <p className="message message--success">Password reset successful! Redirecting...</p> : null}

            <button type="submit" className="button button--solid button--wide" disabled={pending || success}>
              {pending ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
