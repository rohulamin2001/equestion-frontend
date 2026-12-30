import { getFontEmbedCSS, toCanvas } from "html-to-image";

const PAPER_MM = {
  A4: { w: 210, h: 297 },
  Legal: { w: 215.9, h: 355.6 },
  Letter: { w: 215.9, h: 279.4 },
};

const SKIP_FONTS_SENTINEL = "__SKIP_FONTS__";
const fontCache = new Map();

function yieldToPaint() {
  return new Promise((resolve) => {
    if (
      typeof document !== "undefined" &&
      document.visibilityState === "visible" &&
      typeof requestAnimationFrame === "function"
    ) {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("ইমেজ তৈরি করা যায়নি।"));
        return;
      }
      resolve(blob);
    }, "image/png");
  });
}

async function resolveFontCss(node, fontKey) {
  if (fontCache.has(fontKey)) return fontCache.get(fontKey);
  try {
    const css = await getFontEmbedCSS(node);
    if (css) {
      fontCache.set(fontKey, css);
      return css;
    }
  } catch {
    fontCache.set(fontKey, SKIP_FONTS_SENTINEL);
    return SKIP_FONTS_SENTINEL;
  }
  return "";
}

async function prepareCloneImages(container) {
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map(async (img) => {
      const src = img.getAttribute("src");
      if (!src) return;
      if (!src.startsWith("data:") && !src.startsWith("blob:")) {
        try {
          const res = await fetch(src, { mode: "cors", credentials: "omit" });
          if (res.ok) {
            const blob = await res.blob();
            const dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result || src);
              reader.onerror = () => reject(new Error("Image read failed"));
              reader.readAsDataURL(blob);
            });
            img.setAttribute("src", dataUrl);
          }
        } catch {
          // Keep original src if CORS fetch fails
        }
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

function sanitizeFilename(raw) {
  const cleaned = String(raw || "class-routine")
    .trim()
    .replace(/[/\\?%*:|"<>]+/g, "_")
    .replace(/\s+/g, "_");
  return cleaned || "class-routine";
}

/**
 * Clones the routine preview into a clean off-screen host with ZERO outer margin,
 * ZERO card border, ZERO box-shadow, and full unclipped width so PNG/PDF exports
 * render strictly the routine content centered on the page.
 */
async function captureRoutineCanvas(element, fontKey = "SolaimanLipi") {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  await yieldToPaint();

  const sourceWidth = Math.ceil(
    Math.max(
      parseFloat(element.style.width) || 0,
      element.scrollWidth || 0,
      element.getBoundingClientRect().width || 0,
    ),
  );

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-99999px";
  host.style.top = "0";
  host.style.width = `${sourceWidth}px`;
  host.style.background = "#ffffff";
  host.style.margin = "0";
  host.style.padding = "0";
  host.style.border = "none";
  host.style.boxShadow = "none";
  host.style.pointerEvents = "none";
  host.style.zIndex = "-1";

  const clone = element.cloneNode(true);
  // Strip outer preview card chrome (border, shadow, rounded card frame, mx-auto margin)
  clone.style.margin = "0";
  clone.style.marginLeft = "0";
  clone.style.marginRight = "0";
  clone.style.border = "none";
  clone.style.boxShadow = "none";
  clone.style.borderRadius = "0";
  clone.style.transform = "none";
  clone.style.width = `${sourceWidth}px`;
  clone.style.maxWidth = "none";
  clone.style.minHeight = "0";
  clone.style.padding = "14px 16px";
  clone.style.backgroundColor = "#ffffff";
  clone.style.boxSizing = "border-box";

  clone
    .querySelectorAll("[data-routine-screen-only='true'], .print\\:hidden")
    .forEach((node) => node.remove());

  // Prevent rounded table wrapper from ever clipping a right-edge column border
  clone.querySelectorAll("table").forEach((tbl) => {
    tbl.style.width = "100%";
    if (tbl.parentElement && tbl.parentElement !== clone) {
      tbl.parentElement.style.overflow = "visible";
    }
  });

  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await prepareCloneImages(clone);
    const rect = clone.getBoundingClientRect();
    const captureWidth = Math.ceil(Math.max(sourceWidth, clone.scrollWidth, rect.width));
    const captureHeight = Math.ceil(Math.max(clone.scrollHeight, rect.height));
    clone.style.width = `${captureWidth}px`;
    host.style.width = `${captureWidth}px`;

    const fontEmbedCSS = await resolveFontCss(clone, fontKey);
    const baseOpts = {
      pixelRatio: 2,
      backgroundColor: "#ffffff",
      width: captureWidth,
      height: captureHeight,
      cacheBust: false,
    };

    if (fontEmbedCSS === SKIP_FONTS_SENTINEL) {
      return await toCanvas(clone, { ...baseOpts, skipFonts: true });
    }
    try {
      return await toCanvas(
        clone,
        fontEmbedCSS ? { ...baseOpts, fontEmbedCSS } : baseOpts,
      );
    } catch {
      fontCache.set(fontKey, SKIP_FONTS_SENTINEL);
      return await toCanvas(clone, { ...baseOpts, skipFonts: true });
    }
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}

/**
 * Exports a crisp lossless PNG image (ideal for WhatsApp/Facebook sharing).
 * Dynamically imported on click so initial page load stays ultra-light.
 */
export async function exportRoutinePng({ element, title, fontFamily }) {
  const canvas = await captureRoutineCanvas(element, fontFamily);
  try {
    const blob = await canvasToPngBlob(canvas);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sanitizeFilename(title)}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Exports a single-page print-ready PDF matching the chosen orientation and paper size,
 * centered cleanly with no outer card border, shadow, or edge clipping.
 */
export async function exportRoutinePdf({
  element,
  title,
  fontFamily,
  paperSize = "A4",
  orientation = "landscape",
}) {
  const [{ jsPDF }, canvas] = await Promise.all([
    import("jspdf"),
    captureRoutineCanvas(element, fontFamily),
  ]);

  try {
    const base = PAPER_MM[paperSize] || PAPER_MM.A4;
    const isLandscape = orientation !== "portrait";
    const pageW = isLandscape ? base.h : base.w;
    const pageH = isLandscape ? base.w : base.h;
    const margin = 10;
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;

    const imgRatio = canvas.width / Math.max(1, canvas.height);
    let drawW = availW;
    let drawH = drawW / imgRatio;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * imgRatio;
    }
    const offsetX = (pageW - drawW) / 2;
    const offsetY = (pageH - drawH) / 2;

    const blob = await canvasToPngBlob(canvas);
    const pngBytes = new Uint8Array(await blob.arrayBuffer());

    const pdf = new jsPDF({
      orientation: isLandscape ? "landscape" : "portrait",
      unit: "mm",
      format: paperSize.toLowerCase(),
      compress: true,
    });
    pdf.addImage(
      pngBytes,
      "PNG",
      offsetX,
      offsetY,
      drawW,
      drawH,
      undefined,
      "FAST",
    );
    pdf.save(`${sanitizeFilename(title)}.pdf`);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
