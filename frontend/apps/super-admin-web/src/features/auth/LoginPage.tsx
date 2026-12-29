import { useState, type FormEvent } from "react";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface LoginPageProps {
  onLogin: (user: AuthenticatedUser, rememberMe: boolean) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Invalid email or password.");
      }
      const user: AuthenticatedUser = await res.json();
      onLogin(user, rememberMe);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#e8f2fc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1080px",
          minHeight: "560px",
          background: "#f4f8fc",
          borderRadius: "20px",
          boxShadow: "0 18px 48px rgba(15, 23, 42, 0.08)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          overflow: "hidden",
        }}
      >
        {/* Left Resort Illustration Panel */}
        <div
          style={{
            position: "relative",
            minHeight: "360px",
            background: "#f4f8fc",
            display: "flex",
            alignItems: "flex-end",
            overflow: "hidden",
          }}
        >
          <svg
            viewBox="0 0 560 560"
            preserveAspectRatio="xMidYMax slice"
            style={{ width: "100%", height: "100%", display: "block" }}
            role="img"
            aria-label="Coastal resort waves and palm trees illustration"
          >
            {/* Organic curved sky/ocean backdrop */}
            <path
              d="M0 0 H150 C340 15 415 170 330 310 C420 355 500 450 560 560 H0 Z"
              fill="#275c7f"
            />
            <path
              d="M0 110 C190 120 295 215 265 340 C370 375 450 455 510 560 H0 Z"
              fill="#4b7fa1"
              opacity="0.7"
            />

            {/* Sun */}
            <circle cx="240" cy="145" r="46" fill="#fde68a" opacity="0.95" />
            <circle cx="240" cy="145" r="62" fill="#fde68a" opacity="0.22" />

            {/* Soft clouds */}
            <path d="M55 95 C55 82 70 76 82 82 C92 70 115 72 122 86 C135 86 142 96 140 105 H55 Z" fill="#e0f2fe" opacity="0.85" />
            <path d="M180 62 C180 54 190 48 198 52 C205 42 220 44 225 54 C235 54 240 62 238 68 H180 Z" fill="#e0f2fe" opacity="0.7" />

            {/* Resort Island / Sandbar */}
            <path d="M0 390 Q175 345 350 410 Q425 440 490 560 H0 Z" fill="#f1d3a2" />
            <path d="M0 402 Q165 362 325 422 L305 438 Q155 385 0 420 Z" fill="#e7c082" opacity="0.6" />

            {/* Resort Beach Cabana / Umbrella */}
            <line x1="215" y1="382" x2="205" y2="305" stroke="#7c4a26" strokeWidth="5" strokeLinecap="round" />
            <path d="M150 315 Q205 268 265 305 Z" fill="#ea580c" />
            <path d="M175 312 Q205 276 238 308 Z" fill="#ffedd5" />
            <path d="M205 305 L200 283" stroke="#9a3412" strokeWidth="3" strokeLinecap="round" />

            {/* Beach Lounger */}
            <rect x="242" y="388" width="54" height="8" rx="4" fill="#2563eb" transform="rotate(-12 242 388)" />
            <line x1="250" y1="395" x2="246" y2="410" stroke="#1e3a5f" strokeWidth="3" strokeLinecap="round" />
            <line x1="286" y1="388" x2="290" y2="404" stroke="#1e3a5f" strokeWidth="3" strokeLinecap="round" />

            {/* Palm Tree */}
            <path d="M105 398 Q85 290 120 205" fill="none" stroke="#8b5a2b" strokeWidth="14" strokeLinecap="round" />
            <path d="M120 205 Q65 180 28 215 Q68 205 112 222" fill="#059669" />
            <path d="M120 205 Q78 148 38 158 Q80 172 114 205" fill="#10b981" />
            <path d="M120 205 Q150 140 198 155 Q155 170 125 205" fill="#059669" />
            <path d="M120 205 Q182 182 222 218 Q174 206 124 218" fill="#0d9488" />
            <path d="M120 205 Q138 232 155 268 Q128 242 118 215" fill="#047857" />

            {/* Curling Ocean Waves */}
            <path d="M0 445 Q95 405 190 450 T385 450 T560 470 V560 H0 Z" fill="#1e4b6e" />
            <path d="M0 475 Q110 432 215 478 T430 472 T560 495 V560 H0 Z" fill="#387ba3" />
            <path d="M0 508 Q125 470 245 512 T490 502 T560 520 V560 H0 Z" fill="#93c5fd" opacity="0.9" />
            <path d="M25 516 Q95 495 160 518 M250 514 Q320 494 385 518 M420 520 Q480 502 535 518" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />

            {/* Brand mark */}
            <text x="36" y="48" fontFamily="Inter, system-ui, sans-serif" fontSize="22" fontWeight="800" fill="#ffffff">
              ReFoss
            </text>
            <text x="36" y="68" fontFamily="Inter, system-ui, sans-serif" fontSize="11" fontWeight="500" fill="#bfdbfe">
              Resort Management SaaS
            </text>
          </svg>
        </div>

        {/* Right Minimal Login Form */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "48px 56px",
            background: "#f4f8fc",
          }}
        >
          <div style={{ width: "100%", maxWidth: "340px", margin: "0 auto" }}>
            <h1
              style={{
                margin: "0 0 32px",
                textAlign: "center",
                fontSize: "1.65rem",
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: "#1e293b",
              }}
            >
              LOGIN
            </h1>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div className="form-field">
                <label htmlFor="login-email" style={{ color: "#64748b", fontWeight: 500 }}>
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ height: "42px", background: "#ffffff", borderRadius: "8px" }}
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-password" style={{ color: "#64748b", fontWeight: 500 }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    className="input"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ height: "42px", background: "#ffffff", borderRadius: "8px", paddingRight: "42px" }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: 0,
                      background: "transparent",
                      color: "#64748b",
                      cursor: "pointer",
                      display: "inline-flex",
                      padding: "4px",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  style={{
                    fontSize: "0.82rem",
                    color: "#dc2626",
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: "8px",
                    padding: "8px 12px",
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-create btn-lg"
                style={{ width: "100%", marginTop: "6px" }}
              >
                Login
              </button>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "0.82rem",
                  color: "#64748b",
                }}
              >
                <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{ accentColor: "#2563eb" }}
                  />
                  Remember me
                </label>
                <a
                  href="#forgot-password"
                  onClick={(e) => e.preventDefault()}
                  style={{ color: "#2563eb", textDecoration: "none", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: "4px" }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Forgot Password?
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
