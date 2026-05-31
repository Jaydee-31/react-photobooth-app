export const PRINT_W = 1200;
export const PRINT_H = 1800;

export const DEFAULT_TEMPLATE = {
  bgColor: "#1a1a2e",
  bgType: "solid",
  bgGradient: { from: "#1a1a2e", to: "#16213e", angle: 135 },
  bgPattern: "dots",
  borderColor: "#e8c547",
  borderWidth: 12,
  borderRadius: 0,
  photoLayout: "strip",
  photos: 4,
  photoPadding: 24,
  photoGap: 16,
  photoRadius: 8,
  showLogo: true,
  logoText: "✦ PHOTO BOOTH ✦",
  logoFont: "DM Serif Display",
  logoSize: 38,
  logoColor: "#e8c547",
  logoPosition: "bottom",
  showDate: true,
  dateColor: "#ffffff88",
  dateSize: 18,
  filter: "none",
  overlayOpacity: 0,
  overlayColor: "#000000",
  stickers: [],
};

export const FILTERS = {
  none: "",
  bw: "grayscale(100%) contrast(1.1)",
  sepia: "sepia(80%) contrast(1.05)",
  vivid: "saturate(160%) contrast(1.1) brightness(1.05)",
  matte: "contrast(0.85) brightness(1.05) saturate(0.9)",
  chrome: "contrast(1.2) brightness(0.95) saturate(1.3) hue-rotate(5deg)",
};

export const STICKER_OPTIONS = ["⭐", "❤️", "🌙", "✨", "🎉", "🌸", "🦋", "🔥", "💫", "🎊"];
