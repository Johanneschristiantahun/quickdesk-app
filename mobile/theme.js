// mobile/theme.js
// Token warna dan tipografi tema terang/gelap untuk konsistensi tampilan mobile dan web.

import { Platform } from "react-native";

export const fonts = {
  sans: Platform.select({
    web: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    ios: "System",
    android: "Roboto",
    default: "sans-serif"
  }),
  mono: Platform.select({
    web: "'JetBrains Mono', Menlo, Consolas, monospace",
    ios: "Menlo",
    android: "monospace",
    default: "monospace"
  })
};

export const lightTheme = {
  mode: "light",
  background: "#f8fafc",
  cardBg: "#ffffff",
  surfaceBg: "#fafbfc",
  textPrimary: "#0f172a",
  textSecondary: "#475569",
  textMuted: "#64748b",
  border: "#e2e8f0",
  borderLight: "#f1f5f9",
  borderInput: "#cbd5e1",
  
  // Brand accents
  primary: "#2563eb",
  primaryHover: "#1d4ed8",
  primaryText: "#ffffff",
  iconBg: "#eff6ff",
  iconBorder: "#dbeafe",
  iconColor: "#2563eb",
  
  // Secondary action button
  secondaryBg: "#ffffff",
  secondaryText: "#334155",
  secondaryBorder: "#cbd5e1",

  // Status badges
  statusOpenBg: "#fef3c7",
  statusOpenText: "#92400e",
  statusProgressBg: "#dbeafe",
  statusProgressText: "#1e40af",
  statusResolvedBg: "#d1fae5",
  statusResolvedText: "#065f46",

  // Priority badges
  priorityUrgentBg: "#fee2e2",
  priorityUrgentText: "#991b1b",
  priorityHighBg: "#ffedd5",
  priorityHighText: "#9a3412",
  priorityMediumBg: "#e0f2fe",
  priorityMediumText: "#0369a1",
  priorityLowBg: "#f1f5f9",
  priorityLowText: "#475569",

  // Table header
  tableHeaderBg: "#f8fafc",
  tableRowHover: "#f8fafc",
  codeBadgeBg: "#f1f5f9",
  codeBadgeText: "#0f172a"
};

export const darkTheme = {
  mode: "dark",
  background: "#0b0f19",
  cardBg: "#1e293b",
  surfaceBg: "#161f30",
  textPrimary: "#f8fafc",
  textSecondary: "#cbd5e1",
  textMuted: "#94a3b8",
  border: "#334155",
  borderLight: "#1e293b",
  borderInput: "#475569",

  // Brand accents (Gold in dark mode per user rule!)
  primary: "#facc15",
  primaryHover: "#eab308",
  primaryText: "#0f172a",
  iconBg: "rgba(250, 204, 21, 0.12)",
  iconBorder: "rgba(250, 204, 21, 0.3)",
  iconColor: "#facc15",

  // Secondary action button
  secondaryBg: "#1e293b",
  secondaryText: "#cbd5e1",
  secondaryBorder: "#475569",

  // Status badges
  statusOpenBg: "rgba(245, 158, 11, 0.2)",
  statusOpenText: "#fcd34d",
  statusProgressBg: "rgba(59, 130, 246, 0.2)",
  statusProgressText: "#93c5fd",
  statusResolvedBg: "rgba(16, 185, 129, 0.2)",
  statusResolvedText: "#6ee7b7",

  // Priority badges
  priorityUrgentBg: "rgba(239, 68, 68, 0.2)",
  priorityUrgentText: "#fca5a5",
  priorityHighBg: "rgba(249, 115, 22, 0.2)",
  priorityHighText: "#fdba74",
  priorityMediumBg: "rgba(56, 189, 248, 0.2)",
  priorityMediumText: "#7dd3fc",
  priorityLowBg: "rgba(148, 163, 184, 0.2)",
  priorityLowText: "#cbd5e1",

  // Table header
  tableHeaderBg: "#161f30",
  tableRowHover: "#161f30",
  codeBadgeBg: "#161f30",
  codeBadgeText: "#f8fafc"
};

export const theme = {
  touchTarget: 44,
  hitSlop: 10,
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    full: 9999
  }
};
