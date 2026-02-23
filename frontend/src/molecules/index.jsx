import { useState } from "react";
import { Button, Input, Alert } from "../atoms";
import { tokens, STATUS_MAP, INDUSTRY_ICONS } from "../utils/tokens";

const t = tokens;
const f = t.fontFamily;

/* ═══ PASSWORD INPUT with show/hide + requirements ═══ */
export function PasswordInput({ label = "Password", value, onChange, showRequirements, error, ...rest }) {
  const [show, setShow] = useState(false);
  const checks = {
    length: value.length >= 8, upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value), number: /[0-9]/.test(value), symbol: /[^A-Za-z0-9]/.test(value),
  };
  const reqLabels = { length: "8+ characters", upper: "Uppercase", lower: "Lowercase", number: "Number", symbol: "Symbol" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <label htmlFor="pw" style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f }}>{label}</label>
        {rest.forgotPassword && (
          <button type="button" style={{ background: "none", border: "none", fontSize: 12, fontWeight: 600, color: t.maroon, cursor: "pointer", fontFamily: f }}>
            Forgot password?
          </button>
        )}
      </div>
      <div style={{ position: "relative" }}>
        <input
          id="pw" type={show ? "text" : "password"} value={value} onChange={onChange}
          aria-invalid={error ? "true" : undefined}
          style={{
            width: "100%", fontFamily: f, fontSize: 15, padding: "12px 60px 12px 16px",
            borderRadius: t.radius.md, border: `1.5px solid ${error ? t.red : "rgba(0,0,0,0.12)"}`,
            background: t.white, color: t.dark1, transition: t.transition.fast,
          }}
          {...rest}
        />
        <button
          type="button" onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          style={{
            position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
            background: "none", border: "none", cursor: "pointer", fontSize: 13,
            color: t.dark3, fontFamily: f, fontWeight: 500,
          }}
        >{show ? "Hide" : "Show"}</button>
      </div>
      {error && <span role="alert" style={{ fontSize: 12, color: t.red, fontFamily: f }}>{error}</span>}
      {showRequirements && value.length > 0 && (
        <div role="list" aria-label="Password requirements" style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", marginTop: 4 }}>
          {Object.entries(checks).map(([k, ok]) => (
            <span key={k} role="listitem" style={{ fontSize: 11, fontWeight: 600, fontFamily: f, color: ok ? t.green : t.dark3, display: "flex", alignItems: "center", gap: 4 }}>
              <span aria-hidden="true">{ok ? "✓" : "○"}</span>{reqLabels[k]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══ LOGIN FORM ═══ */
export function LoginForm({ onSubmit, onSwitchToSignup, loading, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(email, password); }} noValidate style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {error && <Alert>{error}</Alert>}
      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your university email" required autoComplete="email" />
      <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" forgotPassword autoComplete="current-password" />
      <Button type="submit" fullWidth size="lg" loading={loading}>{loading ? "Signing in..." : "Sign In"}</Button>

      {/* Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "2px 0" }} role="separator">
        <div style={{ flex: 1, height: 1, background: t.gray1 }} />
        <span style={{ fontSize: 12, color: t.dark3, fontFamily: f }}>or</span>
        <div style={{ flex: 1, height: 1, background: t.gray1 }} />
      </div>

      <Button variant="secondary" fullWidth size="md" ariaLabel="Continue with University Single Sign-On">
        <span aria-hidden="true" style={{ fontSize: 16 }}>🔐</span>
        Continue with University SSO
      </Button>

      <p style={{ textAlign: "center", fontSize: 13, color: t.dark3, fontFamily: f }}>
        Don't have an account?{" "}
        <button type="button" onClick={onSwitchToSignup} style={{
          background: "none", border: "none", color: t.maroon, fontWeight: 700,
          cursor: "pointer", fontFamily: f, fontSize: 13, textDecoration: "underline", textUnderlineOffset: 2,
        }}>Sign up</button>
      </p>
    </form>
  );
}

/* ═══ SIGNUP FORM ═══ */
export function SignupForm({ onSubmit, onSwitchToLogin, loading, error }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const passwordValid = password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password);
  const confirmError = confirm.length > 0 && password !== confirm ? "Passwords don't match" : "";
  const confirmOk = confirm.length > 0 && password === confirm;

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (password !== confirm || !passwordValid) return; onSubmit(email, password, name); }} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {error && <Alert>{error}</Alert>}
      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your university email" required autoComplete="email" />
      <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" autoComplete="name" />
      <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" showRequirements autoComplete="new-password" />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <Input label="Confirm Password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter your password" error={confirmError} autoComplete="new-password" />
        {confirmOk && <span style={{ fontSize: 12, color: t.green, fontFamily: f }}>✓ Passwords match</span>}
      </div>
      <Button type="submit" fullWidth size="lg" loading={loading} disabled={!passwordValid || password !== confirm}>
        {loading ? "Creating account..." : "Create Account"}
      </Button>
      <p style={{ textAlign: "center", fontSize: 13, color: t.dark3, fontFamily: f }}>
        Already have an account?{" "}
        <button type="button" onClick={onSwitchToLogin} style={{
          background: "none", border: "none", color: t.maroon, fontWeight: 700,
          cursor: "pointer", fontFamily: f, fontSize: 13, textDecoration: "underline", textUnderlineOffset: 2,
        }}>Sign in</button>
      </p>
    </form>
  );
}

/* ═══ VERIFY FORM ═══ */
export function VerifyForm({ email, onSubmit, loading }) {
  const [code, setCode] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(code); }} style={{ display: "flex", flexDirection: "column", gap: 18, textAlign: "center" }}>
      <div aria-hidden="true" style={{ fontSize: 48, marginBottom: 4 }}>✉</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: t.dark1, fontFamily: f }}>Check your email</h2>
      <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, lineHeight: 1.5 }}>
        We sent a verification code to<br /><strong style={{ color: t.dark1 }}>{email}</strong>
      </p>
      <input
        type="text" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        placeholder="000000" maxLength={6} aria-label="Verification code" autoComplete="one-time-code"
        style={{
          width: "100%", fontFamily: t.fontMono, fontSize: 28, fontWeight: 700,
          textAlign: "center", letterSpacing: 12, padding: 16,
          borderRadius: t.radius.md, border: `1.5px solid rgba(0,0,0,0.12)`,
          background: t.white, color: t.dark1,
        }}
      />
      <Button type="submit" fullWidth size="lg" loading={loading} disabled={code.length < 6}>
        {loading ? "Verifying..." : "Verify & Continue"}
      </Button>
      <button type="button" style={{ background: "none", border: "none", fontSize: 13, fontWeight: 600, color: t.maroon, cursor: "pointer", fontFamily: f }}>
        Resend code
      </button>
    </form>
  );
}

