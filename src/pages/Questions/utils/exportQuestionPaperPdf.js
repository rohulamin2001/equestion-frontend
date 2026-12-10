import { toCanvas } from "html-to-image";
import { jsPDF } from "jspdf";
import { resolveImageUrl } from "../../../lib/imageUtils.js";
import { encryptPdfWithWorker } from "../../PdfProtect/services/pdfEncryption.service.js";
import {
  buildProtectedFilename,
  triggerProtectedPdfDownload,
} from "../../PdfProtect/utils/downloadPdf.js";

const PAPER_DIMENSIONS = {
  A4: { widthMm: 210, heightMm: 297, pxWidth: 794 },
  Letter: { widthMm: 215.9, heightMm: 279.4, pxWidth: 816 },
  Legal: { widthMm: 215.9, heightMm: 355.6, pxWidth: 816 },
  A5: { widthMm: 148, heightMm: 210, pxWidth: 559 },
};

const PIXEL_RATIO = 2;

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function fetchAsDataUrl(url) {
  if (!url || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }
  try {
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result || url);
      reader.onerror = () => reject(new Error("FileReader failed"));
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

async function prepareImagesForCapture(container) {
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map(async (img) => {
      const rawSrc = img.getAttribute("src");
      if (!rawSrc) return;
      const resolvedSrc = rawSrc.startsWith("data:")
        ? rawSrc
        : await fetchAsDataUrl(rawSrc);
      if (resolvedSrc !== rawSrc) {
        img.setAttribute("src", resolvedSrc);
      }
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      }
    }),
  );
}

function getDividerBands(totalWidth, columns, pixelRatio) {
  if (!columns || columns <= 1) return [];
  const halfBand = Math.ceil(6 * pixelRatio);
  const bands = [];
  for (let i = 1; i < columns; i += 1) {
    const center = Math.round((i / columns) * totalWidth);
    bands.push([center - halfBand, center + halfBand]);
  }
  return bands;
}

function isInsideBands(x, bands) {
  for (let i = 0; i < bands.length; i += 1) {
    if (x >= bands[i][0] && x <= bands[i][1]) return true;
  }
  return false;
}

function countRowInk(data, width, y, dividerBands) {
  const rowStart = y * width * 4;
  let inkCount = 0;
  // Sample every 2px horizontally for speed without losing line accuracy
  for (let x = 0; x < width; x += 2) {
    if (dividerBands.length > 0 && isInsideBands(x, dividerBands)) {
      continue;
    }
    const idx = rowStart + x * 4;
    const a = data[idx + 3];
    if (a < 10) continue;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    if (r < 245 || g < 245 || b < 245) {
      inkCount += 1;
    }
  }
  return inkCount;
}

function findBestPageEndY({
  ctx,
  width,
  totalHeight,
  startY,
  usableHeight,
  domBreakYs,
  columns,
  pixelRatio,
}) {
  const maxEndY = Math.min(totalHeight, startY + usableHeight);
  if (maxEndY >= totalHeight) {
    return totalHeight;
  }

  const minEndY = Math.max(
    startY + Math.floor(usableHeight * 0.45),
    startY + 40 * pixelRatio,
  );
  const dividerBands = getDividerBands(width, columns, pixelRatio);

  // 1. In single-column mode, prefer cutting cleanly right after a complete question item
  if (columns <= 1 && domBreakYs.length > 0) {
    const preferredMin = startY + Math.floor(usableHeight * 0.55);
    const matchingBreaks = domBreakYs.filter(
      (y) => y >= preferredMin && y <= maxEndY,
    );
    if (matchingBreaks.length > 0) {
      const candidate = matchingBreaks[matchingBreaks.length - 1];
      const safeRowStart = Math.max(minEndY, candidate - 4 * pixelRatio);
      const safeRowEnd = Math.min(maxEndY, candidate + 4 * pixelRatio);
      const imgData = ctx.getImageData(
        0,
        safeRowStart,
        width,
        safeRowEnd - safeRowStart + 1,
      ).data;
      for (let localY = safeRowEnd - safeRowStart; localY >= 0; localY -= 1) {
        if (countRowInk(imgData, width, localY, dividerBands) === 0) {
          return safeRowStart + localY;
        }
      }
    }
  }

  // 2. Scan upward from maxEndY to find a pure whitespace row (never slice a glyph)
  const scanHeight = maxEndY - minEndY + 1;
  const imgData = ctx.getImageData(0, minEndY, width, scanHeight).data;

  let bestLocalY = scanHeight - 1;
  let minInk = Infinity;

  for (let localY = scanHeight - 1; localY >= 0; localY -= 1) {
    const ink = countRowInk(imgData, width, localY, dividerBands);
    if (ink === 0) {
      return minEndY + localY;
    }
    if (ink < minInk) {
      minInk = ink;
      bestLocalY = localY;
    }
  }

  return minEndY + bestLocalY;
}

