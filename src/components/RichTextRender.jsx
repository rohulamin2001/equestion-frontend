import katex from "katex";
import "katex/dist/katex.min.css";
// Enable mhchem extension for chemistry equations (\ce{...})
import "katex/dist/contrib/mhchem.min.js";
import { useMemo } from "react";

// Utility to resolve relative Cloudflare R2 image paths (e.g. questions/..., profiles/...) to full CDN URLs
function resolveRelativeHtmlImages(html) {
  if (!html || typeof html !== "string") return html;
  const base = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
  if (!base) return html;
  // Generic resolver: matches any relative path (not starting with http://, https://, //, data:, or blob:)
  const regex = /src=["'](?!(?:https?:|\/\/|data:|blob:))\/?([^"']+)["']/gi;
  return html.replace(regex, `src="${base}/$1"`);
}

/**
 * Strips rounded and shadow classes or inline border-radius styles from question images
 * so that all question/option images render strictly without border-radius in their natural shape.
 */
function sanitizeQuestionImageHtml(html) {
  if (!html || typeof html !== "string") return html;
  return html.replace(/<img\b([^>]*)>/gi, (match, attrs) => {
    let cleanedAttrs = attrs
      .replace(/class=["']([^"']*)["']/i, (classMatch, classVal) => {
        const cleanedClasses = classVal
          .split(/\s+/)
          .filter(
            (cls) => !cls.startsWith("rounded") && !cls.startsWith("shadow"),
          )
          .join(" ");
        return `class="${cleanedClasses}"`;
      })
      .replace(/style=["']([^"']*)["']/i, (styleMatch, styleVal) => {
        const cleanedStyle = styleVal
          .replace(/border-radius\s*:[^;]+;?/gi, "")
          .replace(/box-shadow\s*:[^;]+;?/gi, "")
          .trim();
        return cleanedStyle ? `style="${cleanedStyle}"` : "";
      });
    return `<img${cleanedAttrs}>`;
  });
}

/**
 * Strips pasted web artifacts (e.g. Gemini / AI overview web components, citation tags)
 * and empty paragraph spacers so typography remains clean.
 */