/* ═══ INTERVIEW CARD ═══ */
export function InterviewCard({ interview, onClick, onDelete }) {
  const icon = INDUSTRY_ICONS[interview.industry] || "◈";
  return (
    <article
      role="button" tabIndex={0} onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      aria-label={`${interview.company}`}
      style={{
        background: t.surface, borderRadius: t.radius.lg, border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: t.shadow.sm, padding: "16px 20px", cursor: "pointer", transition: t.transition.normal,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = t.shadow.md; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = t.shadow.sm; e.currentTarget.style.transform = "none"; }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1, minWidth: 0 }}>
          <div aria-hidden="true" style={{
            width: 44, height: 44, borderRadius: t.radius.lg,
            background: `linear-gradient(135deg, ${t.maroon}14, ${t.maroon}08)`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0,
          }}>{icon}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: t.dark1, fontFamily: f }}>{interview.company}</div>
            <div style={{ fontSize: 13, color: t.dark3, fontFamily: f, marginTop: 2 }}>
              {interview.location} · {interview.contact} · {interview.date}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(interview.id); }}
              aria-label={`Delete ${interview.company}`}
              style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: 14, color: t.gray1, padding: "6px 8px", borderRadius: t.radius.sm,
                transition: t.transition.fast, display: "flex", alignItems: "center",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = t.red; e.currentTarget.style.background = "rgba(255,59,48,0.06)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = t.gray1; e.currentTarget.style.background = "none"; }}
            >✕</button>
          )}
          <span aria-hidden="true" style={{ fontSize: 18, color: t.gray1 }}>›</span>
        </div>
      </div>
    </article>
  );
}

