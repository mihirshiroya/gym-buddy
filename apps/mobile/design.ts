// Shared by the OpenUI reference and Expo.
export const colors = {
  canvas: "#0C0D10",
  surface: "#16171B",
  raised: "#232429",
  line: "#36373D",
  text: "#F6F7F8",
  muted: "#B2B4BC",
  lime: "#DEF632",
  shade: "#292F18",
  dark: "#0C0E08",
  warning: "#FFAC94",
  danger: "#412324",
} as const;
export const radius = { field: 12, panel: 16, round: 99 } as const;
export const spacing = { small: 8, gap: 12, inset: 16, page: 20 } as const;

// Draw one athlete and reflect across the centerline for the partner.
export const athlete =
  "M95 32 C95 15 88 9 77 9 C65 9 60 17 61 26 L57 34 Q56 37 62 37 L64 45 Q65 48 72 47 L71 53 L62 59 Q50 51 39 60 Q30 53 21 59 L28 37 L38 39 L45 33 L41 25 L32 22 L20 29 Q9 44 4 61 Q2 71 12 74 Q28 82 43 75 L55 75 Q70 93 57 114 L92 114 Q87 93 98 77 Q103 65 90 55 L85 48 L85 43 Q94 41 95 32 Z";
