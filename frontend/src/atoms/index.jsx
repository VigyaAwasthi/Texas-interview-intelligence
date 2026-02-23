import { tokens } from "../utils/tokens";

const t = tokens;
const f = t.fontFamily;

/* ═══ BUTTON ═══ */
export function Button({
  children, variant = "primary", size = "md", disabled, loading, fullWidth, type = "button", onClick, ariaLabel, ...rest
}) {
  const base = {
    fontFamily: f, fontWeight: 700, border: "none", cursor: disabled ? "not-allowed" : "pointer",
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    transition: t.transition.fast, borderRadius: t.radius.md, width: fullWidth ? "100%" : undefined,
    opacity: disabled ? 0.5 : 1, position: "relative",
  };
  const sizes = {
    sm: { fontSize: 13, padding: "8px 16px" },
    md: { fontSize: 14, padding: "11px 22px" },
    lg: { fontSize: 15, padding: "14px 28px" },
  };
  const variants = {
    primary:   { background: t.maroon, color: t.white },
    secondary: { background: t.white, color: t.dark2, border: `1.5px solid rgba(0,0,0,0.1)` },
    ghost:     { background: "transparent", color: t.maroon },
    danger:    { background: t.red, color: t.white },
    success:   { background: t.green, color: t.white },
  };
  return (
    <button
      type={type} disabled={disabled || loading} onClick={onClick}
      aria-label={ariaLabel} aria-busy={loading || undefined}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variant === "primary") e.currentTarget.style.background = t.maroonDark;
        else if (variant === "secondary") e.currentTarget.style.background = t.surfaceHover;
      }}
      onMouseLeave={(e) => {
        if (variant === "primary") e.currentTarget.style.background = t.maroon;
        else if (variant === "secondary") e.currentTarget.style.background = t.white;
      }}
      {...rest}
    >
      {loading && <span style={{ display: "inline-block", animation: "spin 1s linear infinite", fontSize: 14 }}>◐</span>}
      {children}
    </button>
  );
}

/* ═══ INPUT ═══ */
export function Input({ label, id, error, hint, required, type = "text", ...rest }) {
  const inputId = id || `input-${label?.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && (
        <label htmlFor={inputId} style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f }}>
          {label}{required && <span style={{ color: t.red }} aria-hidden="true"> *</span>}
        </label>
      )}
      <input
        id={inputId} type={type} required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        style={{
          width: "100%", fontFamily: f, fontSize: 15, padding: "12px 16px",
          borderRadius: t.radius.md, border: `1.5px solid ${error ? t.red : "rgba(0,0,0,0.12)"}`,
          background: t.white, color: t.dark1, transition: t.transition.fast,
        }}
        {...rest}
      />
      {hint && !error && <span id={`${inputId}-hint`} style={{ fontSize: 12, color: t.dark3, fontFamily: f }}>{hint}</span>}
      {error && <span id={`${inputId}-error`} role="alert" style={{ fontSize: 12, color: t.red, fontFamily: f, fontWeight: 500 }}>{error}</span>}
    </div>
  );
}

/* ═══ SELECT ═══ */
export function Select({ label, id, options, placeholder, required, ...rest }) {
  const selectId = id || `select-${label?.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label htmlFor={selectId} style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f }}>{label}</label>}
      <select
        id={selectId} required={required}
        style={{
          width: "100%", fontFamily: f, fontSize: 14, padding: "10px 14px",
          borderRadius: t.radius.md, border: "1.5px solid rgba(0,0,0,0.1)",
          background: t.bg, color: t.dark1, cursor: "pointer", appearance: "auto",
        }}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

/* ═══ TEXTAREA ═══ */
export function Textarea({ label, id, required, ...rest }) {
  const taId = id || `ta-${label?.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label htmlFor={taId} style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f }}>{label}</label>}
      <textarea
        id={taId} required={required} rows={3}
        style={{
          width: "100%", fontFamily: f, fontSize: 14, padding: "10px 14px",
          borderRadius: t.radius.md, border: "1.5px solid rgba(0,0,0,0.1)",
          background: t.bg, color: t.dark1, resize: "vertical", lineHeight: 1.5,
        }}
        {...rest}
      />
    </div>
  );
}

/* ═══ BADGE (Status) ═══ */
export function Badge({ label, color, bg, icon, spinning }) {
  return (
    <span
      role="status"
      style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        padding: "4px 12px", borderRadius: t.radius.pill,
        background: bg, color, fontSize: 12, fontWeight: 600, fontFamily: f,
      }}
    >
      {icon && (
        <span aria-hidden="true" style={{
          fontSize: spinning ? 12 : 7, display: "inline-block",
          animation: spinning ? "spin 1.5s linear infinite" : "none",
        }}>{icon}</span>
      )}
      {label}
    </span>
  );
}

/* ═══ CHIP (Focus Area Toggle) ═══ */
export function Chip({ label, selected, onClick }) {
  return (
    <button
      type="button" onClick={onClick} role="switch" aria-checked={selected}
      style={{
        fontFamily: f, fontSize: 13, fontWeight: 500,
        padding: "6px 14px", borderRadius: t.radius.pill, cursor: "pointer",
        border: `1.5px solid ${selected ? t.maroon : "rgba(0,0,0,0.1)"}`,
        background: selected ? t.maroonLight : "transparent",
        color: selected ? t.maroon : t.dark3,
        transition: t.transition.fast,
      }}
    >
      {label}
    </button>
  );
}

/* ═══ ALERT ═══ */
export function Alert({ children, variant = "error" }) {
  const colors = {
    error:   { bg: "rgba(255,59,48,0.06)", border: "rgba(255,59,48,0.12)", color: t.red },
    success: { bg: "rgba(52,199,89,0.06)", border: "rgba(52,199,89,0.12)", color: t.green },
    info:    { bg: "rgba(0,122,255,0.06)", border: "rgba(0,122,255,0.12)", color: t.blue },
  };
  const c = colors[variant];
  return (
    <div role="alert" style={{
      padding: "10px 14px", borderRadius: t.radius.md, animation: "slideDown 0.3s ease",
      background: c.bg, border: `1px solid ${c.border}`,
    }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: c.color, fontFamily: f }}>{children}</span>
    </div>
  );
}
