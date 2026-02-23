import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { tokens } from "../utils/tokens";
import { useAuth } from "../hooks/useAuth";

const t = tokens;
const f = t.fontFamily;

/* ═══ SIDEBAR ═══ */
export function Sidebar({ interviews = [], notifications = [], onClearNotification }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showNotifs, setShowNotifs] = useState(false);

  const navItems = [
    { to: "/", icon: "◻", label: "Dashboard" },
    { to: "/new", icon: "＋", label: "New Interview" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <aside aria-label="Main navigation" style={{
      width: 248, height: "100vh", background: t.surface,
      borderRight: "1px solid rgba(0,0,0,0.06)", padding: "20px 0",
      display: "flex", flexDirection: "column", flexShrink: 0,
      position: "sticky", top: 0, overflowY: "auto",
    }}>
      {/* Logo */}
      <div style={{ padding: "0 20px 20px", borderBottom: "1px solid rgba(0,0,0,0.06)", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/*
            LOGO PLACEHOLDER — Replace src with your Texas A&M logo path
            e.g. src="/tamu-logo.png"
          */}
          <img
            src="/logo.png"
            alt="Texas A&M University"
            style={{ width: 38, height: "auto", objectFit: "contain" }}
            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
          />
          <div aria-hidden="true" style={{
            width: 38, height: 38, borderRadius: 11, background: t.maroon, display: "none",
            alignItems: "center", justifyContent: "center",
            color: t.white, fontSize: 12, fontWeight: 800, fontFamily: f,
          }}>A&M</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: t.dark1, fontFamily: f, letterSpacing: -0.3 }}>Interview Intel</div>
            <div style={{ fontSize: 10, fontWeight: 600, color: t.dark3, fontFamily: f, letterSpacing: 1.2 }}>TEXAS A&M</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ padding: "8px 12px", flex: 1 }}>
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end
            aria-current={isActive(item.to) ? "page" : undefined}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: t.radius.md, textDecoration: "none",
              fontFamily: f, fontSize: 14, fontWeight: 500, transition: t.transition.fast,
              background: isActive(item.to) ? t.maroonLight : "transparent",
              color: isActive(item.to) ? t.maroon : t.dark3,
            }}
          >
            <span aria-hidden="true" style={{ fontSize: 16, width: 20, textAlign: "center" }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        {/* Notifications */}
        <div style={{ position: "relative", marginTop: 8 }}>
          <button onClick={() => setShowNotifs(!showNotifs)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "10px 12px", borderRadius: t.radius.md, border: "none", cursor: "pointer",
            fontFamily: f, fontSize: 14, fontWeight: 500, background: "transparent", color: t.dark3,
            transition: t.transition.fast, textAlign: "left",
          }}>
            <span style={{ fontSize: 16, width: 20, textAlign: "center", position: "relative" }}>
              🔔
              {notifications.length > 0 && <span style={{ position: "absolute", top: -2, right: -4, width: 8, height: 8, borderRadius: 4, background: t.red }} />}
            </span>
            Notifications
            {notifications.length > 0 && <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 700, color: t.white, background: t.maroon, borderRadius: 10, padding: "1px 6px" }}>{notifications.length}</span>}
          </button>

          {showNotifs && (
            <div style={{ position: "absolute", left: 0, right: 0, top: "100%", zIndex: 50, background: t.surface, borderRadius: t.radius.lg, border: "1px solid rgba(0,0,0,0.08)", boxShadow: t.shadow.lg, padding: 8, marginTop: 4, animation: "slideDown 0.2s ease" }}>
              {notifications.length === 0 ? (
                <div style={{ padding: "16px 12px", textAlign: "center", fontSize: 13, color: t.dark3, fontFamily: f }}>No notifications</div>
              ) : (
                notifications.map((n, i) => (
                  <NavLink key={i} to={n.link || "/"} onClick={() => { onClearNotification?.(i); setShowNotifs(false); }}
                    style={{ display: "block", padding: "10px 12px", borderRadius: t.radius.md, textDecoration: "none", color: t.dark1, transition: t.transition.fast, background: n.read ? "transparent" : "rgba(80,0,0,0.03)" }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, fontFamily: f }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: t.dark3, fontFamily: f, marginTop: 2 }}>{n.time}</div>
                  </NavLink>
                ))
              )}
            </div>
          )}
        </div>

        <div style={{ padding: "18px 0 8px 12px", fontSize: 10, fontWeight: 700, color: t.gray1, fontFamily: f, letterSpacing: 1.2 }}>RECENT</div>
        {interviews.slice(0, 5).map((int) => {
          const path = `/interview/${int.id}`;
          return (
            <NavLink key={int.id} to={path}
              style={{
                display: "flex", alignItems: "center", gap: 10, textDecoration: "none",
                padding: "7px 12px", borderRadius: t.radius.md,
                fontFamily: f, fontSize: 13, fontWeight: 500,
                background: isActive(path) ? t.maroonLight : "transparent",
                color: isActive(path) ? t.maroon : t.dark3, transition: t.transition.fast,
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{int.company}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User */}
      <div style={{ padding: "14px 16px", borderTop: "1px solid rgba(0,0,0,0.06)", margin: "0 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: t.dark1, fontFamily: f }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: t.gray1, fontFamily: f, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email}</div>
          </div>
          <button onClick={logout} aria-label="Sign out"
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: 12, fontWeight: 600, color: t.dark3, fontFamily: f, padding: "4px 8px", borderRadius: 6,
            }}
            onMouseEnter={(e) => e.target.style.color = t.maroon}
            onMouseLeave={(e) => e.target.style.color = t.dark3}
          >Sign Out</button>
        </div>
      </div>
    </aside>
  );
}

/* ═══ APP SHELL ═══ */
export function AppShell({ children, interviews, notifications, onClearNotification }) {
  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Sidebar interviews={interviews} notifications={notifications} onClearNotification={onClearNotification} />
      <main id="main-content" tabIndex={-1} className="main-scroll" style={{ flex: 1, padding: "32px 40px", maxWidth: 960, overflowY: "auto" }}>
        {children}
      </main>
    </div>
  );
}
