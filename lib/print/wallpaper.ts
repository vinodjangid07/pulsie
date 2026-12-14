import QRCode from "qrcode";
import { RESPONDER_DICTIONARIES } from "@/lib/i18n/dictionaries";
import type { TagProfile } from "@/lib/types/tag";

export type WallpaperTheme = "dark" | "light";

const WALLPAPER_WIDTH = 1170;
const WALLPAPER_HEIGHT = 2532;

export async function renderLockScreenWallpaper(
  canvas: HTMLCanvasElement,
  tag: TagProfile,
  tagUrl: string,
  theme: WallpaperTheme
): Promise<void> {
  canvas.width = WALLPAPER_WIDTH;
  canvas.height = WALLPAPER_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  const isDark = theme === "dark";
  const bg = isDark ? "#0B0B0B" : "#F6F5F0";
  const cardBg = isDark ? "#161616" : "#FFFFFF";
  const ink = isDark ? "#FFFFFF" : "#111111";
  const muted = isDark ? "#D4D4CE" : "#444440";
  const sosRed = isDark ? "#EF4444" : "#C81E1E";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WALLPAPER_WIDTH, WALLPAPER_HEIGHT);

  // Place the QR card in the lower-middle safe zone below the lock-screen clock.
  const cardX = 95;
  const cardY = 1080;
  const cardW = WALLPAPER_WIDTH - 190;
  const cardH = 1080;

  ctx.fillStyle = cardBg;
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.lineWidth = 6;
  ctx.strokeStyle = ink;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  const headerH = 110;
  ctx.fillStyle = sosRed;
  ctx.fillRect(cardX, cardY, cardW, headerH);
  ctx.strokeRect(cardX, cardY, cardW, headerH);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 46px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EMERGENCY SOS SCAN QR", WALLPAPER_WIDTH / 2, cardY + headerH / 2);

  const qrSize = 520;
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, tagUrl, {
    width: qrSize,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  const qrPadX = (WALLPAPER_WIDTH - qrSize) / 2;
  const qrPadY = cardY + headerH + 65;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(qrPadX - 12, qrPadY - 12, qrSize + 24, qrSize + 24);
  ctx.lineWidth = 4;
  ctx.strokeStyle = ink;
  ctx.strokeRect(qrPadX - 12, qrPadY - 12, qrSize + 24, qrSize + 24);
  ctx.drawImage(qrCanvas, qrPadX, qrPadY);

  const textStartY = qrPadY + qrSize + 75;
  ctx.fillStyle = ink;
  ctx.font = "bold 48px system-ui, -apple-system, sans-serif";
  ctx.fillText(tag.displayName, WALLPAPER_WIDTH / 2, textStartY);

  const primaryPhone = tag.contacts[0]?.phone ?? "";
  const bloodLabel = RESPONDER_DICTIONARIES.en.bloodGroups[tag.bloodGroup];
  const criticalLine = primaryPhone
    ? `BLOOD: ${bloodLabel}  |  ICE: ${primaryPhone}`
    : `BLOOD: ${bloodLabel}`;

  ctx.fillStyle = ink;
  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.fillText(criticalLine, WALLPAPER_WIDTH / 2, textStartY + 75);

  const allAllergies = [
    ...tag.allergies.map((code) => RESPONDER_DICTIONARIES.en.allergies[code]),
    ...(tag.customAllergies ?? []),
  ];
  let secondaryLine = `/t/${tag.shortId}`;
  let hasUrgentLine = false;
  if (tag.visibility === "full") {
    if (tag.onBloodThinners) {
      secondaryLine = "ALERT: ON BLOOD THINNERS";
      hasUrgentLine = true;
    } else if (allAllergies.length > 0) {
      secondaryLine = `ALLERGY: ${allAllergies[0].toUpperCase()}`;
      hasUrgentLine = true;
    }
  }

  ctx.fillStyle = hasUrgentLine ? sosRed : muted;
  ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
  ctx.fillText(secondaryLine, WALLPAPER_WIDTH / 2, textStartY + 145);
}