async function drawPageWatermark(
  pageCtx,
  pageWidth,
  pageHeight,
  layoutSettings,
  activeFont,
  pixelRatio,
) {
  if (!layoutSettings?.branding?.watermark) return;
  const wm = layoutSettings.watermarkSettings || {};
  const opacity = Math.max(0, Math.min(1, (wm.opacity ?? 15) / 100));
  const rotationDeg = wm.rotation ?? -30;

  pageCtx.save();
  pageCtx.globalAlpha = opacity;
  pageCtx.translate(pageWidth / 2, pageHeight / 2);
  pageCtx.rotate((rotationDeg * Math.PI) / 180);

  if (wm.type === "image" && wm.imageUrl) {
    try {
      const resolvedUrl = resolveImageUrl(wm.imageUrl);
      const dataUrl = await fetchAsDataUrl(resolvedUrl);
      const img = await loadImageElement(dataUrl);
      const drawW = (wm.imageWidth || 200) * pixelRatio;
      const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
      const drawH = drawW * ratio;
      pageCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } catch {
      // Ignore unreachable watermark image without failing PDF export
    }
  } else {
    const wmText = wm.text || "গভর্নমেন্ট হাই স্কুল";
    const fontSize = (wm.fontSize || 48) * pixelRatio;
    const fontFamily =
      layoutSettings.fontFamily === "English"
        ? "Outfit, sans-serif"
        : `'${activeFont}', 'SolaimanLipi', sans-serif`;
    pageCtx.font = `700 ${fontSize}px ${fontFamily}`;
    pageCtx.fillStyle = wm.color || "#94a3b8";
    pageCtx.textAlign = "center";
    pageCtx.textBaseline = "middle";
    pageCtx.fillText(wmText, 0, 0);
  }

  pageCtx.restore();
}