/* ═══ SEARCH + FILTER BAR ═══ */
export function SearchFilter({ search, onSearch, filter, onFilter }) {
  const filters = [{ k: "all", l: "All" }, { k: "ready", l: "Ready" }, { k: "feedback_received", l: "Feedback" }, { k: "complete", l: "Complete" }];
  return (
    <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
      <div style={{ position: "relative", flex: 1, maxWidth: 320 }}>
        <span aria-hidden="true" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: t.gray1 }}>⌕</span>
        <input
          type="search" value={search} onChange={(e) => onSearch(e.target.value)}
          placeholder="Search companies..." aria-label="Search interviews"
          style={{
            width: "100%", fontFamily: f, fontSize: 14, padding: "10px 14px 10px 36px",
            borderRadius: t.radius.md, border: "1px solid rgba(0,0,0,0.06)", background: t.white, color: t.dark1,
          }}
        />
      </div>
      <div role="tablist" aria-label="Filter interviews" style={{ display: "flex", gap: 3, background: t.surfaceHover, borderRadius: t.radius.md, padding: 3 }}>
        {filters.map((fl) => (
          <button
            key={fl.k} role="tab" aria-selected={filter === fl.k} onClick={() => onFilter(fl.k)}
            style={{
              fontFamily: f, fontSize: 12, fontWeight: 600, padding: "6px 14px",
              border: "none", borderRadius: 6, cursor: "pointer",
              background: filter === fl.k ? t.white : "transparent",
              color: filter === fl.k ? t.dark1 : t.dark3,
              boxShadow: filter === fl.k ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
              transition: t.transition.fast,
            }}
          >{fl.l}</button>
        ))}
      </div>
    </div>
  );
}

/* ═══ GENERATION PROGRESS ═══ */
const GEN_STEPS = ["Researching company", "Analyzing market data", "Identifying strategic tensions", "Generating questions", "Creating interviewer brief", "Creating interviewee packet", "Finalizing"];

export function GenerationProgress({ companyName, step }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }} className="animate-fadeIn">
      <div style={{ background: t.surface, borderRadius: 20, border: "1px solid rgba(0,0,0,0.06)", boxShadow: t.shadow.lg, padding: "48px 56px", textAlign: "center", maxWidth: 480, width: "100%" }}>
        <div aria-hidden="true" style={{
          width: 64, height: 64, borderRadius: 18, background: t.maroonLight,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px", fontSize: 26,
        }}>
          <span style={{ animation: "spin 2s linear infinite", display: "inline-block" }}>◐</span>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: t.dark1, fontFamily: f, margin: "0 0 6px" }}>Preparing Interview Materials</h2>
        <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, margin: "0 0 32px" }}>{companyName}</p>
        <div role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={GEN_STEPS.length} aria-label="Generation progress" style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "left" }}>
          {GEN_STEPS.map((s, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", borderRadius: t.radius.md,
              background: i === step ? t.maroonLight : i < step ? "rgba(52,199,89,0.04)" : "transparent",
              transition: t.transition.slow,
            }}>
              <div aria-hidden="true" style={{
                width: 26, height: 26, borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700, flexShrink: 0, transition: t.transition.slow,
                background: i < step ? t.green : i === step ? t.maroon : t.surfaceHover,
                color: i <= step ? t.white : t.gray1,
              }}>{i < step ? "✓" : i + 1}</div>
              <span style={{ fontSize: 14, fontWeight: i === step ? 600 : 400, color: i <= step ? t.dark1 : t.gray1, fontFamily: f }}>{s}{i === step ? "..." : ""}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export { GEN_STEPS };
