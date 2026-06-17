// Apple Music-inspired theme tokens.
// Dark, lush, with the signature pink/red accent.
const theme = {
  colors: {
    background: '#000000',
    surface: '#1C1C1E',
    surfaceElevated: '#2C2C2E',
    surfaceSoft: 'rgba(255,255,255,0.06)',
    border: 'rgba(255,255,255,0.10)',
    text: '#FFFFFF',
    textSecondary: '#EBEBF5',
    muted: 'rgba(235,235,245,0.60)',
    mutedSoft: 'rgba(235,235,245,0.30)',
    accent: '#FA2D48',           // Apple Music signature pink/red
    accentSoft: 'rgba(250,45,72,0.16)',
    success: '#30D158',
    warning: '#FFD60A',
    danger: '#FF453A',
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 20,
    pill: 999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  // Common gradients used for cards/headers (Apple-Music-y)
  gradients: {
    pinkPurple: ['#FA2D48', '#7B1FA2'],
    sunset: ['#FF6A88', '#FF99AC'],
    midnight: ['#1F1C2C', '#928DAB'],
    lime: ['#11998E', '#38EF7D'],
    ocean: ['#1E3C72', '#2A5298'],
    royal: ['#141E30', '#243B55'],
    blush: ['#FF9A8B', '#FF6A88'],
    cosmic: ['#243949', '#517FA4'],
  },
  typography: {
    largeTitle: { fontSize: 34, fontWeight: '900', letterSpacing: 0.4 },
    title: { fontSize: 28, fontWeight: '800' },
    title2: { fontSize: 22, fontWeight: '800' },
    headline: { fontSize: 17, fontWeight: '700' },
    body: { fontSize: 15, fontWeight: '500' },
    callout: { fontSize: 14, fontWeight: '600' },
    caption: { fontSize: 12, fontWeight: '600' },
  },
};

export default theme;