function buildPdfFilename(activeSet) {
  const parts = [
    activeSet?.title,
    activeSet?.subjectName,
    activeSet?.className,
    activeSet?.examName,
  ]
    .map((part) => (part ? String(part).trim() : ""))
    .filter(Boolean);

  const raw = parts.length > 0 ? parts.slice(0, 2).join("_") : "question-paper";
  const cleaned = raw.replace(/[/\\?%*:|"<>]+/g, "_").replace(/\s+/g, "_");
  return `${cleaned || "question-paper"}.pdf`;
}

/**
 * Generates and downloads a multi-page PDF directly from the live question paper preview.
 * Preserves Bengali typography, KaTeX math, multi-column layout, margins, and watermarks,
 * and avoids slicing lines or question blocks across page boundaries.
 */
export async function exportQuestionPaperPdf({
  paperElement,
  layoutSettings,
  activeSet,
  activeFont = "SolaimanLipi",
  userPassword = "",
}) {
  if (!paperElement) {
    throw new Error("প্রশ্নপত্র প্রিভিউ খুঁজে পাওয়া যায়নি।");
  }

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const paperKey = PAPER_DIMENSIONS[layoutSettings?.paperSize]
    ? layoutSettings.paperSize
    : "A4";
  const { widthMm, heightMm, pxWidth } = PAPER_DIMENSIONS[paperKey];
  const mmToPx = pxWidth / widthMm;

  const topMarginPx = Math.max(0, Number(layoutSettings?.pagePaddingTop ?? 32));
  const bottomMarginPx = Math.max(
    0,
    Number(layoutSettings?.pagePaddingBottom ?? 32),
  );
  const leftPaddingPx = Math.max(
    0,
    Number(layoutSettings?.pagePaddingLeft ?? 32),
  );
  const rightPaddingPx = Math.max(
    0,
    Number(layoutSettings?.pagePaddingRight ?? 32),
  );

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-99999px";
  host.style.top = "0";
  host.style.width = `${pxWidth}px`;
  host.style.background = "#ffffff";
  host.style.zIndex = "-1";
  host.style.pointerEvents = "none";

  const clone = paperElement.cloneNode(true);
  clone.style.width = `${pxWidth}px`;
  clone.style.maxWidth = "none";
  clone.style.margin = "0";
  clone.style.border = "none";
  clone.style.boxShadow = "none";
  clone.style.borderRadius = "0";
  clone.style.paddingTop = "0px";
  clone.style.paddingBottom = "0px";
  clone.style.paddingLeft = `${leftPaddingPx}px`;
  clone.style.paddingRight = `${rightPaddingPx}px`;
  clone.style.backgroundColor = "#ffffff";

  // Remove screen-only elements and watermark overlay (watermark is drawn on every PDF page)
  clone
    .querySelectorAll(".print\\:hidden, [data-paper-watermark='true']")
    .forEach((el) => el.remove());

  // Clean editable hints/hover styles on the clone without erasing real component borders
  clone.querySelectorAll('[title="এডিট করতে ক্লিক করুন"]').forEach((el) => {
    const classStr = typeof el.className === "string" ? el.className : "";
    const hasExplicitBorder =
      /border-(?:black|slate|gray|zinc|neutral|stone|red|purple|indigo|emerald|2|4)\b/.test(
        classStr,
      ) && !classStr.includes("!border-none");
    if (!hasExplicitBorder) {
      el.style.border = "none";
      el.style.margin = "0";
      el.style.padding = "0";
    }
  });

  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await prepareImagesForCapture(clone);

    const cloneRect = clone.getBoundingClientRect();
    const domBreakYs = Array.from(
      clone.querySelectorAll(
        ".group\\/qitem, .katex-block-wrapper, hr, [data-pdf-break-anchor='true']",
      ),
    )
      .map((el) =>
        Math.round((el.getBoundingClientRect().bottom - cloneRect.top) * PIXEL_RATIO),
      )
      .filter((y) => y > 0)
      .sort((a, b) => a - b);

    const captureHeight = Math.max(clone.scrollHeight, Math.ceil(cloneRect.height));

    let masterCanvas;
    try {
      masterCanvas = await toCanvas(clone, {
        pixelRatio: PIXEL_RATIO,
        backgroundColor: "#ffffff",
        width: pxWidth,
        height: captureHeight,
        cacheBust: false,
      });
    } catch {
      // Fallback if an external stylesheet blocks font rule introspection
      masterCanvas = await toCanvas(clone, {
        pixelRatio: PIXEL_RATIO,
        backgroundColor: "#ffffff",
        width: pxWidth,
        height: captureHeight,
        skipFonts: true,
        cacheBust: false,
      });
    }

    const masterCtx = masterCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    const totalWidth = masterCanvas.width;
    const totalHeight = masterCanvas.height;

    const fullPageCanvasWidth = totalWidth;
    const fullPageCanvasHeight = Math.round(heightMm * mmToPx * PIXEL_RATIO);
    const topMarginCanvasPx = Math.round(topMarginPx * PIXEL_RATIO);
    const bottomMarginCanvasPx = Math.round(bottomMarginPx * PIXEL_RATIO);
    const usableHeightCanvasPx = Math.max(
      Math.round(240 * PIXEL_RATIO),
      fullPageCanvasHeight - topMarginCanvasPx - bottomMarginCanvasPx,
    );

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: paperKey.toLowerCase(),
      compress: true,
    });

    const columns = Number(layoutSettings?.columns || 1);
    let startY = 0;
    let pageIndex = 0;

    while (startY < totalHeight) {
      const endY = findBestPageEndY({
        ctx: masterCtx,
        width: totalWidth,
        totalHeight,
        startY,
        usableHeight: usableHeightCanvasPx,
        domBreakYs,
        columns,
        pixelRatio: PIXEL_RATIO,
      });

      const sliceHeight = Math.max(1, endY - startY);

      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = fullPageCanvasWidth;
      pageCanvas.height = fullPageCanvasHeight;
      const pageCtx = pageCanvas.getContext("2d");

      pageCtx.fillStyle = "#ffffff";
      pageCtx.fillRect(0, 0, fullPageCanvasWidth, fullPageCanvasHeight);

      await drawPageWatermark(
        pageCtx,
        fullPageCanvasWidth,
        fullPageCanvasHeight,
        layoutSettings,
        activeFont,
        PIXEL_RATIO,
      );

      pageCtx.drawImage(
        masterCanvas,
        0,
        startY,
        totalWidth,
        sliceHeight,
        0,
        topMarginCanvasPx,
        totalWidth,
        sliceHeight,
      );

      if (pageIndex > 0) {
        pdf.addPage(paperKey.toLowerCase(), "portrait");
      }

      const pageDataUrl = pageCanvas.toDataURL("image/png");
      pdf.addImage(
        pageDataUrl,
        "PNG",
        0,
        0,
        widthMm,
        heightMm,
        undefined,
        "FAST",
      );

      startY = endY;
      pageIndex += 1;
    }

    const outputFilename = buildPdfFilename(activeSet);
    if (userPassword) {
      const rawBuffer = pdf.output("arraybuffer");
      const { encryptedBuffer } = await encryptPdfWithWorker({
        fileBuffer: rawBuffer,
        userPassword,
      });
      triggerProtectedPdfDownload(
        encryptedBuffer,
        buildProtectedFilename(outputFilename),
      );
    } else {
      pdf.save(outputFilename);
    }
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
