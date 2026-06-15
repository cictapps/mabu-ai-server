import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { RendererError, CardRenderError } from "../errors.js";

const CARD_SIZE = 1080;
const CORNER_RADIUS = 56;
const BORDER_WIDTH = 1.5;
const OUTER_PADDING = 72;
const RANK_BADGE_SIZE = 168;
const RANK_GLOW_SIZE = 200;
const LOGO_SIZE = 84;
const TILE_SIZE = 56;
const TILE_INNER = 26;

const C = {
  textSerif: "#f5f1ff",
  textSubtle: "rgba(216,212,235,0.7)",
  textSubtle2: "rgba(216,212,235,0.55)",
  textSubtle3: "rgba(216,212,235,0.6)",
  kickerMuted: "rgba(188,194,255,0.6)",
  kickerBrand: "rgba(188,194,255,0.65)",
  amber: "#ffd99a",
  amberFill: "rgba(255,217,154,0.95)",
  primaryBlob: "rgba(188,194,255,0.32)",
  amberBlob: "rgba(255,185,84,0.28)",
  fuchsiaBlob: "rgba(212,187,255,0.18)",
  rankGlow: "rgba(188,194,255,0.22)",
  tileBg: "rgba(188,194,255,0.10)",
  tierBorder: "rgba(188,194,255,0.32)",
  quoteBorder: "rgba(188,194,255,0.20)",
  nextBorder: "rgba(188,194,255,0.16)",
  nextBg: "rgba(188,194,255,0.04)",
  rankInner: "rgba(20,22,32,0.7)",
  quoteIcon: "rgba(188,194,255,0.5)",
  trackBg: "rgba(188,194,255,0.12)",
  pillStart: "rgba(188,194,255,0.10)",
  pillEnd: "rgba(212,187,255,0.14)",
  quoteStart: "rgba(188,194,255,0.10)",
  quoteMid: "rgba(212,187,255,0.08)",
  quoteEnd: "rgba(255,185,84,0.10)",
};

const QUOTE_SVG_PATH =
  'M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h2c0 5-2 5-4 5v2c1 0 1 0 1 0zm12 0c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h2c0 5-2 5-4 5v2s1 0 1 0z';

const SPROUT_SVG_PATH =
  'M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.6-1.2-1-1.2-2.5-.2-3.6.8-.8 2-.8 2.7.5zM14.5 9.4c-1.1.8-1.8 2.2-2.3 3.7 2 .4 3.5.4 4.8-.6 1.2-1 1.2-2.5.2-3.6-.8-.8-2-.8-2.7.5z';

const SPARKLE_SVG_PATH =
  "M12 0l1.6 8.4L22 10l-8.4 1.6L12 20l-1.6-8.4L2 10l8.4-1.6L12 0z";

const FALLBACK_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 1.5l1.7 7.6 7.6 1.7-7.6 1.7L12 20.1l-1.7-7.6L2.7 10.8l7.6-1.7L12 1.5z" fill="#d4bbff"/></svg>`;

const FONT_STACK_SERIF = `'Newsreader','Iowan Old Style','Source Serif Pro','Charter','Georgia',serif`;
const FONT_STACK_SANS = `'Plus Jakarta Sans','Inter','Helvetica Neue',Arial,sans-serif`;

let cachedLogo = null;

