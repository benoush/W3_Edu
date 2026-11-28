// eslint-disable-next-line @typescript-eslint/no-require-imports
const QRCode = require("qrcode") as {
  create: (
    text: string,
    options?: { errorCorrectionLevel?: "L" | "M" | "Q" | "H" }
  ) => {
    modules: {
      size: number;
      data: Uint8Array;
    };
  };
};

/**
 * Génère les rectangles SVG d'un véritable QR Code ISO/IEC 18004
 * intégrable directement dans le certificat SVG ou dans une page web.
 */
export function buildQrCodeSvgGroup(params: {
  text: string;
  x: number;
  y: number;
  size: number;
  darkColor?: string;
  lightColor?: string;
}): string {
  const {
    text,
    x,
    y,
    size,
    darkColor = "#0f172a",
    lightColor = "#ffffff",
  } = params;

  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const count = qr.modules.size;
  const quietZone = 2;
  const totalModules = count + quietZone * 2;
  const cellSize = size / totalModules;

  const rects: string[] = [];
  rects.push(
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10" fill="${lightColor}" />`
  );

  let pathData = "";
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      const idx = row * count + col;
      if (qr.modules.data[idx]) {
        const rx = (x + (col + quietZone) * cellSize).toFixed(2);
        const ry = (y + (row + quietZone) * cellSize).toFixed(2);
        const cs = (cellSize + 0.08).toFixed(2);
        pathData += `M${rx},${ry}h${cs}v${cs}h-${cs}z`;
      }
    }
  }

  rects.push(`<path d="${pathData}" fill="${darkColor}" />`);
  return `<g>${rects.join("")}</g>`;
}

export function buildStandaloneQrSvg(text: string, size = 160): string {
  const group = buildQrCodeSvgGroup({
    text,
    x: 0,
    y: 0,
    size,
    darkColor: "#090d1a",
    lightColor: "#ffffff",
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${group}</svg>`;
}
