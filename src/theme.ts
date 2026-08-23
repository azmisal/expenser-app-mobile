export const colors = {
  background: "#FAF7F2",
  card: "#FFFFFF",
  ink: "#1C1B19",
  muted: "#8A8478",
  mutedLight: "#B5AF9F",
  hairline: "#EAE4D8",
  primary: "#2B4C3F",
  primaryLight: "#E4EBE7",
  accent: "#B5652C",
  accentLight: "#F5E6D8",
  danger: "#C24141",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const typography = {
  header: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: colors.ink,
  },
  body: {
    fontSize: 16,
    fontWeight: "500" as const,
    color: colors.ink,
  },
  label: {
    fontSize: 12,
    fontWeight: "700" as const,
    color: colors.muted,
    letterSpacing: 0.6,
    textTransform: "uppercase" as const,
  },
  caption: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: colors.muted,
  },
  amount: {
    fontSize: 17,
    fontWeight: "700" as const,
    color: colors.primary,
  },
};

export const shadow = {
  soft: {
    shadowColor: "#1C1B19",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: "#1C1B19",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
};