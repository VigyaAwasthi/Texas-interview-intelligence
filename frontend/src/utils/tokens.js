/* ═══════════════════════════════════════════════
   DESIGN TOKENS — Texas A&M Interview Intelligence
   Single source of truth for all design values
   ═══════════════════════════════════════════════ */

export const tokens = {
  /* ── Primary Colors ── */
  maroon:      "#500000",
  maroonDark:  "#3C0000",
  maroonWarm:  "#732F2F",
  maroonLight: "rgba(80,0,0,0.06)",
  white:       "#FFFFFF",

  /* ── Secondary Colors (Neutrals) ── */
  dark1: "#202020",
  dark2: "#3E3E3E",
  dark3: "#707070",
  gray1: "#D1D1D1",
  gray2: "#D6D3C4",

  /* ── Surfaces ── */
  bg:           "#FAFAFA",
  surface:      "#FFFFFF",
  surfaceHover: "#F5F5F7",

  /* ── Semantic ── */
  green:  "#34C759",
  amber:  "#FF9F0A",
  blue:   "#007AFF",
  red:    "#FF3B30",
  purple: "#AF52DE",

  /* ── Typography ── */
  fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
  fontMono:   '"DM Mono", "SF Mono", Menlo, monospace',

  /* ── Spacing ── */
  space: {
    xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48,
  },

  /* ── Radii ── */
  radius: {
    sm: 6, md: 8, lg: 12, xl: 16, pill: 9999,
  },

  /* ── Shadows ── */
  shadow: {
    sm:  "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
    md:  "0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
    lg:  "0 8px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
    xl:  "0 20px 60px rgba(0,0,0,0.15), 0 4px 20px rgba(0,0,0,0.1)",
  },

  /* ── Transitions ── */
  transition: {
    fast:    "all 0.15s ease",
    normal:  "all 0.2s ease",
    slow:    "all 0.3s ease",
  },
};

/* Status definitions */
export const STATUS_MAP = {
  generating:        { label: "Generating",   color: tokens.amber,  bg: "rgba(255,159,10,0.1)",  icon: "⟳" },
  ready:             { label: "Ready",         color: tokens.blue,   bg: "rgba(0,122,255,0.08)",  icon: "●" },
  packet_sent:       { label: "Packet Sent",   color: "#FF6B35",     bg: "rgba(255,107,53,0.08)", icon: "↗" },
  feedback_received: { label: "Feedback In",   color: tokens.green,  bg: "rgba(52,199,89,0.08)",  icon: "✓" },
  complete:          { label: "Complete",       color: tokens.dark3,  bg: "rgba(112,112,112,0.08)",icon: "✓" },
};

export const INDUSTRY_ICONS = {
  Energy: "⚡", Technology: "⚙", Healthcare: "♥", Retail: "☆",
  Agriculture: "🌾", Manufacturing: "⚒", Finance: "◆", Education: "◎",
};

/* Form option sets */
export const OPTIONS = {
  industries: ["Technology","Energy","Healthcare","Agriculture","Manufacturing","Retail","Finance","Education","Other"],
  sizes: ["1-10","11-50","51-200","201-1000","1000+"],
  purposes: ["General Discovery","Market Research","Partnership Exploration","Talent Pipeline","Economic Development"],
  tones: ["Professional","Conversational","Academic"],
  focuses: ["Market Landscape","Challenges & Pain Points","Growth Opportunities","Workforce & Talent","Technology Adoption","Texas-Specific Context"],
};
