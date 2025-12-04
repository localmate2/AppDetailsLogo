import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#FFFFFF",
    textSecondary: "#9CA3AF",
    textDisabled: "#6B7280",
    buttonText: "#FFFFFF",
    tabIconDefault: "#6B7280",
    tabIconSelected: "#3B82F6",
    link: "#3B82F6",
    backgroundRoot: "#0A0A0A",
    backgroundDefault: "rgba(255,255,255,0.05)",
    backgroundSecondary: "rgba(30,64,175,0.1)",
    backgroundTertiary: "rgba(59,130,246,0.15)",
    primary: "#3B82F6",
    primaryDark: "#1E40AF",
    primaryLight: "#60A5FA",
    accent: "#06B6D4",
    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B",
    border: "rgba(59,130,246,0.2)",
    borderFocused: "#3B82F6",
    cardBackground: "rgba(255,255,255,0.05)",
    cardBorder: "rgba(59,130,246,0.2)",
    glowBlue: "rgba(59,130,246,0.4)",
    glowCyan: "rgba(6,182,212,0.3)",
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#9CA3AF",
    textDisabled: "#6B7280",
    buttonText: "#FFFFFF",
    tabIconDefault: "#6B7280",
    tabIconSelected: "#3B82F6",
    link: "#3B82F6",
    backgroundRoot: "#0A0A0A",
    backgroundDefault: "rgba(255,255,255,0.05)",
    backgroundSecondary: "rgba(30,64,175,0.1)",
    backgroundTertiary: "rgba(59,130,246,0.15)",
    primary: "#3B82F6",
    primaryDark: "#1E40AF",
    primaryLight: "#60A5FA",
    accent: "#06B6D4",
    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B",
    border: "rgba(59,130,246,0.2)",
    borderFocused: "#3B82F6",
    cardBackground: "rgba(255,255,255,0.05)",
    cardBorder: "rgba(59,130,246,0.2)",
    glowBlue: "rgba(59,130,246,0.4)",
    glowCyan: "rgba(6,182,212,0.3)",
  },
};

export const GradientColors = {
  primary: ["#1E40AF", "#3B82F6", "#60A5FA"] as const,
  button: ["#1E40AF", "#3B82F6"] as const,
  accent: ["#3B82F6", "#06B6D4"] as const,
  success: ["#059669", "#10B981"] as const,
  card: ["rgba(30,64,175,0.2)", "rgba(59,130,246,0.1)"] as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 52,
  buttonHeight: 48,
};

export const BorderRadius = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 22,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 18,
    fontWeight: "500" as const,
  },
  h4: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
  },
  button: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
};

export const Shadows = {
  small: {
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 6,
  },
  glow: {
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