async function loadLogo({ logoPath } = {}) {
  if (cachedLogo) return cachedLogo;
  if (logoPath && existsSync(logoPath)) {
    try {
      const raw = await readFile(logoPath, "utf8");
      const match = raw.match(/<svg[\s\S]*?<\/svg>/i);
      if (match) {
        cachedLogo = match[0];
        return cachedLogo;
      }
    } catch {
      // fall through to fallback
    }
  }
  cachedLogo = FALLBACK_LOGO_SVG;
  return cachedLogo;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function clipDefs() {
  return `<defs>
    <clipPath id="cardClip">
      <rect x="0" y="0" width="${CARD_SIZE}" height="${CARD_SIZE}" rx="${CORNER_RADIUS}" ry="${CORNER_RADIUS}"/>
    </clipPath>
    <linearGradient id="cardBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1a1d2c"/>
      <stop offset="0.55" stop-color="#131623"/>
      <stop offset="1" stop-color="#0c0f17"/>
    </linearGradient>
    <radialGradient id="amberBlob" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.amberBlob}"/>
      <stop offset="0.65" stop-color="rgba(255,185,84,0)"/>
    </radialGradient>
    <radialGradient id="primaryBlob" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.primaryBlob}"/>
      <stop offset="0.65" stop-color="rgba(188,194,255,0)"/>
    </radialGradient>
    <radialGradient id="fuchsiaBlob" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.fuchsiaBlob}"/>
      <stop offset="0.7" stop-color="rgba(212,187,255,0)"/>
    </radialGradient>
    <radialGradient id="rankGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.rankGlow}"/>
      <stop offset="0.7" stop-color="rgba(188,194,255,0)"/>
    </radialGradient>
    <linearGradient id="progressFill" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#bcc2ff"/>
      <stop offset="0.55" stop-color="#d4bbff"/>
      <stop offset="1" stop-color="#ffb954"/>
    </linearGradient>
    <linearGradient id="tierPill" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.pillStart}"/>
      <stop offset="1" stop-color="${C.pillEnd}"/>
    </linearGradient>
    <linearGradient id="quotePanel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.quoteStart}"/>
      <stop offset="0.5" stop-color="${C.quoteMid}"/>
      <stop offset="1" stop-color="${C.quoteEnd}"/>
    </linearGradient>
    <linearGradient id="rankConic" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#bcc2ff"/>
      <stop offset="0.444" stop-color="#d4bbff"/>
      <stop offset="0.833" stop-color="#ffb954"/>
      <stop offset="1" stop-color="#bcc2ff"/>
    </linearGradient>
    <linearGradient id="tileConic" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#bcc2ff"/>
      <stop offset="0.444" stop-color="#d4bbff"/>
      <stop offset="0.889" stop-color="#ffb954"/>
      <stop offset="1" stop-color="#bcc2ff"/>
    </linearGradient>
  </defs>`;
}

function conicRing({ cx, cy, outerR, innerR, gradientId }) {
  // Approximate a conic ring with a thick stroked circle using a linear gradient.
  // The visual ring is solid (no dasharray), so a stroked circle is correct.
  return `<circle cx="${cx}" cy="${cy}" r="${(outerR + innerR) / 2}" fill="none" stroke="url(#${gradientId})" stroke-width="${outerR - innerR}"/>`;
}

function rankBadge({ cx, cy, level, maxLevel }) {
  const ringOuter = RANK_BADGE_SIZE / 2 - 1.5;
  const ringInner = ringOuter - 2;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${RANK_GLOW_SIZE / 2}" fill="url(#rankGlow)"/>
    ${conicRing({ cx, cy, outerR: ringOuter, innerR: ringInner, gradientId: "rankConic" })}
    <circle cx="${cx}" cy="${cy}" r="${ringInner}" fill="${C.rankInner}"/>
    <text x="${cx}" y="${cy - 32}" text-anchor="middle" font-family="${FONT_STACK_SANS}" font-size="12" font-weight="600" letter-spacing="3.84" fill="${C.amber}">RANK</text>
    <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="${FONT_STACK_SERIF}" font-size="72" font-weight="500" fill="${C.textSerif}">${level}</text>
    <text x="${cx}" y="${cy + 46}" text-anchor="middle" font-family="${FONT_STACK_SANS}" font-size="10" font-weight="500" letter-spacing="2.8" fill="${C.textSubtle3}">OF ${maxLevel}</text>
  </g>`;
}

function headerRow({ logoSvg, level, maxLevel }) {
  const padding = OUTER_PADDING;
  const logoX = padding;
  const logoY = padding;
  const badgeCenterX = CARD_SIZE - padding - RANK_BADGE_SIZE / 2;
  const badgeCenterY = padding + RANK_BADGE_SIZE / 2;
  const textX = logoX + LOGO_SIZE + 22;
  const brandY = logoY + 36;
  const kickerY = brandY + 24;
  const logoScale = LOGO_SIZE / 24;
  // The logo is a full <svg>...</svg> from the client. We strip the wrapper
  // and inline the inner contents scaled into the LOGO_SIZE viewport.
  // Defs are stripped — the parent SVG already defines the gradients we
  // need; anything that referenced a logo-local gradient would just
  // inherit black/transparent.
  const logoInner = logoSvg
    .replace(/^<svg[^>]*>/i, "")
    .replace(/<\/svg>$/i, "")
    .replace(/<defs[\s\S]*?<\/defs>/g, "");
  return `<g>
    <g transform="translate(${logoX} ${logoY}) scale(${logoScale})">
      ${logoInner}
    </g>
    <text x="${textX}" y="${brandY}" font-family="${FONT_STACK_SERIF}" font-size="44" font-weight="500" fill="${C.textSerif}" letter-spacing="-0.88">Mabuh-ai</text>
    <text x="${textX}" y="${kickerY}" font-family="${FONT_STACK_SANS}" font-size="14" font-weight="600" letter-spacing="4.48" fill="${C.kickerBrand}">A QUIET WIN</text>
    ${rankBadge({ cx: badgeCenterX, cy: badgeCenterY, level, maxLevel })}
  </g>`;
}

function levelHeading({ level, tierLabel, y }) {
  const padding = OUTER_PADDING;
  const kickerBaselineY = y + 18;
  const headingBaselineY = y + 146;
  const tierPill = tierLabel
    ? `<g transform="translate(${padding + 380} ${headingBaselineY - 38})">
        <rect x="0" y="0" width="${estimatePillWidth(tierLabel)}" height="48" rx="24" ry="24" fill="url(#tierPill)" stroke="${C.tierBorder}" stroke-width="${BORDER_WIDTH}"/>
        <g transform="translate(22 15) scale(0.75)">
          <path d="${SPARKLE_SVG_PATH}" fill="rgba(188,194,255,0.95)"/>
        </g>
        <text x="52" y="30" font-family="${FONT_STACK_SERIF}" font-size="22" font-weight="500" fill="#d8d4eb">${escapeXml(tierLabel)}</text>
      </g>`
    : "";
  return `<g>
    <text x="${padding}" y="${kickerBaselineY}" font-family="${FONT_STACK_SANS}" font-size="15" font-weight="600" letter-spacing="4.8" fill="${C.kickerMuted}">MY WELLBEING JOURNEY</text>
    <text x="${padding}" y="${headingBaselineY}" font-family="${FONT_STACK_SERIF}" font-size="124" font-weight="500" fill="${C.textSerif}" letter-spacing="-4.34">Level ${level}</text>
    ${tierPill}
  </g>`;
}

function estimatePillWidth(label) {
  // 12px padding L + 18px icon + 12px gap + text + 22px padding R
  // Estimate text width: serif 22px, ~0.55em per char + some letter spacing.
  const textWidth = label.length * 22 * 0.55;
  return Math.max(120, Math.round(22 + 18 + 12 + textWidth + 22));
}

function progressBlock({ level, xpInto, xpRemaining, xpPct, streak, journeysCompleted, y }) {
  const padding = OUTER_PADDING;
  const trackY = 0;
  const trackHeight = 18;
  const trackWidth = CARD_SIZE - 2 * padding;
  const fillWidth = Math.max(2, (xpPct / 100) * trackWidth);
  return `<g transform="translate(${padding} ${y})">
    <text x="0" y="18" font-family="${FONT_STACK_SANS}" font-size="14" font-weight="600" letter-spacing="4.48" fill="${C.kickerMuted}">PROGRESS TO LEVEL ${level + 1}</text>
    <text x="${trackWidth}" y="18" text-anchor="end" font-family="${FONT_STACK_SANS}" font-size="15" font-weight="600" letter-spacing="0.6" fill="${C.amberFill}">${xpRemaining} XP TO GO</text>
    <g transform="translate(0 32)">
      <rect x="0" y="${trackY}" width="${trackWidth}" height="${trackHeight}" rx="${trackHeight / 2}" ry="${trackHeight / 2}" fill="${C.trackBg}"/>
      <clipPath id="trackClip"><rect x="0" y="${trackY}" width="${trackWidth}" height="${trackHeight}" rx="${trackHeight / 2}" ry="${trackHeight / 2}"/></clipPath>
      <g clip-path="url(#trackClip)">
        <rect x="0" y="${trackY}" width="${fillWidth}" height="${trackHeight}" fill="url(#progressFill)"/>
        <rect x="0" y="${trackY + trackHeight - 6}" width="${fillWidth}" height="6" fill="rgba(188,194,255,0.25)"/>
      </g>
    </g>
    <g transform="translate(0 68)">
      <text x="0" y="0" font-family="${FONT_STACK_SANS}" font-size="14" font-weight="500" fill="${C.textSubtle}">${xpInto}/${xpRemaining + xpInto} XP</text>
      <text x="${trackWidth}" y="0" text-anchor="end" font-family="${FONT_STACK_SANS}" font-size="14" font-weight="500" fill="${C.textSubtle2}">${streak}\u{1F525} streak · ${journeysCompleted} journeys</text>
    </g>
  </g>`;
}

function quoteBlock({ quoteText, quoteSubtext, y }) {
  const padding = OUTER_PADDING;
  const panelWidth = CARD_SIZE - 2 * padding;
  // Wrap the quote text manually because librsvg cannot word-break <text>.
  const maxCharsPerLine = Math.floor((panelWidth - 72) / 17);
  const lines = wrapText(quoteText, maxCharsPerLine, 3);
  const lineHeight = 40; // 32 * 1.25
  const subtextY = 30 + lines.length * lineHeight + 16;
  const panelHeight = Math.max(120, subtextY + 30);
  const tspans = lines
    .map(
      (line, index) =>
        `<tspan x="36" y="${30 + lineHeight * index}">${escapeXml(line)}</tspan>`,
    )
    .join("");
  return `<g transform="translate(${padding} ${y})">
    <rect x="0" y="0" width="${panelWidth}" height="${panelHeight}" rx="32" ry="32" fill="url(#quotePanel)" stroke="${C.quoteBorder}" stroke-width="${BORDER_WIDTH}"/>
    <g transform="translate(-4 -18) scale(2.6667)">
      <path d="${QUOTE_SVG_PATH}" fill="none" stroke="${C.quoteIcon}" stroke-width="${1 / 2.6667}" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <text font-family="${FONT_STACK_SERIF}" font-size="32" font-weight="500" fill="${C.textSerif}" letter-spacing="-0.32">${tspans}</text>
    <text x="36" y="${subtextY}" font-family="${FONT_STACK_SANS}" font-size="16" font-weight="400" fill="${C.textSubtle}">${escapeXml(quoteSubtext)}</text>
  </g>`;
}

function wrapText(text, maxChars, maxLines) {
  if (!text) return [""];
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const truncated = lines.slice(0, maxLines);
    const last = truncated[maxLines - 1];
    truncated[maxLines - 1] = `${last.replace(/\s+\S*$/, "")}…`;
    return truncated;
  }
  return lines;
}

function nextStepRow({ nextStepText, y }) {
  const padding = OUTER_PADDING;
  const rowWidth = CARD_SIZE - 2 * padding;
  const rowHeight = 92;
  const ringOuter = TILE_SIZE / 2 - 1.5;
  const ringInner = ringOuter - 2;
  const textX = 18 + TILE_SIZE + 18;
  const textWidth = rowWidth - textX - 22;
  const lines = wrapText(nextStepText, Math.floor(textWidth / 9.5), 2);
  const tspans = lines
    .map(
      (line, index) =>
        `<tspan x="${textX}" y="${56 + 24 * index}">${escapeXml(line)}</tspan>`,
    )
    .join("");
  const iconScale = TILE_INNER / 24;
  const iconPad = (TILE_SIZE - TILE_INNER) / 2;
  return `<g transform="translate(${padding} ${y})">
    <rect x="0" y="0" width="${rowWidth}" height="${rowHeight}" rx="24" ry="24" fill="${C.nextBg}" stroke="${C.nextBorder}" stroke-width="${BORDER_WIDTH}"/>
    <g transform="translate(18 ${(rowHeight - TILE_SIZE) / 2})">
      <circle cx="${TILE_SIZE / 2}" cy="${TILE_SIZE / 2}" r="${TILE_SIZE / 2}" fill="${C.tileBg}"/>
      ${conicRing({ cx: TILE_SIZE / 2, cy: TILE_SIZE / 2, outerR: ringOuter, innerR: ringInner, gradientId: "tileConic" })}
      <g transform="translate(${iconPad} ${iconPad}) scale(${iconScale})">
        <path d="${SPROUT_SVG_PATH}" fill="none" stroke="#bcc2ff" stroke-width="${2 / iconScale}" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
    <text x="${textX}" y="34" font-family="${FONT_STACK_SANS}" font-size="12" font-weight="600" letter-spacing="3.84" fill="${C.kickerMuted}">NEXT STEP</text>
    <text font-family="${FONT_STACK_SANS}" font-size="18" font-weight="600" fill="${C.textSerif}">${tspans}</text>
  </g>`;
}

function buildLayout() {
  // Section vertical positions inside the card. Total content height: 1080 - 2*72 = 936.
  // Sections: header (0) -> +56 -> level heading -> +38 -> progress -> marginTop:auto -> quote -> +22 -> next-step.
  // "marginTop:auto" means the quote sticks to the bottom of the column above the next-step row.
  // We compute absolute Y values here.
  const padding = OUTER_PADDING;
  const headerHeight = RANK_BADGE_SIZE;
  const headerY = padding;
  const levelY = headerY + headerHeight + 56;
  const progressTopY = levelY + 18 + 124 + 38; // kicker + heading + gap
  const progressHeight = 14 + 18 + 18; // header + track + gap
  const progressBottomY = progressTopY + progressHeight;
  const nextStepHeight = 92;
  const nextStepY = CARD_SIZE - padding - nextStepHeight;
  // The quote panel is auto-sized to its content; the renderer measures the
  // line count and adjusts panelHeight accordingly, so the layout can only
  // pin a max Y for the top of the quote to avoid colliding with the
  // next-step row. Pin it to the bottom (marginTop: auto) as the spec asks.
  const quoteHeight = 148;
  const maxQuoteY = nextStepY - quoteHeight - 22;
  const desiredQuoteY = progressBottomY + 22;
  const safeQuoteY = Math.max(desiredQuoteY, maxQuoteY);
  return { padding, levelY, progressTopY, nextStepY, safeQuoteY, headerY };
}

function buildSvg(payload) {
  const { level, maxLevel, xpInto, xpRemaining, xpPct, streak, journeysCompleted, quoteText, quoteSubtext, nextStepText, tierLabel, logoSvg } = payload;
  const layout = buildLayout();

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_SIZE}" height="${CARD_SIZE}" viewBox="0 0 ${CARD_SIZE} ${CARD_SIZE}">
  ${clipDefs()}
  <g clip-path="url(#cardClip)">
    <rect x="0" y="0" width="${CARD_SIZE}" height="${CARD_SIZE}" fill="url(#cardBg)"/>
    <ellipse cx="${CARD_SIZE + 120 - 270}" cy="${-100 + 270}" rx="270" ry="270" fill="url(#amberBlob)"/>
    <ellipse cx="${-140 + 300}" cy="${CARD_SIZE + 140 - 300}" rx="300" ry="300" fill="url(#primaryBlob)"/>
    <ellipse cx="${CARD_SIZE - 200 - 180}" cy="${360 + 180}" rx="180" ry="180" fill="url(#fuchsiaBlob)"/>
  </g>
  <rect x="${BORDER_WIDTH / 2}" y="${BORDER_WIDTH / 2}" width="${CARD_SIZE - BORDER_WIDTH}" height="${CARD_SIZE - BORDER_WIDTH}" rx="${CORNER_RADIUS - BORDER_WIDTH / 2}" ry="${CORNER_RADIUS - BORDER_WIDTH / 2}" fill="none" stroke="rgba(188,194,255,0.22)" stroke-width="${BORDER_WIDTH}"/>
  ${headerRow({ logoSvg, level, maxLevel })}
  ${levelHeading({ level, tierLabel, y: layout.levelY })}
  ${progressBlock({ level, xpInto, xpRemaining, xpPct, streak, journeysCompleted, y: layout.progressTopY })}
  ${quoteBlock({ quoteText, quoteSubtext, y: layout.safeQuoteY })}
  ${nextStepRow({ nextStepText, y: layout.nextStepY })}
</svg>`;
}

export function computeProgress({ totalXp, xpPerLevel }) {
  const xpInto = totalXp % xpPerLevel;
  const xpRemaining = xpPerLevel - xpInto;
  const xpPct = Math.max(2, Math.min(100, (xpInto / xpPerLevel) * 100));
  return { xpInto, xpRemaining, xpPct };
}

export function deriveCopy(payload) {
  const { milestoneLabel, nextMilestone } = payload;
  const quoteText = milestoneLabel
    ? `Milestone reached: ${milestoneLabel}`
    : "Small steps are still meaningful progress.";
  const quoteSubtext = "I kept showing up for myself. That is worth noticing.";
  const nextStepText = nextMilestone
    ? `${nextMilestone.label} — ${nextMilestone.hint}`
    : "All milestones reached — keep going.";
  return { quoteText, quoteSubtext, nextStepText };
}

export async function renderAchievementCard(payload, options = {}) {
  const logoSvg = await loadLogo({ logoPath: options.logoPath });
  const { level, maxLevel, totalXp, xpPerLevel, streak, journeysCompleted, milestoneLabel, tierLabel, nextMilestone } = payload;
  const { xpInto, xpRemaining, xpPct } = computeProgress({ totalXp, xpPerLevel });
  const { quoteText, quoteSubtext, nextStepText } = deriveCopy({
    milestoneLabel,
    nextMilestone,
  });
  const svg = buildSvg({
    level,
    maxLevel,
    xpInto,
    xpRemaining,
    xpPct,
    streak,
    journeysCompleted,
    quoteText,
    quoteSubtext,
    nextStepText,
    tierLabel,
    logoSvg,
  });
  try {
    return await sharp(Buffer.from(svg), { density: 72 })
      .png()
      .toBuffer();
  } catch (error) {
    // librsvg / font / out-of-memory failures land here.
    if (error?.message?.match(/out of memory|ENOMEM|ENOSPC/i)) {
      throw new RendererError();
    }
    throw new CardRenderError(error?.message);
  }
}

export function resolveDefaultLogoPath() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  // Mirror the client public/ directory alongside the repo, if present.
  for (const candidate of [
    path.resolve(here, "..", "..", "public", "app-logo.svg"),
    path.resolve(here, "..", "..", "..", "public", "app-logo.svg"),
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}
