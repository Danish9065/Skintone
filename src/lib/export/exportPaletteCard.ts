import type { AnalysisResult, Recommendation } from "../../types";

export async function downloadPalettePng(analysis: AnalysisResult, recommendation: Recommendation): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas export is unavailable.");

  const gradient = ctx.createLinearGradient(0, 0, 1200, 1500);
  gradient.addColorStop(0, "#FAF7F3");
  gradient.addColorStop(0.55, "#F2E9FF");
  gradient.addColorStop(1, "#FFE3DA");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 1500);

  ctx.fillStyle = "rgba(255,255,255,0.76)";
  roundRect(ctx, 90, 90, 1020, 1320, 42);
  ctx.fill();
  ctx.strokeStyle = "rgba(80,65,95,0.18)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#1F1B24";
  ctx.font = "700 74px Inter, Arial, sans-serif";
  ctx.fillText(recommendation.palette.name, 150, 210);
  ctx.font = "400 34px Inter, Arial, sans-serif";
  ctx.fillText(`Estimated ${analysis.toneCategory.replace("-", " ")} tone · ${analysis.undertoneResult.undertone} undertone`, 150, 270);
  ctx.fillText(`Confidence: ${Math.round(analysis.confidence.score * 100)}% (${analysis.confidence.label})`, 150, 322);

  recommendation.palette.colors.slice(0, 8).forEach((color, index) => {
    const x = 150 + (index % 2) * 455;
    const y = 410 + Math.floor(index / 2) * 170;
    ctx.fillStyle = color.hex;
    roundRect(ctx, x, y, 130, 130, 28);
    ctx.fill();
    ctx.fillStyle = "#1F1B24";
    ctx.font = "700 31px Inter, Arial, sans-serif";
    ctx.fillText(color.name, x + 155, y + 52);
    ctx.font = "400 26px Inter, Arial, sans-serif";
    ctx.fillText(color.hex, x + 155, y + 92);
  });

  ctx.fillStyle = "#514A5E";
  ctx.font = "400 28px Inter, Arial, sans-serif";
  wrapText(ctx, recommendation.explanation, 150, 1140, 880, 42);
  ctx.font = "600 24px Inter, Arial, sans-serif";
  ctx.fillText("Style suggestions only. Results may vary with lighting and image conditions.", 150, 1350);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((value) => {
      if (value) resolve(value);
      else reject(new Error("Could not create PNG file."));
    }, "image/png");
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `aurapalette-${recommendation.palette.id}.png`;
  link.href = url;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): void {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const testLine = `${line}${word} `;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = `${word} `;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}
