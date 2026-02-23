import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { LoginForm, SignupForm, VerifyForm } from "../molecules";
import { tokens } from "../utils/tokens";

const t = tokens;
const f = t.fontFamily;

/**
 * LoginPage — Full-screen auth page
 *
 * Background: user-replaceable image (defaults to CSS gradient)
 * Center: Texas A&M logo (replaceable <img>) + brand name + auth card
 * Bottom: university name + privacy links
 *
 * To add your own background image:
 *   Place it in /public/bg.jpg and it will load automatically.
 *
 * To add the Texas A&M logo:
 *   Place it in /public/tamu-logo.png and it will load automatically.
 */
export default function LoginPage() {
  const [mode, setMode] = useState("login"); // login | signup | verify
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup, verify } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (em, pw) => {
    setError("");
    setLoading(true);
    const res = await login(em, pw);
    if (res.success) navigate("/");
    else setError(res.error);
    setLoading(false);
  };

  const handleSignup = async (em, pw, name) => {
    setError("");
    setLoading(true);
    const res = await signup(em, pw, name);
    if (res.success) { setEmail(em); setMode("verify"); }
    setLoading(false);
  };

  const handleVerify = async (code) => {
    setLoading(true);
    await verify(email, code);
    navigate("/");
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>

      {/* ── BACKGROUND ── 
          Replace /public/bg.jpg with your Texas A&M campus image.
          The image is covered by a dark maroon overlay for readability. */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        {/* Background image layer */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "url('/bg.jpg')",
          backgroundSize: "cover", backgroundPosition: "center",
          /* Fallback gradient if no image exists */
          backgroundColor: t.maroonDark,
        }} />
        {/* Dark overlay for contrast / readability */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(160deg, rgba(80,0,0,0.88) 0%, rgba(30,0,0,0.92) 100%)",
        }} />
        {/* Subtle geometric accents */}
        <div aria-hidden="true" style={{
          position: "absolute", top: 0, right: 0, width: "40%", height: "100%",
          background: "linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.02) 40%, rgba(255,255,255,0.02) 41%, transparent 41%)",
        }} />
      </div>

      {/* ── TOP LEFT BRAND ── */}
      <header style={{ position: "relative", zIndex: 2, padding: "24px 32px", display: "flex", alignItems: "center", gap: 12 }}>
        <img src="/logo.png" alt="Texas A&M" style={{ width: 100, height: "auto", objectFit: "contain" }}
          onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
        />
        <div aria-hidden="true" style={{
          display: "none", alignItems: "center", justifyContent: "center",
          color: t.white, fontSize: 13, fontWeight: 800, fontFamily: f,
        }}>A&M</div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: t.white, fontFamily: f, letterSpacing: -0.3 }}>Interview Intelligence</div>
          <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.5)", fontFamily: f, letterSpacing: 1.5 }}>TEXAS A&M UNIVERSITY</div>
        </div>
      </header>

      {/* ── CENTER CONTENT ── */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", zIndex: 2, padding: "0 24px 40px",
      }}>
        <div style={{ width: "100%", maxWidth: 440 }} className="animate-fadeUp">

          {/* Logo + Tagline */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            {/* Place your logo at /public/logo.png */}
            <img
              src="/logo.png" alt="Texas A&M University"
              style={{ width: 80, height: "auto", margin: "0 auto 20px", display: "block", objectFit: "contain" }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <h1 style={{ fontSize: 28, fontWeight: 800, color: t.white, fontFamily: f, letterSpacing: -0.5, margin: "0 0 8px" }}>
              Interview Intelligence
            </h1>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.55)", fontFamily: f }}>
              AI-Powered Interview Preparation for Texas A&M
            </p>
          </div>

          {/* ── AUTH CARD ── */}
          <div style={{
            background: t.white, borderRadius: 20, overflow: "hidden",
            boxShadow: t.shadow.xl,
          }}>
            {/* Tab Switcher */}
            {mode !== "verify" && (
              <div role="tablist" aria-label="Authentication" style={{ display: "flex", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                {[{ key: "login", label: "Sign In" }, { key: "signup", label: "Create Account" }].map((tab) => (
                  <button
                    key={tab.key} role="tab" aria-selected={mode === tab.key}
                    onClick={() => { setMode(tab.key); setError(""); }}
                    style={{
                      flex: 1, padding: "16px 0", border: "none", cursor: "pointer",
                      fontFamily: f, fontSize: 14, fontWeight: 600, background: "transparent",
                      color: mode === tab.key ? t.maroon : t.dark3,
                      borderBottom: mode === tab.key ? `2.5px solid ${t.maroon}` : "2.5px solid transparent",
                      transition: t.transition.fast,
                    }}
                  >{tab.label}</button>
                ))}
              </div>
            )}

            <div style={{ padding: "28px 32px 32px" }}>
              {mode === "login" && (
                <LoginForm onSubmit={handleLogin} onSwitchToSignup={() => { setMode("signup"); setError(""); }} loading={loading} error={error} />
              )}
              {mode === "signup" && (
                <SignupForm onSubmit={handleSignup} onSwitchToLogin={() => { setMode("login"); setError(""); }} loading={loading} error={error} />
              )}
              {mode === "verify" && (
                <VerifyForm email={email} onSubmit={handleVerify} loading={loading} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── BOTTOM BAR ── */}
      <footer style={{ position: "relative", zIndex: 2, padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", fontFamily: f }}>
          Texas A&M University · Interview Intelligence System
        </span>
        <nav aria-label="Legal links" style={{ display: "flex", gap: 16 }}>
          {["Privacy Policy", "Terms of Use", "Contact Support"].map((link) => (
            <a key={link} href="#" style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: f, textDecoration: "none" }}
              onMouseEnter={(e) => e.target.style.color = "rgba(255,255,255,0.7)"}
              onMouseLeave={(e) => e.target.style.color = "rgba(255,255,255,0.4)"}
            >{link}</a>
          ))}
        </nav>
      </footer>
    </div>
  );
}