function sanitizePastedWebArtifacts(html) {
  if (!html || typeof html !== "string") return html;
  return html
    .replace(
      /<(response-element|source-footnote|sources-carousel-inline|source-inline-chip)\b[^>]*>[\s\S]*?<\/\1>/gi,
      "",
    )
    .replace(/<source-footnote\b[^>]*\/?>/gi, "")
    .replace(/<(p|div|span)\b[^>]*>(?:\s|&nbsp;|&#160;|<br\s*\/?>)*<\/\1>/gi, "");
}

// Utility to find LaTeX syntax in HTML and render it to KaTeX HTML
function parseAndRenderMath(html, isInline = false) {
  if (!html) return "";

  let processedHtml = html;

  // 1. Process structured math formula pills (from MathLive authoring engine)
  const pillRegex =
    /<(span|div)[^>]*\bclass=["'][^"']*math-formula-pill[^"']*["'][^>]*data-latex=["']([^"']+)["'][^>]*>[\s\S]*?<\/\1>/gi;
  processedHtml = processedHtml.replace(pillRegex, (match, tag, rawLatex) => {
    let latex = rawLatex;
    try {
      latex = decodeURIComponent(rawLatex);
    } catch {
      // keep rawLatex on decode error
    }
    const isBlock =
      !isInline &&
      (match.includes('data-display-mode="block"') ||
        tag.toLowerCase() === "div");

    try {
      const rendered = katex.renderToString(latex.trim(), {
        displayMode: isBlock,
        throwOnError: false,
      });
      if (isBlock) {
        return `<div class="katex-block-wrapper my-4 flex justify-center overflow-x-auto">${rendered}</div>`;
      }
      return rendered;
    } catch (err) {
      console.warn("KaTeX Pill Rendering Error:", err);
      return match;
    }
  });

  // 2. Process block formulas $$ ... $$ or \[ ... \]
  const blockRegex = /\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]/g;
  processedHtml = processedHtml.replace(blockRegex, (match, p1, p2) => {
    const formula = p1 || p2;
    try {
      if (isInline) {
        return katex.renderToString(formula.trim(), {
          displayMode: false,
          throwOnError: false,
        });
      }
      return `<div class="katex-block-wrapper my-4 flex justify-center overflow-x-auto">${katex.renderToString(
        formula.trim(),
        {
          displayMode: true,
          throwOnError: false,
        },
      )}</div>`;
    } catch (err) {
      console.error("KaTeX Block Error:", err);
      return match;
    }
  });

  // 3. Process inline formulas $ ... $ or \( ... \)
  const inlineRegex = /\$([^$\n]+?)\$|\\\(([\s\S]*?)\\\)/g;
  processedHtml = processedHtml.replace(inlineRegex, (match, p1, p2) => {
    const formula = p1 || p2;
    try {
      return katex.renderToString(formula.trim(), {
        displayMode: false,
        throwOnError: false,
      });
    } catch (err) {
      console.error("KaTeX Inline Error:", err);
      return match;
    }
  });

  return processedHtml;
}

/**
 * Converts plain-text newlines (\n) outside HTML block tags and LaTeX math
 * into <br /> so line-by-line plain text or pasted solutions keep line breaks.
 */
function normalizePlainTextNewlines(html) {
  if (!html || typeof html !== "string" || !html.includes("\n")) {
    return html;
  }

  const protectedSegments = [];
  const hold = (match) => {
    const idx = protectedSegments.length;
    protectedSegments.push(match);
    return `__MATH_SEG_${idx}__`;
  };

  const text = html
    .replace(
      /<(span|div)[^>]*\bclass=["'][^"']*math-formula-pill[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi,
      hold,
    )
    .replace(/<(pre|code|style)\b[^>]*>[\s\S]*?<\/\1>/gi, hold)
    .replace(/\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]/g, hold)
    .replace(/\$([^$\n]+?)\$|\\\(([\s\S]*?)\\\)/g, hold);

  const blockBoundaryBefore =
    /<\/?(?:p|div|ul|ol|li|table|thead|tbody|tr|td|th|blockquote|pre|h[1-6]|hr|br)\b[^>]*>$/i;
  const blockBoundaryAfter =
    /^<\/?(?:p|div|ul|ol|li|table|thead|tbody|tr|td|th|blockquote|pre|h[1-6]|hr|br)\b[^>]*>/i;

  const normalized = text.replace(
    /(?:[ \t]*\r?\n[ \t]*)+/g,
    (match, offset, fullStr) => {
      const before = fullStr.slice(0, offset).trimEnd();
      const after = fullStr.slice(offset + match.length).trimStart();
      if (!before || !after) return match;
      if (blockBoundaryBefore.test(before) || blockBoundaryAfter.test(after)) {
        return "\n";
      }
      const breakCount = Math.min((match.match(/\n/g) || []).length, 2);
      return "<br />".repeat(breakCount);
    },
  );

  return normalized.replace(
    /__MATH_SEG_(\d+)__/g,
    (_, idx) => protectedSegments[Number(idx)],
  );
}

/**
 * Returns true if HTML contains multiple paragraphs, explicit line breaks,
 * block-level tags, or display-mode math that should never be collapsed inline.
 */
function hasMultiLineOrBlockContent(html) {
  if (!html || typeof html !== "string") return false;
  if ((html.match(/<p\b/gi) || []).length > 1) return true;
  if (/<(br|div|ul|ol|li|table|blockquote|pre|h[1-6]|hr)\b/i.test(html)) {
    return true;
  }
  if (
    /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|data-display-mode=["']block["']/i.test(
      html,
    )
  ) {
    return true;
  }
  return false;
}

/**
 * Strips a single wrapping <p>...</p> so single-line content can flow inline.
 * Jodit always wraps text in <p> tags, which causes block-level line breaks.
 * Only strips when there is a single <p> element so multi-paragraph content is never broken.
 */
function stripOuterP(html) {
  if (!html) return "";
  let trimmed = html.trim();
  while (
    (trimmed.match(/<p\b/gi) || []).length === 1 &&
    trimmed.toLowerCase().startsWith("<p") &&
    trimmed.toLowerCase().endsWith("</p>")
  ) {
    trimmed = trimmed
      .replace(/^<p[^>]*>/i, "")
      .replace(/<\/p>$/i, "")
      .trim();
  }
  return trimmed;
}

/**
 * RichTextRender renders rich HTML content (from Jodit editor) with KaTeX math support.
 * Ensures question and option images render with NO border-radius and in their natural dimensions.
 *
 * Props:
 *  - content: HTML string from editor
 *  - className: extra CSS classes
 *  - inline: if true, strips a single outer <p> wrapper and renders as <span>
 *            so single-line text flows on the same line as adjacent labels (e.g. "উত্তর:").
 *            Multi-line or block content automatically preserves its line breaks.
 */
export default function RichTextRender({
  content,
  html,
  className = "",
  inline = false,
  ...props
}) {
  const { renderedContent, shouldRenderInline, hasTable } = useMemo(() => {
    const rawContent = content || html || "";
    const resolvedHtml = resolveRelativeHtmlImages(rawContent);
    const sanitizedHtml = sanitizeQuestionImageHtml(resolvedHtml);
    const cleanedArtifacts = sanitizePastedWebArtifacts(sanitizedHtml);
    const normalizedHtml = normalizePlainTextNewlines(cleanedArtifacts);
    const effectiveInline =
      inline && !hasMultiLineOrBlockContent(normalizedHtml);
    const parsed = parseAndRenderMath(normalizedHtml, effectiveInline);
    return {
      renderedContent: effectiveInline ? stripOuterP(parsed) : parsed,
      shouldRenderInline: effectiveInline,
      hasTable: /<table\b/i.test(normalizedHtml),
    };
  }, [content, html, inline]);

  if (shouldRenderInline) {
    return (
      <span
        className={`inline [&_p]:inline [&_p]:m-0 [&_p]:p-0 [&_img]:!rounded-none [&_img]:!shadow-none [&_img]:!max-w-full [&_img]:h-auto [&_img]:object-contain text-inherit select-text break-normal jodit-rendered-content ${className}`}
        dangerouslySetInnerHTML={{ __html: renderedContent }}
        {...props}
      />
    );
  }

  return (
    <div
      className={`block max-w-none ${hasTable ? "overflow-x-auto" : "overflow-visible"} [&_p]:m-0 [&_p:not(:last-child)]:mb-1 [&_img]:!rounded-none [&_img]:!shadow-none [&_img]:!max-w-full [&_img]:h-auto [&_img]:object-contain text-inherit select-text break-words jodit-rendered-content ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedContent }}
      {...props}
    />
  );
}
