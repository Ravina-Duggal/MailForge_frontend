import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff } from "lucide-react";

export function AuthScreen({ onAuthenticate, pending, error }) {
  const [mode, setMode] = useState("login");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  function calculateStrength(pass) {
    if (!pass) return 0;
    let score = 0;
    if (pass.length > 6) score++;
    if (pass.length > 10) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  }

  const strength = calculateStrength(form.password);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (mode === "forgot") {
      try {
        await onAuthenticate("forgot", { email: form.email });
        setSuccess("Password reset link sent to your email!");
      } catch (err) {
        // Error handled by parent
      }
      return;
    }
    await onAuthenticate(mode, form);
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-card__copy">
          <span className="auth-card__eyebrow">Enterprise Grade Security</span>
          <h1>
            {mode === "forgot" ? "Secure Reset" : "Master Your Campaigns."}
          </h1>
          <p>
            {mode === "forgot" 
              ? "Enter your verified email address and we'll send a secure link to reset your access."
              : "Experience the next generation of bulk email management. Scalable, organized, and built for high-performance teams."
            }
          </p>
        </div>

        <div className="auth-card__form-area">
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode !== "forgot" && (
              <div className="button-group">
                <button
                  type="button"
                  className={mode === "login" ? "button button--solid" : "button button--ghost"}
                  onClick={() => { setMode("login"); setSuccess(""); }}
                >
                  Login
                </button>
                <button
                  type="button"
                  className={mode === "register" ? "button button--solid" : "button button--ghost"}
                  onClick={() => { setMode("register"); setSuccess(""); }}
                >
                  Register
                </button>
              </div>
            )}

            {mode === "register" ? (
              <label className="field">
                <span>Full Name</span>
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Jane Smith"
                  required
                />
              </label>
            ) : null}

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="you@company.com"
                required
              />
            </label>

            {mode === "forgot" ? null : (
              <label className="field">
                <span>Password</span>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(event) => updateField("password", event.target.value)}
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
                
                {mode === "register" && form.password && (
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

                {mode === "login" && (
                  <button 
                    type="button" 
                    className="button--link" 
                    style={{ fontSize: '0.8rem', textAlign: 'right', marginTop: '4px', padding: 0, border: 'none', background: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}
                    onClick={() => setMode("forgot")}
                  >
                    Forgot password?
                  </button>
                )}
              </label>
            )}

            {error ? <p className="message message--error">{error}</p> : null}
            {success ? <p className="message message--success">{success}</p> : null}

            <button type="submit" className="button button--solid button--wide" disabled={pending}>
              {pending ? "Please wait..." : mode === "login" ? "Login" : mode === "register" ? "Create account" : "Send Reset Link"}
            </button>

            {mode === "forgot" && (
              <button 
                type="button" 
                className="button button--ghost button--wide" 
                onClick={() => setMode("login")}
              >
                Back to Login
              </button>
            )}
          </form>

          {mode === "login" && (
            <div className="auth-card__google-section">
              <div className="auth-divider">
                <span>OR</span>
              </div>

              <div className="google-login-wrapper">
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    onAuthenticate("google", { credential: credentialResponse.credential });
                  }}
                  onError={() => {
                    console.log('Login Failed');
                  }}
                  useOneTap
                  use_fedcm_for_prompt={false}
                  theme="outline"
                  shape="pill"
                  width="100%"
                />
              </div>

              {import.meta.env.VITE_MICROSOFT_CLIENT_ID && (
                <button
                  type="button"
                  className="button button--ghost button--wide microsoft-login-btn"
                  onClick={async () => {
                    try {
                      const { PublicClientApplication } = await import("@azure/msal-browser");
                      const msalInstance = new PublicClientApplication({
                        auth: {
                          clientId: import.meta.env.VITE_MICROSOFT_CLIENT_ID,
                          authority: "https://login.microsoftonline.com/common",
                          redirectUri: window.location.origin
                        }
                      });
                      await msalInstance.initialize();
                      const loginResponse = await msalInstance.loginPopup({
                        scopes: ["User.Read", "email", "profile", "openid"]
                      });
                      if (loginResponse.accessToken) {
                        onAuthenticate("microsoft", { accessToken: loginResponse.accessToken });
                      }
                    } catch (err) {
                      console.error("Microsoft login failed:", err);
                    }
                  }}
                  style={{ marginTop: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                >
                  <svg width="16" height="16" viewBox="0 0 21 21"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>
                  Continue with Microsoft
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

